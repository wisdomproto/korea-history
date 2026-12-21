"""Rebuild the atlas terrain overlay. Requires Pillow, numpy, scipy and shapely.
Run after build-history-map-assets.py to reuse its Terrarium cache.
"""
from pathlib import Path
import json, math, subprocess, tempfile, urllib.request, heapq
from PIL import Image
import numpy as np
from scipy.ndimage import gaussian_filter
from shapely.geometry import LineString, Polygon

web = Path(__file__).resolve().parents[1] / 'web'
cache = Path(tempfile.gettempdir()) / 'gichul-historical-gis'
source = cache / 'rivers.json'
if not source.exists():
    urllib.request.urlretrieve('https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_10m_rivers_lake_centerlines.geojson', source)
network = json.loads(subprocess.check_output(['node','--import','tsx','-e',"""
const {studyNetwork}=require('./lib/study-regions.ts');
console.log(JSON.stringify([-57,-37,-18,42,313,391,475,532,551,553,562,660,668,676,698,719,818,900,901,918,926,935,936,1392,1592].map(studyNetwork)))
"""],cwd=web))

# Same Web Mercator pixel centres as the displayed terrain raster.
merc = lambda lat: math.asinh(math.tan(math.radians(lat)))
def project(p):
    return (round((p[0]-118)*1600/19,1),round((merc(46.5)-merc(p[1]))*1783/(merc(46.5)-merc(30)),1))
def key(p):
    return ','.join('%g'%v for v in p)
def pixel(lon,lat):
    return (lon+180)*32768/360,(1-merc(lat)/math.pi)*16384
