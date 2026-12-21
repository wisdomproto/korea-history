import os,math,pathlib,urllib.request,json,concurrent.futures,io
import numpy as np
from PIL import Image,ImageFilter
from shapely.geometry import shape,box
from shapely.ops import unary_union
root=pathlib.Path(__file__).resolve().parents[1];out=root/'web/public/history-map'; temp=pathlib.Path(os.environ.get('TEMP','/tmp'))/'gichul-historical-gis'
out.mkdir(parents=True,exist_ok=True);temp.mkdir(parents=True,exist_ok=True)
# Requirements: numpy, Pillow, shapely. Download and cache public GIS files in the system temp directory.
# 118..137 E and 30..46.5 N, Web Mercator; identical projection for the terrain and the historical polygons.
L,R,B,T=118,137,30,46.5; W=1600
merc=lambda a:math.asinh(math.tan(math.radians(a)))
H=round(W*(merc(T)-merc(B))*180/math.pi/(R-L)); print('map',W,H,flush=True)
def proj(x,y): return (round((x-L)/(R-L)*W,1),round((merc(T)-merc(y))/(merc(T)-merc(B))*H,1))
z=7;n=2**z; px=lambda lon:(lon+180)/360*n*256;py=lambda lat:(1-merc(lat)/math.pi)/2*n*256
xmin,ymin,xmax,ymax=px(L),py(T),px(R),py(B); tx0,ty0=int(xmin//256),int(ymin//256);tx1,ty1=int(xmax//256),int(ymax//256)
coords=[(x,y) for x in range(tx0,tx1+1) for y in range(ty0,ty1+1)];print('tiles',len(coords),flush=True)
def tile(xy):
 x,y=xy;p=temp/f'terrarium-{z}-{x}-{y}.png'
 if not p.exists():
  url=f'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png';p.write_bytes(urllib.request.urlopen(url,timeout=25).read())
 return x,y,Image.open(p).convert('RGB')
canvas=Image.new('RGB',((tx1-tx0+1)*256,(ty1-ty0+1)*256))
with concurrent.futures.ThreadPoolExecutor(max_workers=12) as ex:
 for x,y,img in ex.map(tile,coords):canvas.paste(img,((x-tx0)*256,(y-ty0)*256))
a=np.array(canvas,dtype=np.float32);elev=a[:,:,0]*256+a[:,:,1]+a[:,:,2]/256-32768
# Float DEM resamples without color channel quantisation; preserve bathymetry sign.
e=Image.fromarray(elev).transform((W,H),Image.Transform.EXTENT,(xmin-tx0*256,ymin-ty0*256,xmax-tx0*256,ymax-ty0*256),Image.Resampling.BILINEAR); e=np.asarray(e,dtype=np.float32)
land=e>0
Image.fromarray(np.where(land,255,0).astype(np.uint8)).save(out/'east-asia-land-mask.png')
depth=np.clip(-e,0,4500); h=np.maximum(e,0)
# Soft natural terrain with warm coastal lowlands, highlands, and shaded slopes.
stops=np.array([0,80,250,650,1200,2000,3000,4500]); palette=np.array([[191,199,150],[184,196,141],[170,183,130],[160,167,122],[165,153,115],[183,167,129],[207,199,168],[239,235,215]],dtype=float)
land_rgb=np.stack([np.interp(h,stops,palette[:,i]) for i in range(3)],axis=-1)
sm=e
# Slope unit and NW illumination; restrained contrast so labels remain legible.
gy,gx=np.gradient(np.clip(sm,0,5000)); shade=np.clip((-gx-gy)/85,-.42,.42); light=1+shade
land_rgb=np.clip(land_rgb*light[:,:,None],0,255)
water_stops=np.array([0,50,200,700,2000,4500]); water_palette=np.array([[129,190,189],[108,169,173],[87,147,158],[66,123,145],[48,100,127],[38,84,114]],dtype=float)
sea_rgb=np.stack([np.interp(depth,water_stops,water_palette[:,i]) for i in range(3)],axis=-1)
# cartographic paper grain, kept subtle and deterministic
rng=np.random.default_rng(321); grain=rng.normal(0,1.0,size=(H,W))[:,:,None]
rgb=np.clip(np.where(land[:,:,None],land_rgb,sea_rgb)+grain,0,255).astype(np.uint8)
Image.fromarray(rgb).save(out/'east-asia-relief.webp',quality=91,method=5)
mask=Image.open(out/'east-asia-land-mask.png').convert('L')
water=Image.new('RGB',(W,H),'#8db8c4')
water.paste(Image.new('RGB',(W,H),'#aacfd1'),(0,0),mask.filter(ImageFilter.MaxFilter(7)))
water.paste(Image.new('RGB',(W,H),'#536e61'),(0,0),mask.filter(ImageFilter.MaxFilter(3)))
water.paste(Image.new('RGB',(W,H),'#e7dcb9'),(0,0),mask)
water.save(out/'east-asia-flat.webp',lossless=True)
print('terrain saved',flush=True)
# Use published dated snapshots only. Exclude snapshots with clearly anachronistic labels.
# Independent source data remains in a separate JSON with provenance. No interpolation of ancient borders.
select={400:{'Koguryo':'고구려','Paekche':'백제','Silla':'신라','Gaya':'가야','Jin':'동진','Sixteen Kingdoms':'오호 십육국'},500:{'Koguryo':'고구려','Paekche':'백제','Silla':'신라','Yamato':'야마토','Toba Wei':'북위'},600:{'Koguryo':'고구려','Paekche':'백제','Silla':'신라','Yamato':'야마토','Sui Empire':'수','Göktürks':'돌궐'},800:{'Silia':'통일 신라','Parhae':'발해','Tang Empire':'당','Japan':'일본'},1000:{'Korea':'고려','Song Empire':'송','Liao':'요','Imperial Japan (Fujiwara)':'일본'},1200:{'Goryeo':'고려','Imperial Japan (Fujiwara)':'일본'},1500:{'Korea':'조선','Ming Chinese Empire':'명','Japan':'일본'},1530:{'Korea':'조선','Ming Chinese Empire':'명','Japan (Warring States)':'일본'},1600:{'Korea':'조선','Ming Chinese Empire':'명','Japan (Warring States)':'일본'},1650:{'Korea':'조선','Manchu Empire':'청','Tokugawa shogunate':'일본'},1700:{'Korea':'조선','Manchu Empire':'청','Tokugawa shogunate':'일본'},1800:{'Korea':'조선','Qing Empire':'청','Japan':'일본'},1880:{'Korea':'조선','Manchu Empire':'청','Imperial Japan':'일본','Russian Empire':'러시아 제국'},1900:{'Korea':'대한제국','Manchu Empire':'청','Imperial Japan':'일본 제국','Russian Empire':'러시아 제국'},1920:{'Empire of Japan':'일본 제국(식민지 포함)','Chinese Warlords':'중국 군벌','Manchuria':'만주','Far Eastern SSR':'극동 공화국'},1938:{'Empire of Japan':'일본 제국(점령지 포함)','Chinese warlords':'중국','USSR':'소련'},1945:{'Korea (USSR)':'북위 38도 북쪽 소련군 진주 지역','Korea (USA)':'북위 38도 남쪽 미군정 지역','China':'중국','Manchuria':'만주','USSR':'소련','Japan (USA)':'일본'},1960:{'Japan':'일본','China':'중화인민공화국','Korea, Republic of':'대한민국','Korea, Democratic People\'s Republic of':'조선민주주의인민공화국','USSR':'소련'},2000:{'Japan':'일본','China':'중화인민공화국','Korea, Republic of':'대한민국','Korea, Democratic People\'s Republic of':'조선민주주의인민공화국','Russia':'러시아'}}
colors={'고구려':'#bd7759','백제':'#7a78b1','신라':'#d9ae55','가야':'#6fa28b','발해':'#a681b5','통일 신라':'#d9ae55','고려':'#6d9e83','조선':'#66a59a','대한제국':'#66a59a','명':'#bb8a55','청':'#bb8a55','일본':'#aa7466','일본 제국':'#ad675f','대한민국':'#72a599','조선민주주의인민공화국':'#aa756a'}
snapshots=[]
for yr, names in select.items():
 datafile=temp/f'world_{yr}.geojson'
 if not datafile.exists():datafile.write_bytes(urllib.request.urlopen('https://raw.githubusercontent.com/aourednik/historical-basemaps/master/geojson/'+datafile.name,timeout=30).read())
 d=json.loads(datafile.read_text(encoding='utf8')); features=[]
 for item in d['features']:
  props=item['properties']; orig=next((x for x in props.values() if isinstance(x,str) and x in names),None)
  if not orig:continue
  try:g=shape(item['geometry']);g=(g if g.is_valid else g.buffer(0)).intersection(box(L,B,R,T)).simplify(.024,preserve_topology=True)
  except:continue
  if g.is_empty or g.area<.03:continue
  polys=list(g.geoms) if g.geom_type in ('MultiPolygon','GeometryCollection') else [g]
  polys=[x for x in polys if x.geom_type=='Polygon' and x.area>.01]
  if not polys:continue
  pth=''.join('M'+'L'.join(f'{proj(*c[:2])[0]} {proj(*c[:2])[1]}' for c in ring.coords)+'Z' for poly in polys for ring in [poly.exterior,*poly.interiors]); biggest=max(polys,key=lambda p:p.area); point=biggest.representative_point();x,y=proj(point.x,point.y); name=names[orig]
  features.append({'name':name,'sourceName':orig,'d':pth,'label':[x,y],'color':colors.get(name,'#c1ad83')})
 snapshots.append({'year':yr,'features':features}); print(yr,len(features),flush=True)
(out/'historical-boundaries.json').write_text(json.dumps({'source':'https://github.com/aourednik/historical-basemaps','license':'GPL-3.0','projection':{'left':L,'right':R,'bottom':B,'top':T,'width':W,'height':H},'snapshots':snapshots},ensure_ascii=False,separators=(',',':')),encoding='utf8')
(out/'historical-boundaries-LICENSE.txt').write_bytes(urllib.request.urlopen('https://raw.githubusercontent.com/aourednik/historical-basemaps/master/LICENSE',timeout=20).read());print('historic boundaries saved',flush=True)


