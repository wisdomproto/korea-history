"""Monitor the official Korean car-license bank and publish a verified revision."""
import argparse
import calendar
import concurrent.futures
import datetime as dt
import hashlib
import json
import os
from pathlib import Path
import re
import subprocess
import sys
import tempfile
import time
from collections import Counter
from urllib.parse import urlparse

import requests
from bs4 import BeautifulSoup
from PIL import Image
from driving_summary_review import NOTE_FILES, review

REPO = Path(__file__).resolve().parents[1]
STATE = Path(os.environ['LOCALAPPDATA']) / 'GCNoteDrivingMonitor'
BASE = 'https://www.safedriving.or.kr/subExamBoard/'
SITE = 'https://gcnote.co.kr'
REMOTE = 'https://github.com/wisdomproto/korea-history.git'
MANIFEST = 'web/lib/driving-bank.json'
KST = dt.timezone(dt.timedelta(hours=9))
VIDEO_IDS = set(range(966, 1001))
SOURCE_DATE = re.compile(r'(\d{4})년\s*(\d{1,2})월\s*(?:(\d{1,2})일\s*)?시행')
CAR_TITLE = re.compile(r'1\s*[,·ㆍ.]\s*2\s*종\s*보통')


def log(message):
    STATE.mkdir(parents=True, exist_ok=True)
    line = f'{dt.datetime.now(KST):%Y-%m-%d %H:%M:%S} {message}'
    print(line, flush=True)
    with (STATE / 'monitor.log').open('a', encoding='utf-8') as f:
        f.write(line + '\n')


def run(args, **kwargs):
    return subprocess.run(args, cwd=REPO, check=True, timeout=kwargs.pop('timeout', 180), **kwargs)


def git(*args, env=None, data=None):
    return run(['git', *args], env={**os.environ, 'GIT_TERMINAL_PROMPT':'0', **(env or {})}, input=data, capture_output=True).stdout


def remote_json(base, path):
    return json.loads(git('show', f'{base}:{path}'))


def soup(url, params):
    response = requests.get(url, params=params, timeout=30)
    response.raise_for_status()
    return BeautifulSoup(response.content, 'html.parser')


def date_from_title(title):
    match = SOURCE_DATE.search(title)
    if not match:return None
    year,month=map(int,match.groups()[:2]);day=int(match[3]) if match[3] else calendar.monthrange(year,month)[1]
    return dt.date(year,month,day)


def board_rows(kind, menu, page=1):
    page_soup = soup(BASE + f'selectSubExamBoard{kind}List.do', {'menuCd':menu, 'pageIndex':page})
    for a in page_soup.select('tr a[href]'):
        match = re.search(r'fnGoDetail\(["\'](\d+)', a['href'])
        if match:
            yield match[1], a.get_text(' ', strip=True)


def attachment(kind, menu, post, video=False):
    page = soup(BASE + f'selectSubExamBoard{kind}.do', {'menuCd':menu,'bbscttSn':post})
    links = []
    for a in page.select('a[href]'):
        href = a['href']
        parsed = urlparse(href)
        if parsed.scheme != 'https' or parsed.netloc != 'www.koroad.or.kr' or parsed.path != '/file/FileDown.do':
            continue
        text = a.get_text(' ', strip=True)
        if video and not re.search(r'\.(mp4|wmv|avi)\b', text, re.I):
            continue
        links.append(href)
    if len(set(links)) != 1:
        raise ValueError(f'Unexpected official attachment for {kind} post {post}')
    return links[0]


