import type {XY} from "./goryeo-geometry";

type Context=CanvasRenderingContext2D;
type Paint=(c:Context,scale:number,small:boolean)=>void;
function surface(w:number,h:number){
  const canvas=document.createElement("canvas");
  canvas.width=w;canvas.height=h;
  return canvas.getContext("2d")!;
}

// The inset uses the same coast, regions and front as the main map. Rasterise
// its land mask and the cumulative outlines once, rather than replaying a war
// whenever the player seeks to a late scene.
export function makeOverview(shore:Path2D,regions:Path2D[],advances:Path2D[],theater:"khitan"|"mongol"|"joseon"|"korea"){
  const joseon=theater==="joseon";
  const korea=theater==="korea";
  const northMargin=theater==="khitan"?84:0;
  const inset=joseon||korea?{x:448,y:400,width:688,height:1120,resolution:.375}
    :{x:502,y:687-northMargin,width:512,height:812+northMargin,resolution:.375};
  const {x,y,width,height,resolution:k}=inset;
  const base=surface(width*k,height*k),mini=surface(width*k,height*k);
  base.setTransform(k,0,0,k,-x*k,-y*k);
  base.clip(shore,"evenodd");
  base.fillStyle=joseon?"#a4c7b5":korea?"#356a9f":"#5287ac";
  for(const region of regions)base.fill(region);
  const tile=surface(24,24);
  tile.beginPath();tile.moveTo(-1,25);tile.lineTo(25,-1);
  tile.lineWidth=joseon?2.6:2;tile.strokeStyle=joseon?"#87432685":"#ffd4ab6b";tile.stroke();
  const hatch=tile.createPattern(tile.canvas,"repeat")!;
  const history=[new Path2D()];
  for(const area of advances){
    const union=new Path2D(history[history.length-1]);
    union.addPath(area);
    history.push(union);
  }
  return {base,mini,hatch,history,inset,joseon,korea};
}
export type Overview=ReturnType<typeof makeOverview>;

export function paintHistory(c:Context,terrain:Overview,seen:Path2D,scale:number,small:boolean){
  c.fillStyle=small?"#ba8066":terrain.joseon?"#cf9769a6":terrain.korea?"#d4995e52":"#bb735799";
  c.fill(seen);
  if(!small){
    const spacing=scale<1?8:16;
    terrain.hatch.setTransform(new DOMMatrix().scale(spacing/(24*scale)));
    c.fillStyle=terrain.hatch;c.fill(seen);
  }
}

// Draw a locator for regional views and return its bounds for label placement.
export function locator(c:Context,terrain:Overview,paint:Paint,
                        compact:boolean,center:XY,span:XY,width:number){
  const {base,mini,inset}=terrain;
  const {x,y,width:w,height:h,resolution:k}=inset;
  mini.save();
  mini.clearRect(0,0,mini.canvas.width,mini.canvas.height);
  mini.drawImage(base.canvas,0,0);
  mini.setTransform(k,0,0,k,-x*k,-y*k);
  mini.globalCompositeOperation="source-atop";
  paint(mini,k,true);
  mini.restore();
  const frame=compact?80:102,high=compact?111:145;
  const left=width-frame-(compact?7:12),top=terrain.joseon?(compact?7:12):(compact?37:45);
  const r=(high-9)/h;
  c.save();c.translate(left,top);
  c.beginPath();c.roundRect(0,0,frame,high,8);c.fillStyle="#081a2cdb";c.fill();
  c.strokeStyle="#e3f6ff47";c.lineWidth=1;c.stroke();c.clip();
  const gap=(frame-w*r)/2;
  c.drawImage(mini.canvas,gap,4,w*r,h*r);
  const fx=gap+(center[0]-x)*r,fy=4+(center[1]-y)*r;
  const rw=Math.max(10,span[0]*r),rh=Math.max(9,span[1]*r);
  // Show the intersection with the inset, keeping all four edges visible
  // when the regional view extends outside the peninsula.
  const x0=Math.max(3,fx-rw/2),y0=Math.max(3,fy-rh/2);
  const x1=Math.min(frame-3,fx+rw/2),y1=Math.min(high-3,fy+rh/2);
  if(x1>x0&&y1>y0){
    c.fillStyle="#ffe7a81a";c.fillRect(x0,y0,x1-x0,y1-y0);
    c.lineWidth=2.8;c.strokeStyle="#0e283999";c.strokeRect(x0,y0,x1-x0,y1-y0);
    c.lineWidth=1.2;c.strokeStyle="#ffe3a1";c.strokeRect(x0,y0,x1-x0,y1-y0);
  }
  c.beginPath();c.arc(fx,fy,2,0,2*Math.PI);c.fillStyle="white";c.fill();
  c.restore();
  return {x:left-5,y:0,w:frame+10,h:top+high+5};
}
