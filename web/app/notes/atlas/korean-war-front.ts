import {mapProject,MAP_WIDTH} from "@/lib/history-map";
import {ease,mix,type XY} from "./goryeo-geometry";
import {places} from "./korean-war-stages";

export const project=([lon,lat]:number[])=>mapProject({lon,lat});
// Ordered west to east. These are schematic front positions, not control of every pocket.
const parallel=[[123,38],[125.9,38],[126.5,38],[126.9,38],[127.25,38],[127.55,38],[127.9,38],[128.3,38],[128.7,38],[132,38]];
const seoul=[[123,37.65],[126.2,37.55],[126.6,37.5],[126.98,37.42],[127.25,37.55],[127.6,37.72],[128,37.81],[128.45,37.7],[129,37.55],[132,37.5]];
const perimeter=[[127.8,33.8],[128.15,35.12],[128.46,35.35],[128.36,35.7],[128.42,36],[128.32,36.4],[128.68,36.44],[129,36.28],[129.45,36.15],[132,36.12]];
const recapture=[[123,37.93],[126,37.87],[126.55,37.79],[127,37.73],[127.3,37.76],[127.62,37.86],[127.95,37.78],[128.2,37.89],[128.7,37.95],[132,37.9]];
const north=[[123,39.8],[124.7,39.85],[125.4,40.12],[125.8,40.84],[126.14,40.23],[126.9,39.9],[127.3,40.53],[128.2,40.66],[129.35,41.34],[132,41.7]];
const january=[[123,36.87],[126.5,36.9],[126.85,37.04],[127.13,37.13],[127.57,37.29],[127.92,37.23],[128.4,37.25],[128.74,37.42],[129.15,37.41],[132,37.43]];
const stalemate=[[123,37.8],[126,37.9],[126.58,37.92],[126.93,38.05],[127.27,38.22],[127.55,38.12],[127.95,38.22],[128.25,38.16],[128.5,38.52],[132,38.55]];
const mdl=[[123,37.7],[126.13,37.76],[126.62,37.91],[126.91,38.02],[127.18,38.3],[127.53,38.32],[127.8,38.28],[128.14,38.31],[128.38,38.61],[132,38.61]];
export const fronts=[parallel,seoul,perimeter,recapture,north,parallel,january,stalemate,mdl].map(row=>row.map(project));

export const parallelY=fronts[0][0][1];

// Close all fronts on the northern side with the same winding. Clip to the
// mainland and to the south of the 38th parallel when showing earlier advances.
export function northOf(line:XY[]):XY[]{
  return [...line,[MAP_WIDTH,line[line.length-1][1]],[MAP_WIDTH,0],[0,0],[0,line[0][1]]];
}

// Each entry is reached at the END of that scene. The overview caches their
// unions in order, so seeking uses only fronts already reached at that date.
export const advances=fronts.slice(1).map(northOf);

export function warFront(index:number,t:number,division:XY[]){
  const progress=ease(index===2?(t-.22)/.78:index===1?t*1.32:t);
  const boundary=index===7&&t>.68;
  const line=boundary?division:fronts[index].map((p,i)=>mix(p,fronts[index+1][i],progress));
  const landing=index===2?ease((t-.21)*1.6):0;
  const beachhead=landing>0?{center:project(places.인천),rx:53*landing,ry:24*landing}:undefined;
  return {progress,boundary,line,beachhead};
}