def discover(today):
    editions = []
    for post, title in board_rows('Kor','MN-PO-1151'):
        effective = date_from_title(title)
        if CAR_TITLE.search(title) and '학과시험 문제은행' in title and '한국어' in title and effective:
            editions.append((effective, int(post)))
    if not editions:
        raise ValueError('No official Korean car-license bank found')
    upcoming = [item for item in editions if item[0] > today]
    if upcoming:
        log('Upcoming official bank: ' + str(min(upcoming)[0]))
    active = [item for item in editions if item[0] <= today]
    if not active:
        log('Official page only has a future edition; keep existing bank until effective date')
        return None
    effective, post = max(active)
    sources = {}
    # Read the complete paginated car-video board, including older still-current clips.
    seen_pages = set()
    for page in range(1, 51):
        rows = list(board_rows('Movie','MN-PO-1153',page))
        fingerprint = tuple(post for post, _ in rows)
        if not rows or fingerprint in seen_pages:
            break
        seen_pages.add(fingerprint)
        for video_post, title in rows:
            match = re.search(r'동영상\s*\((\d+)\)', title)
            date = date_from_title(title)
            if not match or not CAR_TITLE.search(title) or not date or date > today:
                continue
            number = int(match[1])
            if number in VIDEO_IDS:
                candidate = (date, int(video_post))
                if candidate > sources.get(number, (dt.date.min,0)):
                    sources[number] = candidate
        if len(rows) < 10:
            break
    if set(sources) != VIDEO_IDS:
        raise ValueError(f'Missing official video IDs: {sorted(VIDEO_IDS-set(sources))}')
    def resolve(item):
        number, (_, video_post) = item
        return str(number), attachment('Movie','MN-PO-1153',str(video_post),True)
    with concurrent.futures.ThreadPoolExecutor(max_workers=5) as executor:
        videos = dict(executor.map(resolve, sorted(sources.items())))
    source = BASE + f'selectSubExamBoardKor.do?bbscttSn={post}&menuCd=MN-PO-1151'
    pdf_url = attachment('Kor','MN-PO-1151',str(post))
    return effective.isoformat(), source, pdf_url, videos


def download(url, target):
    run(['curl.exe','--fail','--silent','--show-error','--retry','2','--max-time','180',
         '--referer','https://www.safedriving.or.kr/','--user-agent','Mozilla/5.0','--output',str(target),url],timeout=240)
    if not target.is_file() or target.stat().st_size < 10000:
        raise ValueError(f'Invalid official download: {target.name}')


def probe_video(path):
    result = run(['ffprobe','-v','error','-show_entries','format=duration:stream=codec_name,codec_type,width,height,disposition','-of','json',str(path)],capture_output=True)
    return json.loads(result.stdout)


def convert_video(item, directory):
    number, url = item
    source = directory / f'{number}.source'
    target = directory / f'{number}.mp4'
    download(url,source)
    old = probe_video(source)
    run(['ffmpeg','-y','-v','error','-threads','2','-i',str(source),'-map','0:V:0','-map','0:a:0?',
         '-vf',"scale='min(960,iw)':-2",'-c:v','libx264','-preset','fast','-crf','23','-pix_fmt','yuv420p',
         '-tag:v','avc1','-c:a','aac','-b:a','96k','-movflags','+faststart','-threads','2',str(target)],timeout=180)
    new = probe_video(target)
    if abs(float(old['format']['duration'])-float(new['format']['duration'])) >= .75:
        raise ValueError(f'Video duration mismatch {number}')
    if not any(s['codec_name']=='h264' and s.get('width',0)>=320 for s in new['streams']):
        raise ValueError(f'Unsupported video output {number}')
    log(f'Video {number} verified')


def validate_bank(questions, directory):
    if len(questions)<1000 or [q['id'] for q in questions]!=list(range(1,len(questions)+1)):
        raise ValueError('Unexpected question count or ordering')
    counts = Counter((q['type'],len(q['answers'])) for q in questions)
    for key,count in [(('text',1),17),(('text',2),4),(('photo',2),7),(('illustration',2),6),(('sign',1),5),(('video',1),1)]:
        if counts[key]<count:
            raise ValueError(f'Insufficient questions for mock format {key}')
    if {q['id'] for q in questions if q.get('video')} != VIDEO_IDS:
        raise ValueError('Video question mapping mismatch')
    for q in questions:
        if not q['question'].strip() or not all(o.strip() for o in q['options']) or not q['answers']:
            raise ValueError(f'Incomplete question {q["id"]}')
        if q['type'] in ('photo','illustration','sign') and not q.get('image'):
            raise ValueError(f'Missing visual {q["id"]}')
        if q.get('image'):
            with Image.open(directory / Path(q['image']).name) as im:
                im.verify()
            with Image.open(directory / Path(q['image']).name) as im:
                if im.width < 500 or im.height < 60 or im.convert('L').getextrema()[1]-im.convert('L').getextrema()[0]<30:
                    raise ValueError(f'Unusable image {q["id"]}')
    log(f'Validated {len(questions)} questions and {len(VIDEO_IDS)} video links')


