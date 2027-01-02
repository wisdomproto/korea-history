import sys,re,json
from pathlib import Path
import pymupdf
from PIL import Image

pdf=Path(sys.argv[1]); out=Path(sys.argv[2]); out.mkdir(parents=True,exist_ok=True)
videos={int(k):v for k,v in json.loads(Path(sys.argv[3]).read_text(encoding="utf-8")).items()}
version=sys.argv[4]
assert re.fullmatch(r"[0-9]{8}(?:-[a-f0-9]{12})?",version)
doc=pymupdf.open(pdf); qs=[]; q=None
for pi,page in enumerate(doc):
 for b in page.get_text('dict',flags=pymupdf.TEXTFLAGS_TEXT)['blocks']:
  for line in b['lines']:
   t=''.join(s['text'] for s in line['spans']).strip(); x,y,_,end=line['bbox']; m=re.match(r'^(\d{1,4})\.\s*(.*)',t)
   if m and int(m[1])==len(qs)+1 and x<90 and (not q or q['answers']):
    q={'id':int(m[1]),'page':pi,'top':y,'pre':[],'answers':[],'post':[]};qs.append(q);t=m[2]
   if not q: continue
   if re.search(r'■\s*정답\s*[:：]',t):
    assert not q['answers'],f'Duplicate answer or missing next question after {q["id"]}'
    q['answers']=[int(a) for a in re.findall(r'[1-5]',re.split('[:：]',t,maxsplit=1)[1])];q['bottom']=y;assert q['page']==pi;continue
   q['post' if q['answers'] else 'pre'].append(t)
   if q['answers']:q['finish']=(pi,end)
assert set(videos)==set(range(966,1001)), 'Official video number range changed; verify layout'
images={i:page.get_image_info() for i,page in enumerate(doc)}
result=[]
for i,q in enumerate(qs):
 n=q['id']; p=doc[q['page']]; category='photo' if 681<=n<=780 else 'illustration' if 781<=n<=865 else 'sign' if 866<=n<=965 else 'video' if 966<=n<=1000 else 'text'
 raw=' '.join(q['pre']).replace('ⓛ','①'); raw=re.split(r'\s+■',raw,maxsplit=1)[0]; parts=re.split(r'([①②③④⑤])',raw); stem=parts[0].strip(); options=[parts[j+1].strip() for j in range(1,len(parts),2)]; markers=''.join(parts[1::2]); valid=markers in ('①②③④','①②③④⑤')
 prev=qs[i-1] if i else None; lower=prev.get('finish',(prev['page'],prev['bottom']))[1] if prev and prev.get('finish',(prev['page'],prev['bottom']))[0]==q['page'] else 0
 boxes=[pymupdf.Rect(im['bbox']) for im in images[q['page']] if pymupdf.Rect(im['bbox']).y1<q['bottom']+1 and pymupdf.Rect(im['bbox']).y0>=max(lower-2,q['top']-75) and pymupdf.Rect(im['bbox']).height>15]
 record={'id':n,'type':category,'question':stem,'options':options if valid else [f'{j}번 보기' for j in range(1,5)],'answers':q['answers'],'explanation':re.sub(r'^■\s*해설\s*[:：]\s*','', ' '.join(q['post'])).strip()}
 assert valid and stem and all(options),f'Unparsed question {n}'
 assert bool(re.search(r'홈페이지\s*참조',raw)) == (category=='video'),f'Video category changed at {n}'
 if category in ('photo','illustration'): assert len(options)==5 and len(q['answers'])==2,f'Visual question layout changed at {n}'
 if category=='sign': assert len(options) in (4,5),f'Sign question layout changed at {n}'
 if boxes or category in ('photo','illustration','sign'):
  top=min([q['top']]+[b.y0 for b in boxes]); clip=pymupdf.Rect(42,max(0,top-5),799,q['bottom']-4); pix=p.get_pixmap(matrix=pymupdf.Matrix(1.5,1.5),clip=clip,alpha=False); name=f'{n:04}.webp';Image.frombytes('RGB',[pix.width,pix.height],pix.samples).save(out/name,'WEBP',quality=86);record['image']='/driving/'+version+'/'+name
 if n in videos:record['video']=videos[n]
 assert record['answers'] and len(set(record['answers']))==len(record['answers']) and all(1<=a<=len(record['options']) for a in record['answers']),n
 result.append(record)
assert len(result)>=1000 and [q['id'] for q in result]==list(range(1,len(result)+1))
(out/'questions.json').write_text(json.dumps(result,ensure_ascii=False,separators=(',',':')),encoding='utf-8')
print('questions',len(result),'images',sum('image' in q for q in result))
