# Requires numpy, Pillow, contourpy, scipy, shapely.
import os,math,pathlib,urllib.request,concurrent.futures,time
from PIL import Image
temp=pathlib.Path(os.environ['TEMP'])/'gichul-historical-gis'
merc=lambda a:math.asinh(math.tan(math.radians(a)))
def tile(xy):
 z,x,y=xy;p=temp/f'terrarium-{z}-{x}-{y}.png'
 if p.exists() and p.stat().st_size>256:return
 for n in range(4):
  try:
   url=f'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png'
   data=urllib.request.urlopen(url,timeout=16).read()
   if data[:4]!=b'\x89PNG':raise ValueError()
   p.write_bytes(data);return
  except Exception:time.sleep(1+n)
 print("missing",xy,flush=True)
def coords(z,L,R,B,T):
 n=2**z;px=lambda lon:int((lon+180)/360*n);py=lambda lat:int((1-merc(lat)/math.pi)/2*n)
 return [(z,x,y) for x in range(px(L),px(R)+1) for y in range(py(T),py(B)+1)]
with concurrent.futures.ThreadPoolExecutor(max_workers=14) as ex:
 for a in [coords(10,124,131,33,39.6),coords(9,118,137,30,46.5)]:
  print('start',len(a),flush=True);list(ex.map(tile,a));print('done',flush=True)
import numpy as np, contourpy
from scipy.ndimage import gaussian_filter
from shapely.geometry import LineString
root=pathlib.Path(__file__).resolve().parents[1]
out=root/'web/public/history-map/hd'
out.mkdir(exist_ok=True)
W,H=1600,1800
def elevation(z,L,R,B,T):
 grid=coords(z,L,R,B,T)
 x0=min(c[1] for c in grid);y0=min(c[2] for c in grid)
 w=max(c[1] for c in grid)-x0+1;h=max(c[2] for c in grid)-y0+1
 elev=np.empty((256*h,256*w),np.float32)
 for z,x,y in grid:
  p=temp/f'terrarium-{z}-{x}-{y}.png'
  a=np.asarray(Image.open(p).convert('RGB'),np.float32)
  y1=(y-y0)*256;x1=(x-x0)*256
  elev[y1:y1+256,x1:x1+256]=a[:,:,0]*256+a[:,:,1]+a[:,:,2]/256-32768
 return Image.fromarray(elev),x0*256,y0*256
def crop(data,z,x,y,w,h,s):
 img,ox,oy=data
 n=256*(2**z)
 px=lambda X:(298+X*19/W)*n/360-ox
 py=lambda Y:(1-(merc(46.5)-Y/H*(merc(46.5)-merc(30)))/math.pi)*n/2-oy
 return np.asarray(img.transform((w*s,h*s),Image.Transform.EXTENT,(px(x),py(y),px(x+w),py(y+h)),Image.Resampling.BILINEAR))
def color(e):
 stops=[-4500,-2000,-700,-200,-50,0,0.01,80,250,650,1200,2000,3000,4500]
 palette=np.array([[38,84,114],[48,100,127],[66,123,145],[87,147,158],[108,169,173],[129,190,189],[191,199,150],[184,196,141],[170,183,130],[160,167,122],[165,153,115],[183,167,129],[207,199,168],[239,235,215]])
 gy,gx=np.gradient(np.clip(e,0,5000))
 light=1+np.clip((-gx-gy)/110,-.36,.36)
 rgb=np.stack([np.interp(e,stops,palette[:,i])*light for i in range(3)],axis=-1)
 return Image.fromarray(np.clip(rgb,0,255).astype(np.uint8))
# More samples across the Korean peninsula. The rest of East Asia stays at zoom 9.
base=elevation(9,118,137,30,46.5)
south=elevation(10,124,131,33,39.6)
def tiledata(x,y,w,h,s):
 e=crop(base,9,x,y,w,h,s).copy()
 l,r=max(x,510),min(x+w,1090)
 t,b=max(y,800),min(y+h,1480)
 if l<r and t<b:e[(t-y)*s:(b-y)*s,(l-x)*s:(r-x)*s]=crop(south,10,l,t,r-l,b-t,s)
 return e
for j in range(9):
 for i in range(8):
  x,y=i*200,j*200; h=min(200,H-y)
  s=8 if 2<=i<=5 and 3<=j<=7 else 4
  color(tiledata(x,y,200,h,s)).save(out/f'{i}-{j}.webp',quality=86)
print("terrain ready",flush=True)
# Assemble a single coastline with no internal tile seams.
xs=np.arange(W*4);ys=np.arange(H*4)
xs=np.sort(np.r_[xs,np.arange(510*4,1090*4)+.5])/4
ys=np.sort(np.r_[ys,np.arange(800*4,1480*4)+.5])/4
arr=np.empty((len(ys),len(xs)),np.float32)
for x,X,sx in [(0,510,4),(510,1090,8),(1090,W,4)]:
 for y,Y,sy in [(0,800,4),(800,1480,8),(1480,H,4)]:
  s=max(sx,sy)
  data=tiledata(x,y,X-x,Y-y,s)[::s//sy,::s//sx]
  arr[np.searchsorted(ys,y):np.searchsorted(ys,Y),np.searchsorted(xs,x):np.searchsorted(xs,X)]=data>0
del base,south
gaussian_filter(arr,.88,output=arr)
arr[[0,-1],:]=0;arr[:,[0,-1]]=0
paths=[]
for ring in contourpy.contour_generator(z=arr).lines(.5):
 if len(ring)<8:continue
 ring[:,0]=np.interp(ring[:,0],np.arange(len(xs)),xs)
 ring[:,1]=np.interp(ring[:,1],np.arange(len(ys)),ys)
 simplified=LineString(ring).simplify(.095,preserve_topology=False)
 if simplified.length<1.1:continue
 paths.append('M'+'L'.join(f'{x:.2f},{y:.2f}' for x,y in simplified.coords[:-1])+'Z')
(out/'coast.txt').write_text(''.join(paths),encoding='ascii')
print('paths',len(paths))
