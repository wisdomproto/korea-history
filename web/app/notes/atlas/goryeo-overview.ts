import type {XY} from "./goryeo-geometry";
import type {Terrain} from "./goryeo-terrain";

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
export function makeOverview(terrain:Terrain,advances:Path2D[],northMargin=0){
  const inset={x:502,y:687-northMargin,width:512,height:812+northMargin,resolution:.375};
  const {x,y,width,height,resolution:k}=inset;
  const base=surface(width*k,height*k),mini=surface(width*k,height*k);
  base.setTransform(k,0,0,k,-x*k,-y*k);
  base.clip(terrain.coast.wide,"evenodd");
  base.fillStyle="#5287ac";
  for(const region of terrain.goryeo)base.fill(region);
  const tile=surface(24,24);
  tile.beginPath();tile.moveTo(-1,25);tile.lineTo(25,-1);
  tile.lineWidth=2;tile.strokeStyle="#ffd4ab6b";tile.stroke();
  const hatch=tile.createPattern(tile.canvas,"repeat")!;
  const history=[new Path2D()];
  for(const area of advances){
    const union=new Path2D(history[history.length-1]);
    union.addPath(area);
    history.push(union);
  }
  return {base,mini,hatch,history,inset};
}
type Overview=ReturnType<typeof makeOverview>;

export function paintHistory(c:Context,terrain:Overview,seen:Path2D,scale:number,small:boolean){
  c.fillStyle=small?"#ba8066":"#bb735799";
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
  const left=width-frame-(compact?7:12),top=compact?37:45;
  const r=(high-9)/h;
  c.save();c.translate(left,top);
  c.beginPath();c.roundRect(0,0,frame,high,8);c.fillStyle="#081a2cdb";c.fill();
  c.strokeStyle="#e3f6ff47";c.lineWidth=1;c.stroke();c.clip();
  const gap=(frame-w*r)/2;
  c.drawImage(mini.canvas,gap,4,w*r,h*r);
  c.translate(gap+(center[0]-x)*r,4+(center[1]-y)*r);
  const rw=Math.max(10,span[0]*r),rh=Math.max(9,span[1]*r);
  c.fillStyle="#ffe7a81a";c.fillRect(-rw/2,-rh/2,rw,rh);
  c.lineWidth=2.8;c.strokeStyle="#0e283999";c.strokeRect(-rw/2,-rh/2,rw,rh);
  c.lineWidth=1.2;c.strokeStyle="#ffe3a1";c.strokeRect(-rw/2,-rh/2,rw,rh);
  c.beginPath();c.arc(0,0,2,0,2*Math.PI);c.fillStyle="white";c.fill();
  c.restore();
  return {x:left-5,y:0,w:frame+10,h:top+high+5};
}
