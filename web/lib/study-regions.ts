import terrain from "./region-terrain.json";
import { mapProject } from "./history-map";

type Point = [number, number];
export type Boundary = {name:string; d:string; label:Point; color:string};
export type Snapshot = {year:number; features:Boundary[]; caption?:string};

// Study diagrams, not surveyed borders. Shared polylines run west to east
// or north to south. Offshore endpoints are trimmed by the atlas land mask.
const project = ([lon,lat]:Point) => mapProject({lon,lat});
type Region = Omit<Boundary,"d"> & {ring:Point[]};
function area(name:string,color:string,label:Point, ...lines:Point[][]):Region {
  const points = lines.flat().map(project);
  const ring = points.filter((p,i)=>String(p)!==String(points[(i+1)%points.length]));
  return {name,color,label:project(label),ring};
}

// One projected path per edge, shared by both adjacent polygons.
type Diagram = {year:number; caption:string; regions:Region[]};
function draw(year:number,caption:string,regions:Region[]):Diagram {
  return {year,caption,regions};
}
const back = (line:Point[]) => [...line].reverse();
const north:Point[] = [[123.8,39.65],[124.370209,40.098253],[127.646658,41.433173],[128.090587,41.917507],[128.19337,41.962226],[130.700206,42.295111],[131,41.9]];
const south:Point[] = [[129.9,35.3],[129,34.7],[127.8,34],[125,34]];
const east:Point[] = [[129.9,39.2],[130,37.7],[129.9,35.3]];
const united = () => area("통일 신라","#e3ac43",[128.15,36.35],
  [[124.8,38.8],[125.8,39.03],[126.6,38.89],[127.46,39.19],[128.1,39.15]],east,south);

// The early-state lesson uses representative settlement areas around the
// Songhua River, Yalu River and east coast, as described in Korean history
// textbooks (국사편찬위원회 우리역사넷, 여러 나라의 성장).
// https://contents.history.go.kr/eh_kk/teach/notebook/data/05_d01_1.htm
// https://contents.history.go.kr/data/pdf/eh/eh_r0045_0010.pdf#page=2
// The outlines are teaching approximations, especially for Okjeo and Dongye.
export function earlyStateEra(year:number) {
  return year >= -37 && year < 100;
}

function earlyStates(year:number):Diagram {
  const coastDivide:Point[] = [[127.05,39.57],[127.49,39.55],[128.5,39.55]];
  const upperEast:Point[] = [[128.4,41.32],[128.9,41.86],[129.55,42.25],[130.35,42.52],[131.35,42.4]];
  // The three Han groupings share illustrative boundaries along the western
  // and southeastern settlement regions. These are not surveyed borders.
  const mahanEast:Point[] = [[127.83,37.35],[127.7,36.8],[127.72,36.38],[127.84,35.93],[127.68,35.62],[127.74,34.8],[127.65,33.9]];
  const jinByeon:Point[] = [mahanEast[3],[128.18,35.98],[128.42,35.78],[128.55,35.54],[128.83,35.45],[129.2,35.13],[129.9,35.3]];
  const features = [
    area("부여","#83a9dc",[126.65,44.23],
      [[124.85,43.04],[124.4,44.08],[125.25,45.05],[126.55,45.4],[128.15,45.0],[129.12,44.28],[128.8,43.35],[127.4,42.65],[126.03,42.75]]),
    area("고구려","#de7661",[126.43,41.38],
      [[124.8,41.4],[126,42.35],[127.45,42.38],[128.4,41.32],[127.53,40.33],[125.65,40.48]]),
    area("옥저","#71b7a7",[129.0,41.25],
      [coastDivide[0],[127.32,40.13],[127.72,40.71]],upperEast,[[130.95,41.25],[129.32,40.15]],back(coastDivide)),
    area("동예","#b697da",[128.4,38.65],
      coastDivide,[[130.04,38.0],[129.85,37.0],[128.3,37.25],[127.88,38.05],[127.49,38.9]]),
    area("마한","#e3ac43",[126.75,35.85],
      [[125.35,37.45],[126.35,37.55],[127.18,37.51]],mahanEast,[[125.25,33.9]]),
    area("진한","#d998b1",[129.0,36.22],
      [[128.3,37.02],[129.75,37.06]],back(jinByeon),back(mahanEast.slice(0,4))),
    area("변한","#91bd67",[128.45,35.19],
      jinByeon,[[129.2,34.15],[127.65,33.9]],back(mahanEast.slice(3))),
  ];
  return draw(year,"여러 나라의 성장 · 대략적인 분포 지역",features);
}