x,y=pixel(118,46.5)
r,b=pixel(137,30)
u,v=int(x//256),int(y//256)
tiles=np.vstack([np.hstack([np.asarray(Image.open(cache/f'terrarium-7-{i}-{j}.png').convert('RGB'),dtype='f')
                           for i in range(u,int(r//256)+1)]) for j in range(v,int(b//256)+1)])
z=tiles[:,:,0]*256+tiles[:,:,1]+tiles[:,:,2]/256-32768
dem=np.asarray(Image.fromarray(z).transform((1600,1783),Image.Transform.EXTENT,
               (x-256*u,y-256*v,r-256*u,b-256*v),Image.Resampling.BILINEAR))
land=np.maximum(dem,0)
# Relative elevation at two scales favours continuous high ground over
# short isolated peaks. Constrain each search to the historical corridor.
relief=gaussian_filter(land,.8)-gaussian_filter(land,6)
score=np.tanh(relief/(45+gaussian_filter(land,8)*.1))
def route(a,b,valley=False):
    ax,ay=a; bx,by=b
    size=math.dist(a,b)
    radius=min(19,size*.24)
    if size<6 or min(ay,by)<0 or max(ax,bx)>=1599:
        return []
    start=(round(ax),round(ay)); end=(round(bx),round(by))
    x0=max(0,int(min(ax,bx)-radius)); x1=min(1600,int(max(ax,bx)+radius)+1)
    y0=max(0,int(min(ay,by)-radius)); y1=min(1783,int(max(ay,by)+radius)+1)
    yy,xx=np.mgrid[y0:y1,x0:x1]
    t=((xx-ax)*(bx-ax)+(yy-ay)*(by-ay))/size**2
    dist=np.hypot(xx-ax-t*(bx-ax),yy-ay-t*(by-ay))
    local=dem[y0:y1,x0:x1]
    if (local>0).mean()<.015: return []
    span=np.clip(1+np.minimum(t,1-t)*size*.65,1,radius)
    cost=1.65+1.19*score[y0:y1,x0:x1]*(1 if valley else -1)+2.6*(dist/span)**2
    cost[local<=0]=1.8+3*(dist[local<=0]/radius)**2
    cost[(dist>radius)|(t<-.05)|(t>1.05)]=np.inf
    heap=[(0,start)]
    best={start:0}; prev={}
    while heap:
        d,p=heapq.heappop(heap)
        if p==end: break
        if d>best[p]: continue
        for dx,dy in ((1,0),(-1,0),(0,1),(0,-1),(1,1),(-1,1),(1,-1),(-1,-1)):
            q=p[0]+dx,p[1]+dy
            if not (x0<=q[0]<x1 and y0<=q[1]<y1): continue
            nd=d+float(cost[q[1]-y0,q[0]-x0])*(1.4142 if dx*dy else 1)
            if nd<best.get(q,math.inf):
                best[q]=nd; prev[q]=p
                heapq.heappush(heap,(nd,q))
    if end not in prev: return []
    path=[end]
    while path[-1]!=start: path.append(prev[path[-1]])
    pts=np.array(path[::-1],float)
    pts[1:-1]=.23*pts[:-2]+.54*pts[1:-1]+.23*pts[2:]
    pts[0]=a; pts[-1]=b
    return list(LineString(pts).simplify(.4).coords)[1:-1]

rivers={}
for f in json.loads(source.read_text(encoding='utf8'))['features']:
    name=f['properties']['name']
    if name in ('Yalu','Tumen','Namhan','Nakdong','Han','Liao','Erdao','Muling','Ussuri'):
        for line in f['geometry']['coordinates']:
            if 118<line[0][0]<137 and 30<line[0][1]<46.5:
                rivers.setdefault(name,[]).append([project(p) for p in line])
west_to_east=[line if line[0][0]<line[-1][0] else line[::-1] for line in rivers['Yalu']]
yalu=list(dict.fromkeys(p for line in sorted(west_to_east) for p in line))
split=yalu.index(project([127.646658,41.433173]))
routes={}
for line in (yalu[:split+1],yalu[split:],rivers['Tumen'][0]):
    routes[line[0],line[-1]]=line[1:-1]
for diagram in network:
    for region in diagram['regions']:
        ring=list(map(tuple,region['ring']))
        for a,b in zip(ring,ring[1:]+ring[:1]):
            if (a,b) in routes or (b,a) in routes: continue
            # Lower Seomjin and Geum valley corridors, not surveyed channel data.
            valley=(project([127.59,35.2])[1]<=min(a[1],b[1]) and 796<min(a[0],b[0])<825
                    or project([126.88,36.11]) in (a,b))
            routes[a,b]=route(a,b,valley)

def outline(region):
    ring=list(map(tuple,region['ring']))
    for a,b in zip(ring,ring[1:]+ring[:1]):
        yield a
        yield from (routes[a,b] if (a,b) in routes else reversed(routes[b,a]))
for diagram in network:
    previous={}
    for region in diagram['regions']:
        poly=Polygon(list(outline(region)))
        if not poly.is_valid:
            from shapely.validation import explain_validity
            raise ValueError((diagram['year'],region['name'],explain_validity(poly)))
        for name,other in previous.items():
            overlap=poly.intersection(other)
            if overlap.area>.01:
                raise ValueError((diagram['year'],region['name'],name,overlap.area,overlap.bounds))
        previous[region['name']]=poly
# The remaining lines are study aids. Route between representative waypoints
# on the same DEM, without altering the province polygons.
def trace(points,valley):
    anchors=list(map(project,points))
    line=[anchors[0]]
    for a,b in zip(anchors,anchors[1:]):
        line.extend(route(a,b,valley))
        line.append(b)
    return [line]
extra={
 '대동강':[(126.86,39.95),(126.38,39.64),(126.15,39.42),(125.92,39.24),(125.75,39.02),(125.6,38.88),(125.41,38.74),(125.15,38.68)],
 '금강':[(127.52,35.75),(127.56,35.95),(127.59,36.06),(127.71,36.25),(127.49,36.48),(127.3,36.5),(127.12,36.46),(126.91,36.29),(126.87,36.12),(126.76,36)],
 '영산강':[(127.02,35.36),(126.87,35.2),(126.78,35.12),(126.73,35.01),(126.62,34.97),(126.44,34.8)],
 '섬진강':[(127.38,35.73),(127.28,35.56),(127.19,35.41),(127.33,35.28),(127.51,35.19),(127.6,35.19),(127.73,35.06),(127.76,34.94)],
 '북한강':[(127.95,38.52),(127.79,38.21),(127.71,38.1),(127.68,37.89),(127.52,37.82),(127.4,37.68),(127.31,37.53)],
 '임진강':[(127.48,38.66),(127.21,38.34),(127.02,38.12),(126.91,38.02),(126.79,37.88),(126.67,37.78)],
 '청천강':[(126.58,40.24),(126.27,40.02),(125.9,39.82),(125.67,39.64),(125.39,39.55)],
 '금호강':[(129.1,36.08),(128.94,35.96),(128.76,35.88),(128.58,35.91),(128.47,35.83)],
 '남강':[(127.78,35.51),(127.9,35.34),(128.08,35.18),(128.29,35.29),(128.39,35.39)]}
mountains={
 '태백산맥':[(127.72,39.02),(128.12,38.64),(128.46,38.12),(128.57,37.8),(128.75,37.69),(128.92,37.16),(129.13,36.74),(129.15,36.39),(129.04,35.81),(129.05,35.25)],
 '소백산맥':[(128.92,37.16),(128.49,36.96),(128.34,36.82),(128.05,36.76),(127.87,36.54),(127.96,36.32),(127.75,35.87),(127.61,35.52),(127.73,35.34)],
 '낭림산맥':[(127.37,41.25),(127.07,40.41),(126.95,40.07),(127.14,39.67),(127.06,39.14)],
 '함경산맥':[(129.85,42.58),(129.58,42.08),(129.23,41.69),(128.88,41.14),(128.5,40.82),(128.14,40.62)],
 '차령산맥':[(128.46,37.73),(128.05,37.37),(127.64,37.1),(127.29,36.82),(127.03,36.57),(126.88,36.41),(126.63,36.33)],
 '노령산맥':[(127.75,35.87),(127.4,35.8),(127.15,35.72),(126.89,35.48),(126.67,35.37),(126.44,35.15)],
 '광주산맥':[(127.6,38.37),(127.42,38.03),(127.32,37.79),(127.2,37.49),(127.08,37.33)],
 '마천령산맥':[(128.06,42.01),(128.28,41.65),(128.31,41.19),(128.46,40.76),(128.7,40.52)]}
names={'Yalu':'압록강','Tumen':'두만강','Han':'한강','Namhan':'남한강','Nakdong':'낙동강',
       'Liao':'요하','Muling':'목릉하','Erdao':'이도백하','Ussuri':'우수리강'}
def svg(lines):
    return ''.join('M'+'L'.join(map(key,line)) for line in lines)
water={names[k]:svg(v) for k,v in rivers.items()}
# Split the generalized Natural Earth line at the Bukhan confluence.
nam=rivers['Namhan'][0]
join=project(extra['북한강'][-1])
k=min(range(len(nam)),key=lambda i:math.dist(join,nam[i]))
water['남한강']=svg([nam[:k]+[join]])
water['한강']=svg([[join]+nam[k+1:]+rivers['Han'][0][1:]+[project([126.67,37.78]),project([126.54,37.77])]])
water.update({k:svg(trace(v,True)) for k,v in extra.items()})
data={'edges':{key(a)+' '+key(b):[key(p) for p in pts] for (a,b),pts in routes.items() if pts},
      'rivers':water,'mountains':{k:svg(trace(v,False)) for k,v in mountains.items()}}
print(len(data['edges']), 'terrain segments')
(web/'lib/region-terrain.json').write_text(json.dumps(data,separators=(',',':')),encoding='utf8')
