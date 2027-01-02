import sys,re,json,concurrent.futures
from pathlib import Path
import pymupdf,requests
from bs4 import BeautifulSoup
from PIL import Image

pdf=Path(sys.argv[1]); out=Path(sys.argv[2]); out.mkdir(parents=True,exist_ok=True)
doc=pymupdf.open(pdf); qs=[]; q=None
for pi,page in enumerate(doc):
 for b in page.get_text('dict',flags=pymupdf.TEXTFLAGS_TEXT)['blocks']:
  for line in b['lines']:
   t=''.join(s['text'] for s in line['spans']).strip(); x,y,_,end=line['bbox']; m=re.match(r'^(\d{1,4})\.\s*(.*)',t)
   if m and int(m[1])==len(qs)+1 and x<90 and (not q or q['answers']):
    q={'id':int(m[1]),'page':pi,'top':y,'pre':[],'answers':[],'post':[]};qs.append(q);t=m[2]
   if not q: continue
   if re.search(r'■\s*정답\s*[:：]',t):
    q['answers']=[int(a) for a in re.findall(r'[1-5]',re.split('[:：]',t,maxsplit=1)[1])];q['bottom']=y;assert q['page']==pi;continue
   q['post' if q['answers'] else 'pre'].append(t)
   if q['answers']:q['finish']=(pi,end)
base='https://www.safedriving.or.kr/subExamBoard/'
params={'menuCd':'MN-PO-1153'}
links={}
for i in range(1,9):
 r=requests.get(base+'selectSubExamBoardMovieList.do',params={**params,'pageIndex':i},timeout=18);r.raise_for_status()
 for a in BeautifulSoup(r.content,'html.parser').select('a[href]'):
  text=a.get_text(' ',strip=True); n=re.search(r'동영상\s*\((\d+)\)',text); d=re.search(r'fnGoDetail\(["\'](\d+)',a['href'])
  if n and d and '1,2종' in text and 966<=int(n[1])<=1000:links.setdefault(int(n[1]),d[1])
def video(item):
 n,d=item; url=base+'selectSubExamBoardMovie.do'; r=requests.get(url,params={**params,'bbscttSn':d},timeout=20);r.raise_for_status()
 for a in BeautifulSoup(r.content,'html.parser').select('a[href]'):
  if re.search(r'\.(mp4|wmv|avi)',a.get_text(' ',strip=True).lower()) and 'FileDown' in a['href']:return n,a['href']
 raise ValueError(n)
with concurrent.futures.ThreadPoolExecutor(max_workers=6) as ex: videos=dict(ex.map(video,links.items()))
print('videos',len(videos),flush=True);assert len(videos)==35
images={i:page.get_image_info() for i,page in enumerate(doc)}
result=[]
for i,q in enumerate(qs):
 n=q['id']; p=doc[q['page']]; category='photo' if 681<=n<=780 else 'illustration' if 781<=n<=865 else 'sign' if 866<=n<=965 else 'video' if 966<=n<=1000 else 'text'
 raw=' '.join(q['pre']).replace('ⓛ','①'); raw=re.split(r'\s+■',raw,maxsplit=1)[0]; parts=re.split(r'([①②③④⑤])',raw); stem=parts[0].strip(); options=[parts[j+1].strip() for j in range(1,len(parts),2)]; markers=''.join(parts[1::2]); valid=markers in ('①②③④','①②③④⑤')
 prev=qs[i-1] if i else None; lower=prev.get('finish',(prev['page'],prev['bottom']))[1] if prev and prev.get('finish',(prev['page'],prev['bottom']))[0]==q['page'] else 0
 boxes=[pymupdf.Rect(im['bbox']) for im in images[q['page']] if pymupdf.Rect(im['bbox']).y1<q['bottom']+1 and pymupdf.Rect(im['bbox']).y0>=max(lower-2,q['top']-75) and pymupdf.Rect(im['bbox']).height>15]
 record={'id':n,'type':category,'question':stem,'options':options if valid else [f'{j}번 보기' for j in range(1,5)],'answers':q['answers'],'explanation':re.sub(r'^■\s*해설\s*[:：]\s*','', ' '.join(q['post'])).strip()}
 if boxes or category in ('photo','illustration','sign') or not valid:
  top=min([q['top']]+[b.y0 for b in boxes]); clip=pymupdf.Rect(42,max(0,top-5),799,q['bottom']-4); pix=p.get_pixmap(matrix=pymupdf.Matrix(1.5,1.5),clip=clip,alpha=False); name=f'{n:04}.webp';Image.frombytes('RGB',[pix.width,pix.height],pix.samples).save(out/name,'WEBP',quality=86);record['image']='/driving/'+name
 if n in videos:record['video']=videos[n]
 assert all(1<=a<=len(record['options']) for a in record['answers']),n
 result.append(record)
assert len(result)==1136
(out/'questions-20261130.json').write_text(json.dumps(result,ensure_ascii=False,separators=(',',':')),encoding='utf-8')
print('questions',len(result),'images',sum('image' in q for q in result))