function kingdoms(year:number):Diagram {
  const early = year < 313;
  const lost = year >= 475 && year < 551;
  const jinheung = year >= 551;
  const caption = early ? "삼국 초기 중심지" : year < 391 ? "4세기 삼국" : year < 475 ? "고구려의 팽창" :
    lost ? "고구려 한강 유역 장악" : year < 553 ? "나제 동맹의 한강 수복" :
    year < 562 ? "신라 한강 유역 장악" : year < 660 ? "가야 병합 이후" : "백제 멸망 이후";
  const frontier:Point[] = lost
    ? [[125.4,36.96],[126.78,36.92],[127.18,36.78],[127.68,36.72],[128.2,36.94],[128.7,37.14],[129.9,37.3]]
    : jinheung
    ? [[124.7,38],[126.35,38.07],[126.8,38.31],[127.3,38.22],[127.8,38.54],[128.5,38.6]]
    : [[125,38.18],[126.35,38.38],[127.3,38.15],[127.91,37.72],[128.57,37.78],[129.8,38]];
  const outer:Point[] = year < 391
    ? [[123.75,40],[124.4,41.38],[125.8,42.39],[127.5,42.65],[129.9,42],[130.6,41.6]]
    : [[121.25,38.82],[122.5,40.42],[123.55,41.9],[125.4,43.32],[127.3,44.09],[129.75,43.91],[131.8,42.52],[131,41.8]];
  const features:Region[] = [];
  if(year >= -37 && year<668) features.push(early
    ? area("고구려","#de7661",[126.43,41.38],[[124.8,41.4],[126,42.35],[127.45,42.38],[128.4,41.32],[127.53,40.33],[125.65,40.48]])
    : area("고구려","#de7661",[126.74,40.15],outer,[[128.1,39.4]],back(frontier)));
  const divide:Point[] = year >= 553 ? [[125,36.98],[126.8,36.91],[127.38,36.68],[127.7,36.25]]
    : [frontier[3],[127.84,37.28],[127.7,36.25]];
  if(lost) divide.splice(1,1);
  const west:Point[] = [[127.59,35.86],[127.68,35.3],[127.53,34.4],[127.5,34]];
  const gaya:Point[] = [[128.24,35.92],[128.46,35.5],[year<532?129:128.5,35.12],[year<532?129:128.42,34.62]];
  if(year>=-18 && year<660) features.push(early
    ? area("백제","#50b49e",[127,37.39],[[125.85,37.94],[127.4,37.97],[127.7,37.35],[127.31,36.88],[125.8,36.8]])
    : area("백제","#50b49e",[126.96,35.81],year<553?frontier.slice(0,3):[],divide,west,[[125,34]]));
  if(year>=42 && year<562) features.push(area("가야","#b697da",[128.06,35.48],[divide[divide.length-1]],gaya,back(west)));
  features.push(early
    ? area("신라","#e3ac43",[129.04,35.95],[[128.38,36.29],[129.8,36.62],[129.8,35.2],[129.03,35.15],[128.53,35.57]])
    : area("신라","#e3ac43",[128.82,36.54],year>=553?frontier:frontier.slice(3),east.slice(lost?2:1),[[129.25,34.7]],
      back(year<562?gaya:west),back(divide)));
  return draw(year,year>=668?"나당 전쟁기 신라 중심 영역":caption,features);
}

function balhae(year:number):Diagram {
  const features = year<900 ? [united()] : laterKingdoms(year);
  let caption = year<698 ? "삼국 통일 이후" : "발해 건국 초기";
  if(year>=698) {
    const initial = year<719;
    const late = year>=818;
    if(!initial) caption = late ? "선왕 이후 발해 최대 영역" : "무왕·문왕 시기 발해";
    const extent:Point[] = initial
      ? [[127,43.18],[128.08,44.1],[129.38,43.84],[130.3,42.56],[128.64,41.65],[127.23,42.07]]
      : late
      ? [[122.42,39.55],[123.45,41.43],[124.91,42.15],[125.8,44.23],[128.6,46.12],[130.8,46.91],[134.53,47.15],[137.2,45.27],[135,42.19],[130.9,41.75],[128.2,39.48],[127.14,39.61],[126.85,40.04],[126.44,40.45],[126.05,40.51],[125.46,40.26],[124.58,40.06]]
      : [[124.2,40.98],[125.73,42.45],[126.51,43.84],[128.4,45.11],[130.45,45.06],[132.98,43.36],[130.9,41.9],[128.13,39.8],[127.28,40.13],[126.38,40.89]];
    features.push(area("발해","#db7962",[128.62,initial?43:42.76],extent));
  }
  return draw(year,year>=900?"발해 · 후삼국":caption,features);
}

function laterKingdoms(year:number) {
  const features = [
    area("후백제","#50b49e",[127,35.83],[[125,36.8],[127,36.78],[127.7,36.41],[128,35.85],[127.75,34.35],[125,34]]),
    area("신라","#e3ac43",[128.85,35.92],[[127.7,36.41],[128.5,36.89],[129.94,37.04],[129.9,35.3],[128,34.42],[127.75,34.35],[128,35.85]])
  ];
  if(year>=901) features.push(area(year>=918?"고려":year>=911?"태봉":year>=904?"마진":"후고구려","#92a9de",[127.44,37.6],
    [[124.65,38.88],[126.23,39.14],[127.84,39.02],[129.94,37.04],[128.5,36.89],[127.7,36.41],[127,36.78],[125,36.8]]));
  if(year===935) features.splice(1,1);
  return features;
}