def create_release_commit(base, job, version, files):
    prefix=f'web/public/driving/{version}/'
    if not {MANIFEST, *NOTE_FILES}.issubset(files) or set(files)-{MANIFEST, *NOTE_FILES} != {name for name in files if name.startswith(prefix)}:
        raise ValueError('Unexpected release file')
    env={'GIT_INDEX_FILE':str(job/'release.index')}
    git('read-tree',base,env=env)
    for name, data in files.items():
        oid=git('hash-object','-w','--stdin',env=env,data=data).decode().strip()
        git('update-index','--add','--cacheinfo',f'100644,{oid},{name}',env=env)
    tree=git('write-tree',env=env).decode().strip()
    changed=set(git('diff','--name-only',base,tree).decode().splitlines())
    if MANIFEST not in changed or not changed.issubset(files):
        raise ValueError('Release diff does not match generated assets')
    identity_name=git('show','-s','--format=%an',base).decode().strip()
    identity_email=git('show','-s','--format=%ae',base).decode().strip()
    commit=git('-c',f'user.name={identity_name}','-c',f'user.email={identity_email}','commit-tree',tree,'-p',base,'-m',f'Update official driving bank {version}').decode().strip()
    return commit


def publish(base,job,version,files):
    commit=create_release_commit(base,job,version,files)
    # Fast-forward only; a concurrent main push safely rejects this attempt.
    git('push',REMOTE,f'{commit}:refs/heads/main')
    return commit


def verify_media(manifest):
    def check(number):
        response=requests.get(f'{SITE}{manifest["videoBase"]}/{number}.mp4',headers={'Range':'bytes=0-63'},timeout=30)
        if response.status_code!=206 or 'video/mp4' not in response.headers.get('Content-Type','') or b'ftyp' not in response.content[:64]:
            raise ValueError(f'Public video unavailable: {number}')
    with concurrent.futures.ThreadPoolExecutor(max_workers=6) as executor:
        list(executor.map(check,sorted(VIDEO_IDS)))


def check_pending():
    for file in STATE.glob('deploy-*.json'):
        pending=json.loads(file.read_text(encoding='utf-8'))
        checks=requests.get(f'https://api.github.com/repos/wisdomproto/korea-history/commits/{pending["commit"]}/status',timeout=30)
        checks.raise_for_status()
        states={s['context']:s['state'] for s in checks.json()['statuses']}
        if any(v in ('error','failure') for v in states.values()):
            log(f'Deployment failed for {pending["commit"]}; inspect status {states}')
            continue
        if not all(any(key in context.lower() and state=='success' for context,state in states.items()) for key in ('vercel','korean-history')):
            log(f'Deployment pending {pending["commit"]}')
            continue
        m=pending['manifest']
        response=requests.get(SITE+m['questionsUrl'],timeout=30);response.raise_for_status()
        if len(response.json())!=m['questionCount']:
            raise ValueError('Production question count mismatch')
        page=requests.get(SITE+'/운전면허',timeout=30);page.raise_for_status()
        if not BeautifulSoup(page.content,'html.parser').select_one(f'[data-bank-version="{m["version"]}"][data-note-version="{m["version"]}"]'):
            raise ValueError('Production edition not yet visible')
        verify_media(m)
        log(f'LIVE {m["version"]}: {m["questionCount"]} questions, matching reviewed summary, 35 videos, both deployments successful')
        file.rename(file.with_suffix('.live'))


