import {coastWindows, COAST_URL, COAST_Y_SCALE} from "@/lib/atlas-coast";
import {studyRegions, watercourses} from "@/lib/study-regions";
import {MAP_HEIGHT, MAP_WIDTH} from "@/lib/history-map";
import {project, type XY} from "./khitan-geography";

async function picture(url:string) {
  const image=new Image();
  image.src=url;
  await image.decode();
  return image;
}

async function coastline() {
  const response=await fetch(COAST_URL);
  if(!response.ok) throw Error("해안선 자료를 불러오지 못했습니다.");
  const coast=coastWindows(new Uint8Array(await response.arrayBuffer()),COAST_Y_SCALE);
  return new Path2D(coast(125,425,978,780));
}

// Blend the detailed north-west tiles into the atlas at the outside edges.
// A single shaded mosaic also keeps the colour stable across camera moves.
async function reliefDetail() {
  const mosaic=document.createElement("canvas");
  const size=1000;
  mosaic.width=size*2;mosaic.height=size*3;
  const ctx=mosaic.getContext("2d")!;
  ctx.filter="grayscale(1) contrast(1.3)";
  await Promise.all([2,3].flatMap(x=>[3,4,5].map(async y=>{
    const tile=await picture("/history-map/hd/"+x+"-"+y+".webp");
    ctx.drawImage(tile,(x-2)*size,(y-3)*size,size,size);
  })));
  ctx.filter="none";
  ctx.globalCompositeOperation="destination-in";
  for(const ramp of [ctx.createLinearGradient(0,0,mosaic.width,0),ctx.createLinearGradient(0,0,0,mosaic.height)]){
    ramp.addColorStop(0,"transparent");ramp.addColorStop(.14,"#000");
    ramp.addColorStop(.86,"#000");ramp.addColorStop(1,"transparent");
    ctx.fillStyle=ramp;ctx.fillRect(0,0,mosaic.width,mosaic.height);
  }
  return mosaic;
}

// Cache the coast and river test in map coordinates. Units can move in groups
// without running point-in-polygon for every foot of every horse on each frame.
function landMask(shore:Path2D, water:Path2D) {
  const mask=document.createElement("canvas");
  const k=3, x=425,y=635;
  mask.width=450*k;mask.height=450*k;
  const ctx=mask.getContext("2d")!;
  ctx.setTransform(k,0,0,k,-x*k,-y*k);
  ctx.fill(shore,"evenodd");
  ctx.globalCompositeOperation="destination-out";
  ctx.lineWidth=1.25;
  ctx.stroke(water);
  const {data,width,height}=ctx.getImageData(0,0,mask.width,mask.height);
  return (u:number,v:number)=>{
    const a=Math.floor((u-x)*k),b=Math.floor((v-y)*k);
    return a>=0&&a<width&&b>=0&&b<height&&data[(b*width+a)*4+3]>170;
  };
}

export async function loadTerrain() {
  const [shore,units,fort,fire,ruins,royal,relief,detail]=await Promise.all([
    coastline(),picture("/goryeo-khitan/units.webp"),picture("/imjin/icons/fortress.webp"),
    picture("/imjin/icons/fortress-fire.webp"),picture("/imjin/icons/fortress-ruined.webp"),
    picture("/imjin/icons/royal-banner.webp"),picture("/history-map/east-asia-relief.webp"),
    reliefDetail()
  ]);
  const water=new Path2D(watercourses.압록강+watercourses.청천강+watercourses.대동강+watercourses.임진강+watercourses.한강);
  const north=new Path2D();
  const bank:XY[]=[[0,890],[430,841],[508,777],[536,742],[550,729],[560,717],[578,704],[592,701],[618,682],[693,638],[817,571],[995,516],[995,400],[0,400]];
  for(const p of bank) north.lineTo(...p);
  north.closePath();
  const goryeo=studyRegions(1010)?.features.map(f=>new Path2D(f.d))??[];
  return {shore,units,fort,fire,ruins,royal,relief,detail,water,north,goryeo,onLand:landMask(shore,water),
    base:document.createElement("canvas"),key:""};
}

export type Terrain=Awaited<ReturnType<typeof loadTerrain>>;

export function landscape(c:CanvasRenderingContext2D,terrain:Terrain,x:number,y:number,scale:number,ratio:number) {
  const {base,shore,relief,detail,north,goryeo}=terrain;
  const w=c.canvas.width,h=c.canvas.height;
  const key=[w,h,x,y,scale,ratio].join("/");
  if(terrain.key!==key) {
    if(base.width!==w||base.height!==h) {base.width=w;base.height=h;}
    const b=base.getContext("2d")!;
    b.setTransform(ratio,0,0,ratio,0,0);
    const sea=b.createLinearGradient(0,0,0,h/ratio);
    sea.addColorStop(0,"#23495a");sea.addColorStop(1,"#102d40");
    b.fillStyle=sea;b.fillRect(0,0,w/ratio,h/ratio);
    b.save();b.translate(x,y);b.scale(scale,scale);
    b.lineJoin="round";
    b.strokeStyle="#8ed6cf22";b.lineWidth=11/scale;b.stroke(shore);
    b.strokeStyle="#a5e1da99";b.lineWidth=3/scale;b.stroke(shore);
    b.clip(shore,"evenodd");
    b.fillStyle="#828673";b.fillRect(0,0,MAP_WIDTH,MAP_HEIGHT);
    b.fillStyle=b.strokeStyle="#4d89b6";b.lineWidth=1/scale;
    for(const region of goryeo){b.fill(region);b.stroke(region);}
    b.fillStyle="#ba5b48";b.fill(north);
    b.globalCompositeOperation="multiply";
    b.globalAlpha=.55;
    b.drawImage(relief,0,0,MAP_WIDTH,MAP_HEIGHT);
    b.globalAlpha=.75;
    b.drawImage(detail,400,600,400,600);
    b.restore();
    terrain.key=key;
  }
  c.drawImage(base,0,0,w/ratio,h/ratio);
}

export const riverLabels:[string,XY,number][]=[
  ["압록강",project(124.86,40.45),-.45],
  ["청천강",project(126.05,39.87),-.75],
  ["대동강",project(125.54,38.92),-.73],
  ["임진강",project(126.99,37.96),-.72],
];