function provinces(year:number):Diagram {
  const g = year < 1392;
  const caption = g ? "고려 5도·양계와 경기" : "조선 8도";
  const ridge:Point[] = g ? [[126.76,39.94],[126.72,39.55],[126.58,39.04],[126.88,38.57]]
    : [[127.646658,41.433173],[127.36,40.87],[126.96,40.31],[127.22,39.66],[127.05,39.22],[127.12,38.77]];
  const nw:Point[] = g ? [[123.85,39.72],[124.56,40.24],[125.45,40.16],[126.76,39.94]] : north.slice(0,2);
  const ne:Point[] = g ? [[126.76,39.94],[127.6,39.74],[128.45,39.39]] : north.slice(3);
  const a:Point[] = [[124.25,38.71],[125.18,38.69],[125.85,38.84],[126.33,38.66],ridge[ridge.length-1]];
  const b:Point[] = [a[4],[127.4,38.62],[127.87,38.87],[128.8,38.93]];
  const c:Point[] = g ? [[125,37.58],[126.15,37.73],[126.22,38.08],[126.75,38.25],[127.09,38.14]]
    : [[125,37.6],[126.26,37.87],[126.64,38.14],[127.09,38.22]];
  const d:Point[] = g ? [[127.09,38.14],[127.04,37.73],[126.76,37.59],[126,37.56]]
    : [[127.09,38.22],[127.42,38.1],[127.52,37.73],[127.8,37.51],[127.64,37.16]];
  const e:Point[] = [[125.5,36.96],[126.88,36.94],[127.19,37.02],[127.64,37.16]];
  const f:Point[] = [[127.64,37.16],[128.14,37.22],[128.46,37.07],[128.87,37.21],[129.77,37.12]];
  const h:Point[] = [[128.46,37.07],[128.48,36.95],[128.34,36.82],[128.05,36.76],[127.87,36.54],[127.96,36.32],[128,36.09],[127.9,36.01]];
  const i:Point[] = [[125,36.13],[126.68,36.01],[126.88,36.11],[127,36.07],[127.31,36.12],[127.52,35.99],[127.9,36.01]];
  const j:Point[] = [[127.9,36.01],[127.75,35.87],[127.68,35.75],[127.61,35.52],[127.62,35.32],[127.59,35.2],[127.72,35.07],[127.76,34.93],[127.8,34]];
  const features = [
    area(g?"북계":"평안도","#52bca6",[g?126.02:126.23,g?39.45:39.9],nw,ridge,back(a)),
    area(g?"서해도":"황해도","#e9af42",[125.86,38.32],a,back(c)),
    area("경기"+(g?"":"도"),"#eb806b",g?[126.63,37.85]:[127.14,37.45],c.slice(1),d,g?[]:back(e)),
    area(g?"양광도":"충청도","#84b4ec",[127.21,36.63],g?back(d):e,g?[[127.52,37.78],f[0]]:[],f.slice(1,2),h,back(i)),
    area("전라도","#7db875",[127.04,35.39],i,j,[[127.7,32.9],[125,32.9]]),
    area("경상도","#c597d7",[128.68,35.98],f.slice(2),south.slice(0,2),back(j),back(h))
  ];
  const mountain:Point[] = [a[4],c[c.length-1],...(g?[f[0]]:d.slice(1))];
  if(g) {
    const split:Point[] = [[127.09,38.14],[128.22,37.92],[129.76,37.88]];
    features.push(area("동계","#d99965",[127.44,39.18],ne,back(split),[a[4]],back(ridge)),
      area("교주도","#75c9da",[128.16,37.61],split,back(f),[[127.52,37.78]]));
  } else {
    features.push(area("함경도","#d99965",[128.62,40.68],back(ridge),ne,back(b)),
      area("강원도","#75c9da",[128.39,37.83],b,back(f),back(mountain)));
  }
  return draw(year,!g && year<1450 ? "조선 8도 · 세종 이후 참고도" : (g?year<1100:year>=1895)?caption+" 참고도":caption,features);
}

export function studyNetwork(year:number): Diagram | undefined {
  if(earlyStateEra(year)) return earlyStates(year);
  if(year>=-57 && year<676) return kingdoms(year);
  if(year>=676 && year<926) return balhae(year);
  if(year>=926 && year<936) return draw(year,"후삼국",laterKingdoms(year));
  if(year>=936 && year<1897) return provinces(year);
}

const paths:Record<string,string[]> = terrain.edges;
export const watercourses = terrain.rivers;
export const mountainRanges = terrain.mountains;
export const mapRivers = Object.values(watercourses).join("");
export function studyRegions(year:number):Snapshot | undefined {
  const network = studyNetwork(year);
  if (!network) return;
  const features = network.regions.map(({ring,...region})=>{
    const outline=ring.flatMap((p,i)=>{
      const q=ring[(i+1)%ring.length];
      const direct=paths[p+" "+q];
      const middle=direct ?? paths[q+" "+p]?.slice().reverse() ?? [];
      return [String(p),...middle];
    });
    return {...region,d:"M"+outline.join("L")+"Z"};
  });
  return {year,caption:network.caption,features};
}