def main():
    parser=argparse.ArgumentParser()
    parser.add_argument('--probe',action='store_true',help='Discover and validate source identity without uploads or commits')
    parser.add_argument('--verify-import',action='store_true',help='Also parse and validate the current PDF without publishing')
    args=parser.parse_args()
    STATE.mkdir(parents=True,exist_ok=True)
    if args.probe or args.verify_import:
        current=json.loads((REPO/MANIFEST).read_text(encoding='utf-8'))
        base=None
    else:
        check_pending()
        if git('remote','get-url','origin').decode().strip()!=REMOTE:
            raise ValueError('Unexpected Git remote')
        git('fetch','-q','origin','main')
        base=git('rev-parse','origin/main').decode().strip()
        current=remote_json(base,MANIFEST)
    discovery=discover(dt.datetime.now(KST).date())
    if discovery is None:return
    effective,source,pdf_url,videos=discovery
    if effective<current['effectiveDate']:
        log('Ignoring older official edition');return
    with tempfile.TemporaryDirectory(prefix='driving-',dir=STATE) as temp:
        job=Path(temp);pdf=job/'bank.pdf';download(pdf_url,pdf)
        if not pdf.read_bytes().startswith(b'%PDF-'):
            raise ValueError('Official attachment is not a PDF')
        digest=hashlib.sha256(pdf.read_bytes()).hexdigest()
        changed=(effective!=current['effectiveDate'] or source!=current['source'] or digest!=current['pdfSha256'] or videos!=current['videoSources'])
        log(f'Official {effective} PDF {digest[:12]}, 35 video attachments; changed={changed}')
        if args.probe and not args.verify_import:return
        if not changed and not args.verify_import:return
        fingerprint=hashlib.sha256(json.dumps([effective,source,digest,videos],sort_keys=True).encode()).hexdigest()[:12]
        version=effective.replace('-','')+'-'+fingerprint
        assets=job/'assets';assets.mkdir();video_map=job/'videos.json';video_map.write_text(json.dumps(videos),encoding='utf-8')
        run([sys.executable,str(REPO/'web/scripts/import-driving-bank.py'),str(pdf),str(assets),str(video_map),version],timeout=300)
        questions=json.loads((assets/'questions.json').read_text(encoding='utf-8'));validate_bank(questions,assets)
        if args.verify_import:return
        media=job/'media';media.mkdir()
        with concurrent.futures.ThreadPoolExecutor(max_workers=4) as executor:
            list(executor.map(lambda item:convert_video(item,media),videos.items()))
        old_bank=remote_json(base,'web/public'+current['questionsUrl'])
        notes, audits = review(REPO, job/'summary-review', version, current['version'], old_bank, questions, assets, media,
                               {name:git('show',f'{base}:{name}') for name in NOTE_FILES},
                               lambda q:git('show',f'{base}:web/public{q["image"]}'),log)
        (STATE/f'summary-audit-{version}.json').write_text(json.dumps(audits,ensure_ascii=False,indent=2),encoding='utf-8')
        run(['node','--env-file=web/.env.local',str(REPO/'scripts/upload-driving-videos.cjs'),str(media),version],timeout=600)
        old={q['id']:q for q in old_bank};retained=[]
        # Carry forward the reviewed specialty classification by question content, not by number.
        old_specialty={json.dumps([q['question'],q['options']],ensure_ascii=False) for q in old_bank if q['id'] in current.get('specialtyQuestionIds',[])}
        specialty_ids=[q['id'] for q in questions if json.dumps([q['question'],q['options']],ensure_ascii=False) in old_specialty]
        old_topics={qid:topic for topic,ids in current.get('topicQuestionIds',{}).items() for qid in ids}
        content_topics={json.dumps([q['question'],q['options']],ensure_ascii=False):old_topics[q['id']] for q in old_bank if q['id'] in old_topics}
        topic_ids={}
        for q in questions:
            topic=content_topics.get(json.dumps([q['question'],q['options']],ensure_ascii=False))
            if topic:
                topic_ids.setdefault(topic,[]).append(q['id'])
        for q in questions:
            previous=old.get(q['id'])
            if not previous or q.get('video'):continue
            if {k:v for k,v in q.items() if k!='image'}!={k:v for k,v in previous.items() if k!='image'}:continue
            if bool(q.get('image'))!=bool(previous.get('image')):continue
            if q.get('image') and (assets/Path(q['image']).name).read_bytes()!=git('show',f'{base}:web/public{previous["image"]}'):continue
            retained.append(q['id'])
        manifest={'version':version,'effectiveDate':effective,'questionCount':len(questions),
                  'questionsUrl':f'/driving/{version}/questions.json','videoBase':f'/r2/driving/{version}',
                  'source':source,'pdfSha256':digest,'videoSources':videos,'previousVersion':current['version'],'retainedQuestionIds':retained,'specialtyQuestionIds':specialty_ids,'topicQuestionIds':topic_ids}
        verify_media(manifest)
        files={f'web/public/driving/{version}/{p.name}':p.read_bytes() for p in assets.iterdir() if p.suffix in ('.json','.webp')}
        files[MANIFEST]=(json.dumps(manifest,ensure_ascii=False,indent=2)+'\n').encode()
        files.update(notes)
        commit=publish(base,job,version,files)
        (STATE/f'deploy-{version}.json').write_text(json.dumps({'commit':commit,'manifest':manifest}),encoding='utf-8')
        log(f'Pushed verified official bank {version} {commit}; monitoring deployment')
        pending=STATE/f'deploy-{version}.json'
        for _ in range(16):
            time.sleep(30)
            try:check_pending()
            except Exception as error:log(f'Deployment check will retry: {error}')
            if not pending.exists():break
        if pending.exists():log('Deployment verification pending; retry on next scheduled run')


if __name__=='__main__':
    try:main()
    except Exception as error:
        log(f'ERROR {error}');sys.exit(1)
