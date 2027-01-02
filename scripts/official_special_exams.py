"""Official police and fire board, attachment and subject adapters."""
import datetime as dt
import re
import subprocess
import sys
from pathlib import Path
from urllib.parse import parse_qs, urljoin, urlsplit

import pymupdf
from bs4 import BeautifulSoup

BOARD = '/spcsv/EvmArPrblmCransGdLst.do'
DETAIL = '/spcsv/EvmArPrblmCransGdDtl.do'
SITES = {'SPC1': '/spcsv/indexMain.do', 'SPC3': '/spcsv/indexMain3.do'}
POLICE_SUBJECTS = {'헌법': 20, '형사법': 40, '경찰학': 40}
FIRE_SUBJECTS = {
    '소방학개론': '소방공무원공개경력-소방학개론',
    '행정법총론': '소방공무원공개-행정법총론',
    '응급처치학개론': '소방공무원경력-응급처치학개론',
    '화학개론': '소방공무원경력-화학개론',
    '컴퓨터일반': '소방공무원경력-컴퓨터일반',
}


def board_session(m, site):
    session = m.session()
    session.cookies.set('siteCd', site)
    response = session.post(m.GOSI + SITES[site], data={'siteCd': site}, timeout=30)
    response.raise_for_status()
    return session


def classify(title, site, date):
    title = re.sub(r'\s+', '', title)
    if '필기시험' not in title or any(word in title for word in ('승진', '경위', '간부후보생')):
        return None
    if site == 'SPC3':
        if '소방공무원' not in title:
            return None
        round_name = '소방'
    else:
        if '경찰공무원' not in title or (any(word in title for word in ('경채','특공대','경력경쟁')) and '공채' not in title):
            return None
        round_match = re.search(r'([12])차', title)
        if not round_match:
            return None
        round_name = round_match[1]
    year_match = re.search(r'(20\d\d|\d\d)년', title)
    year = int(year_match[1]) if year_match else date.year
    if year < 100:
        year += 2000
    provisional = '가답안' in title or '정답가안' in title
    final = not provisional and '정답' in title and any(w in title for w in ('최종', '확정', '정답공지', '정답공개', '정답안공개'))
    return (year, round_name, 'papers' if provisional else 'key') if provisional or final else None


def discover(m, site, first_year):
    session = board_session(m, site)
    groups = {}
    for page_no in range(1, 6):
        response = session.post(m.GOSI + BOARD, data={'hdn_curr_page': page_no}, timeout=30)
        response.raise_for_status()
        page = BeautifulSoup(response.content, 'html.parser')
        rows = page.select('a[href*="fn_egov_inqire_notice"]')
        if not rows:
            break
        oldest = dt.date.max
        for anchor in rows:
            match = re.search(r"fn_egov_inqire_notice\('(\d+)'\s*,\s*'([^']+)'", anchor['href'])
            parent = anchor.find_parent('ul', class_='tbody') or anchor.parent.parent.parent
            posted = re.search(r'20\d\d-\d\d-\d\d', parent.get_text(' ', strip=True))
            if not match or not posted:
                continue
            date = dt.date.fromisoformat(posted[0])
            oldest = min(oldest, date)
            title = anchor.get_text(' ', strip=True)
            kind = classify(title, site, date)
            if not kind or kind[0] < first_year:
                continue
            record = {'id': match[1], 'site': site, 'title': title, 'date': date.isoformat(),
                      'url': f'{m.GOSI}{DETAIL}?bbsId={match[2]}&pstId={match[1]}'}
            bucket = groups.setdefault(kind[:2], {})
            # Corrected publications precede older copies on the official board.
            bucket.setdefault(kind[2], record)
        if oldest.year < first_year or len(rows) < 10:
            break
    return [{'site': site, 'year': year, 'round': round_name, **group}
            for (year, round_name), group in groups.items() if 'papers' in group and 'key' in group]


