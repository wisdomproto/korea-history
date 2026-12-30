import {mapProject} from "@/lib/history-map";
import type {XY} from "./goryeo-geometry";

// Schematic envelopes of Japanese advances and areas of military control.
// The vertices follow the same clockwise order in each period so the front
// can expand and recede. They are approximate historical teaching boundaries.
const territory = (outline: XY[]) => outline.map(([lon,lat]) => mapProject({lon,lat}));
const landing = territory([
  [129.7,34.8],[129.25,34.8],[128.95,34.85],[128.83,35.02],
  [128.84,35.18],[128.91,35.31],[129.02,35.38],[129.13,35.4],
  [129.23,35.36],[129.3,35.29],[129.38,35.22],[129.45,35.13],
  [129.52,35.05],[129.6,34.95],
]);
const inland = territory([
  [130.1,34.6],[129.0,34.45],[128.12,34.6],[128.02,35.25],
  [127.82,35.9],[127.76,36.36],[127.62,36.7],[127.65,37.13],
  [128.03,37.2],[128.45,36.93],[128.8,36.8],[129.31,36.54],
  [129.75,36.15],[130.15,35.4],
]);
const peak = territory([
  [130.1,34.5],[129.1,34.35],[127.92,34.55],[127.84,35.32],
  [127.69,35.93],[127.23,36.68],[126.29,37.47],[125.42,38.55],
  [125.32,39.3],[125.96,39.48],[126.95,39.4],[127.64,40.28],
  [129.28,40.15],[130.3,37.35],
]);
const capital = territory([
  [130.1,34.5],[129.1,34.35],[127.92,34.55],[127.84,35.32],
  [127.69,35.93],[127.23,36.68],[126.32,37.32],[126.48,37.73],
  [126.9,37.94],[127.45,37.78],[128.0,37.56],[128.6,37.33],
  [129.7,37.05],[130.3,35.7],
]);
const coastal = territory([
  [130.15,34.4],[129.3,34.15],[127.45,34.25],[127.35,34.67],
  [127.56,34.98],[127.95,35.02],[128.38,35.23],[128.75,35.36],
  [129.04,35.58],[129.35,35.73],[129.58,35.75],[129.78,35.55],
  [130.04,35.3],[130.25,34.8],
]);
const reinvasion = territory([
  [130.1,34.45],[129.0,34.25],[127.08,34.25],[126.55,34.75],
  [126.73,35.36],[126.88,35.97],[126.79,36.42],[126.98,36.85],
  [127.29,36.95],[127.91,36.6],[128.49,36.51],[129.18,36.21],
  [129.8,35.98],[130.22,35.17],
]);
export const reached = [landing, inland, peak, peak, peak, peak, peak, capital, capital, coastal, reinvasion, coastal, coastal];
export function territoryAt(from: XY[], to: XY[], t: number): XY[] {
  return from.map(([x,y],i) => [x+(to[i][0]-x)*t, y+(to[i][1]-y)*t]);
}

// Only the land envelopes contribute to the previous reach. Keep the moving
// outline separate so a new advance is never visible ahead of the troops.
export function previousReach(index:number){
  return [...new Set(reached.slice(0,index))];
}
export function boundary(area:XY[]){
  return "M"+area.map(point=>point.join(",")).join("L")+"Z";
}
export const pastOutlines=reached.map((_,index)=>previousReach(index).map(boundary).join(""));