def discover_police_archive(m, first_year):
    root = 'https://public.jinhakapply.com'
    groups = {}
    session = m.session()
    for page_no in range(1,6):
        url = root+f'/PoliceV2/Notice/List.aspx?CategoryID=9&CurrentPage={page_no}'
        page = m.soup(session,url)
        links = page.select('a[href*="QANdx="]')
        if not links:
            break
        for link in links:
            row = link.find_parent('tr')
            if row is None:
                continue
            date_match = re.search(r'20\d\d[./-]\d{1,2}[./-]\d{1,2}',row.get_text(' ',strip=True))
            if not date_match:
                continue
            date = dt.date(*map(int,re.split(r'[./-]',date_match[0])))
            kind = classify(link.get_text(' ',strip=True),'SPC1',date)
            if not kind or kind[0]<first_year:
                continue
            detail = urljoin(url,link['href'])
            groups.setdefault(kind[:2],{}).setdefault(kind[2],{
                'id':parse_qs(urlsplit(detail).query)['QANdx'][0],
                'site':'police-archive','title':link.get_text(' ',strip=True),'date':date.isoformat(),'url':detail})
    return [{'site':'SPC1','year':year,'round':round_name,**group}
            for (year,round_name),group in groups.items() if 'papers' in group and 'key' in group]


def download_police_archive(m, record, work, role):
    session=m.session()
    page=m.soup(session,record['url'])
    files=[]
    for link in page.select('a[href*="DownloadsNew.aspx"]'):
        url=urljoin(record['url'],link['href'])
        if urlsplit(url).hostname!='public.jinhakapply.com':
            continue
        name=parse_qs(urlsplit(url).query,encoding='cp949').get('fileName',[''])[0]
        compact=m.normalize(name)
        if '특공대' in compact or not name.lower().endswith('.hwp'):
            continue
        if role=='papers' and ('문제' not in compact or '답안' in compact or '정답' in compact):
            continue
        if role=='key' and ('가답안' in compact or not any(word in compact for word in ('정답','확정답안'))):
            continue
        response=m.get(session,url,headers={'Referer':record['url']},timeout=60)
        if not response.content.startswith(bytes.fromhex('d0cf11e0a1b11ae1')):
            raise ValueError('Police attachment is unavailable')
        path=work/f"police-{record['id']}-{len(files)}.hwp"
        path.write_bytes(response.content);files.append({'name':name,'path':path})
    if not files:
        raise ValueError('Police archive does not provide the official '+role)
    return files,page.get_text(' ',strip=True)


def download_notice(m, browser, record, work, role):
    if record['site']=='police-archive':
        return download_police_archive(m,record,work,role)
    session = board_session(m, record['site'])
    notice = m.soup(session, record['url'])
    match = re.search(r'fn_getFile\("(\d+_\d+)",\s*upLoadID\)', str(notice))
    if not match:
        raise ValueError('Official notice has no attachment list')
    records = m.gosi_json(session, '/spcsv/GetAtchFileLst.do', {'atchFileId': match[1]})
    files = []
    for entry in records:
        name = entry['strgFileNm']
        compact = re.sub(r'\s+', '', name)
        ext = entry['fileExtnNm'].lower()
        if entry.get('delYn') != 'N' or ext not in ('pdf', 'hwp'):
            continue
        if role == 'papers' and ('답안' in compact or '정답' in compact):
            continue
        if role == 'key' and ('가답안' in compact or '정답가안' in compact or not any(w in compact for w in ('답안', '정답'))):
            continue
        target = work / f"{record['site']}-{record['id']}-{entry['atchFileSn']}.{ext}"
        if not target.exists():
            with browser.page.expect_download(timeout=90000) as info:
                browser.page.evaluate(
                    'x=>{RAONKUPLOAD.ResetUpload(upLoadID);RAONKUPLOAD.AddUploadedFileAsObject({fileList:[{uniqueKey:0,originName:x.strgFileNm,webPath:x.filePathNm,size:x.atchFileSz}],uploadName:upLoadID},()=>RAONKUPLOAD.DownloadAllFile(upLoadID));}', entry)
            info.value.save_as(target)
        data = target.read_bytes()
        signature = b'%PDF-' if ext == 'pdf' else bytes.fromhex('d0cf11e0a1b11ae1')
        if not data.startswith(signature) or len(data) != entry['atchFileSz']:
            raise ValueError('Official attachment size or signature mismatch')
        files.append({'name': name, 'path': target})
    if not files:
        raise ValueError('No official '+role+' attachment')
    return files, notice.get_text(' ', strip=True)


def hwp_html(source, work):
    directory = work / (source.stem + '-html')
    document = directory / 'index.xhtml'
    if not document.exists():
        converter = Path(sys.executable).parent / 'Scripts' / 'hwp5html.exe'
        subprocess.run([str(converter), '--output', str(directory), str(source)],
                       check=True, capture_output=True, timeout=180)
    return document


def answer_values(m, value, choice_count=4):
    value = m.unicodedata.normalize('NFKC', value or '').strip()
    if re.sub(r'\s+', '', value) in ('전원정답', '모두정답'):
        return list(range(1, choice_count + 1))
    if not re.fullmatch(r'[1-5\s,·/]+', value):
        raise ValueError(f'Ambiguous official answer: {value!r}')
    answers = sorted(set(map(int, re.findall(r'[1-5]', value))))
    if not answers or max(answers) > choice_count:
        raise ValueError('Answer outside official choice range')
    return answers


def police_answers(m, source, work):
    html = hwp_html(source, work)
    document = BeautifulSoup(html.read_bytes(), 'html.parser')
    tables = []
    for table in document.select('table'):
        for row in table.select('tr'):
            names=[m.normalize(c.get_text()) for c in row.select('td')]
            names=[name for name in names if name in (*POLICE_SUBJECTS,'범죄학')]
            if names in (list(POLICE_SUBJECTS),[*POLICE_SUBJECTS,'범죄학']):
                tables.append((table,names))
                break
    if len(tables) != 1:
        raise ValueError('Unable to identify the ordinary police final key table')
    table,headers=tables[0]
    counts={**POLICE_SUBJECTS,'범죄학':20}
    result = {subject: {} for subject in POLICE_SUBJECTS}
    for row in table.select('tr'):
        cells = [cell.get_text(' ', strip=True) for cell in row.select('td')]
        if not cells or not cells[0].isdigit():
            continue
        number = int(cells[0])
        names = [subject for subject in headers if number<=counts[subject]]
        values = [value for value in cells[1:] if value.strip()]
        if len(values) != len(names):
            raise ValueError('Police final key column mismatch')
        for subject, value in zip(names, values):
            if subject not in result:
                continue
            if number in result[subject]:
                raise ValueError('Duplicate police key number')
            result[subject][number] = answer_values(m, value)
    for subject, count in POLICE_SUBJECTS.items():
        if set(result[subject]) != set(range(1, count+1)):
            raise ValueError('Incomplete police key: '+subject)
    return result


def police_papers(m, source, work):
    from playwright.sync_api import sync_playwright
    html = hwp_html(source, work)
    result = {}
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(channel='msedge', headless=True)
        try:
            for subject in POLICE_SUBJECTS:
                document = BeautifulSoup(html.read_bytes(), 'html.parser')
                headings = []
                heading_names = []
                for table in document.select('table'):
                    match = re.match(r'\s*【([^】]+)】',table.get_text(' ',strip=True))
                    if match and table.parent.get('class')==['Page']:
                        name=m.normalize(match[1])
                        if name in (*POLICE_SUBJECTS,'범죄학'):
                            headings.append(table);heading_names.append(name)
                if heading_names not in (list(POLICE_SUBJECTS),[*POLICE_SUBJECTS,'범죄학']):
                    raise ValueError('Unrecognized HWP subject layout')
                start = headings[list(POLICE_SUBJECTS).index(subject)]
                siblings = list(start.parent.find_all(recursive=False))
                first = siblings.index(start)
                next_index = list(POLICE_SUBJECTS).index(subject)+1
                last = siblings.index(headings[next_index]) if next_index < len(headings) else len(siblings)
                for child in siblings[:first]+siblings[last:]:
                    child.decompose()
                # Keep each HWP question and its following choices together on
                # print pages. Long questions may still flow to another page.
                children=list(start.parent.find_all(recursive=False))
                starts=[]
                for i,child in enumerate(children):
                    match=re.match(r'^\s*(\d{1,2})\.',child.get_text(' ',strip=True))
                    if match and int(match[1])==len(starts)+1:
                        starts.append(i)
                        if len(starts)==POLICE_SUBJECTS[subject]:
                            break
                if len(starts)!=POLICE_SUBJECTS[subject]:
                    raise ValueError('Unable to identify all HWP question starts')
                for first_question,last_question in zip(starts,[*starts[1:],len(children)]):
                    block=document.new_tag('div',style='break-inside:avoid;page-break-inside:avoid;')
                    children[first_question].insert_before(block)
                    for child in children[first_question:last_question]:
                        block.append(child.extract())
                target = html.parent / (subject+'.html')
                target.write_text(str(document), encoding='utf-8')
                page = browser.new_page()
                page.route('http**', lambda route: route.abort())
                page.goto(target.as_uri(), wait_until='load')
                if not page.evaluate('Array.from(document.images).every(i=>i.complete&&i.naturalWidth>0)'):
                    raise ValueError('HWP image does not render')
                output = work / (source.stem+'-'+subject+'.pdf')
                page.pdf(path=output, format='A4', print_background=True, prefer_css_page_size=True)
                page.close()
                with pymupdf.open(output) as pdf:
                    text = '\n'.join(p.get_text() for p in pdf)
                    numbers = set(map(int, re.findall(r'(?m)^\s*(\d{1,2})\.\s*', text)))
                    if not set(range(1,POLICE_SUBJECTS[subject]+1)).issubset(numbers):
                        raise ValueError('HWP conversion lost question numbers: '+subject)
                result[subject] = output
        finally:
            browser.close()
    return result


def fire_answers(m, source):
    result = {}
    with pymupdf.open(source) as doc:
        for page in doc:
            tables = [table.extract() for table in page.find_tables().tables]
            subjects = [rows[0][1] for rows in tables if rows and rows[0][0] == '과목']
            kinds = [rows[0][1] for rows in tables if rows and rows[0][0] == '구분']
            if len(subjects) != 1 or len(kinds) != 1:
                raise ValueError('Unrecognized fire-service final key page')
            subject = m.normalize(subjects[0])
            if subject in result:
                raise ValueError('Duplicate fire-service key subject')
            answers = {}
            for rows in tables:
                if not rows or rows[0] != ['문번', '정답']:
                    continue
                for number, answer in rows[1:]:
                    if number and number.isdigit():
                        n = int(number)
                        if n in answers:
                            raise ValueError('Duplicate fire-service answer')
                        answers[n] = answer_values(m, answer)
            expected = 40 if kinds[0] == '경력채용' and subject != '소방학개론' else 25
            if set(answers) != set(range(1,expected+1)):
                raise ValueError('Incomplete fire-service answer: '+subject)
            stem = ('소방공무원경력-' if kinds[0]=='경력채용' else '소방공무원공개-')+subject if subject=='소방관계법규' else FIRE_SUBJECTS.get(subject)
            if not stem:
                raise ValueError('Unregistered fire-service subject: '+subject)
            result[subject] = (stem,answers)
    return result


def fire_papers(m, source, subjects, work):
    result = {}
    with pymupdf.open(source) as doc:
        cover = doc[0].get_text().splitlines()
        numbered = {}
        for idx,page in enumerate(doc):
            match = re.match(r'\s*(\d+)\s*/\s*(\d+)',page.get_text())
            if match:
                numbered[int(match[1])] = idx
        for subject in subjects:
            rows = [i for i,line in enumerate(cover) if subject in m.normalize(line)]
            if len(rows)!=1:
                raise ValueError('No unique official cover page range: '+subject)
            match = re.search(r'(\d+)\s*[~～]\s*(\d+)', '\n'.join(cover[rows[0]:rows[0]+4]))
            if not match or not all(n in numbered for n in range(int(match[1]),int(match[2])+1)):
                raise ValueError('Missing official page range: '+subject)
            output = work / (source.stem+'-'+subject+'.pdf')
            with pymupdf.open() as section:
                section.insert_pdf(doc, from_page=numbered[int(match[1])], to_page=numbered[int(match[2])])
                section.save(output)
            result[subject]=output
    return result


def plan(m, candidate, papers, keys, key_text, work):
    if candidate['site']=='SPC3':
        date = re.search(r'(20\d\d)\s*년\s*(\d{1,2})\s*월\s*(\d{1,2})\s*일\s*시행',key_text)
        if not date or int(date[1])!=candidate['year']:
            raise ValueError('Fire-service exam date unavailable in final notice')
        day=dt.date(*map(int,date.groups())).isoformat()
        sections={}
        for kind in ('공개경쟁','경력경쟁'):
            paper = [x for x in papers if kind in m.normalize(x['name'])]
            key = [x for x in keys if kind in m.normalize(x['name'])]
            if len(paper)!=1 or len(key)!=1:
                raise ValueError('Fire-service paper / final key type mismatch')
            answers=fire_answers(m,key[0]['path'])
            split=fire_papers(m,paper[0]['path'],answers,work)
            for subject,(stem,values) in answers.items():
                if stem in sections:
                    if sections[stem][2]!=list(values.values()):
                        raise ValueError('Common fire-service answers disagree')
                    continue
                sections[stem]=(split[subject],list(values),list(values.values()),4)
        return day,sections
    if len(papers)!=1 or len(keys)!=1 or not all(x['path'].suffix=='.hwp' for x in papers+keys):
        raise ValueError('Police ordinary recruitment must have a matched HWP paper and final key')
    date=dt.date.fromisoformat(candidate['papers']['date'])
    if date.year!=candidate['year']:
        raise ValueError('Police exam date mismatch')
    answers=police_answers(m,keys[0]['path'],work)
    split=police_papers(m,papers[0]['path'],work)
    return date.isoformat(),{'경찰공무원순경-'+subject:(split[subject],list(values),list(values.values()),4)
                            for subject,values in answers.items()}


def run(m, candidates, work):
    if not candidates:
        return
    state=m.STATE/'special-processed.json'
    processed=m.study.load(state) if state.exists() else {}
    for candidate in candidates:
        publication=candidate['papers']['site']+':'+candidate['papers']['id']+':'+candidate['key']['id']
        if publication in processed:
            continue
        try:
            if candidate['papers']['site']=='police-archive':
                papers,_=download_notice(m,None,candidate['papers'],work,'papers')
                keys,key_text=download_notice(m,None,candidate['key'],work,'key')
            else:
                with m.GosiDownload() as browser:
                    papers,_=download_notice(m,browser,candidate['papers'],work,'papers')
                    keys,key_text=download_notice(m,browser,candidate['key'],work,'key')
            day,sections=plan(m,candidate,papers,keys,key_text,work)
            failed=[]
            for stem,section in sections.items():
                try:
                    points=2.5 if candidate['site']=='SPC1' else 100/len(section[1])
                    m.release_paper(stem,day,candidate['papers']['url'],candidate['key']['url'],[section],work,points=points)
                except Exception as error:
                    failed.append(stem)
                    m.log(f'RETRY {stem}: {error}')
            if not failed:
                processed[publication]=list(sections)
                m.study.dump(state,processed)
        except Exception as error:
            m.log(f'RETRY {candidate["site"]} {candidate["year"]} {candidate["round"]}: {error}')
