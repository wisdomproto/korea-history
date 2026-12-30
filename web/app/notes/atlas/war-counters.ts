// A continuous playback calendar. These anchor dates follow the map's phases.
const dates=[
  "1950-06-25","1950-06-26","1950-06-27","1950-06-28",
  "1950-07-31","1950-08-25","1950-09-15",
  "1950-09-16","1950-09-27","1950-09-28",
  "1950-10-05","1950-10-24","1950-10-26",
  "1950-11-27","1950-12-15","1950-12-24",
  "1951-01-03","1951-01-05","1951-01-25",
  "1951-03-13","1951-04-01","1951-07-10",
  "1951-10-25","1953-07-27","1953-07-27",
].map(day=>Date.parse(day));
function playbackTime(index:number,t:number){
  const phase=t<.32?0:t<.68?1:2;
  const k=index*3+phase;
  const stops=[0,.32,.68,1];
  const part=(t-stops[phase])/(stops[phase+1]-stops[phase]);
  return dates[k]+(dates[k+1]-dates[k])*part;
}

const day=86400000;
export function campaignDate(index:number,t:number){
  return new Date(Math.round(playbackTime(index,t)/day)*day);
}

// Month/period estimates use a representative playback day. Null skips that side.
export const benchmarks=[
  ["1950-06-25",96140,196680,"개전 전날 남북 지상군",0],
  ["1950-07-02",54000,null,"개전 첫 주 국군이 확인한 병력",1],
  ["1950-09-01",180000,98000,"유엔군 지원 대상 병력 · 북한군 방어선 공격 병력",1],
  ["1950-09-15",221469,70000,"유엔군 지원 대상 병력 · 낙동강 전선 북한군 추정",1],
  ["1950-09-30",229772+119559,60000,"유엔 지상 전투·지원부대 · 북한군 탈출 및 훈련 병력 각 약 3만",2],
  ["1950-10-19",null,60000,"중국군 진입 전까지 9월 말 추정치 유지",2],
  ["1950-11-23",423313,97000+300000,"유엔 지상군 · 당시 북한군 추정 9.7만에 11월 하순 중국군 약 30만 합산",3],
  ["1951-04-22",535000,828000,"4월 공세기 전체 지상군",4],
  ["1951-05-23",552000,678000,"5월 반격기 전체 지상군",4],
  ["1951-06-30",554577,null,"유엔 지상군",5],
  ["1951-07-10",null,502000,"7월 북·중 지상군 추정",6],
  ["1952-06-30",678051,null,"유엔 지상군",5],
  ["1952-07-15",null,947000,"7월 북·중 지상군 추정",6],
  ["1953-03-15",null,1130000,"3월 북·중 지상군 추정 · 정전까지 유지",6],
  ["1953-07-27",932539,null,"정전 나흘 뒤 7월 31일 유엔 지상군 기준",5],
] as const;
const series=([1,2] as const).map(side=>benchmarks.flatMap(row=>{
  const value=row[side];
  return value===null?[]:[{time:Date.parse(row[0]),value}];
}));
function interpolate(points:typeof series[number],time:number,smooth=true){
  const next=points.findIndex(p=>p.time>time);
  if(next<0)return points[points.length-1].value;
  if(next===0)return points[0].value;
  const a=points[next-1],b=points[next];
  // Hold the source value throughout the displayed benchmark day.
  const u=Math.max(0,Math.min(1,(time-a.time-day/2)/(b.time-a.time-day)));
  return Math.round(a.value+(b.value-a.value)*(smooth?u*u*(3-2*u):u));
}
export function strengthsAt(time:number){
  return series.map(points=>interpolate(points,time));
}

// Never add a contingent's losses to an alliance total that already includes it.
const un1951=47138+183273;
const us1951=17754+73392;
const northFinal=522000, chinaFinal=135600+208400;
export const finalLosses=[179221+554202,northFinal+chinaFinal] as const;
const end="1953-07-27",yearbook="1951-12-31";
function lossSeries(rows:[string,number][]){
  return rows.map(([date,value])=>({time:Date.parse(date),value}));
}
const us=lossSeries([
  ["1950-07-04",0],["1950-07-31",1884+2695],["1950-09-15",4280+12377],
  [yearbook,us1951],
]);
const otherAllies=lossSeries([["1950-06-25",0],[yearbook,un1951-us1951]]);
const allies=lossSeries([[yearbook,un1951],[end,finalLosses[0]]]);
const north=lossSeries([["1950-06-25",0],["1950-10-31",200000],[end,northFinal]]);
// Campaign reports are increments, not running totals.
const chineseCampaigns:[string,number][]=[
  ["1950-11-05",10700],["1950-12-24",30700],["1951-01-08",8500],
  ["1951-04-21",53000],["1951-06-10",85000],
];
const campaignEnds=chineseCampaigns.map(([date],i)=>({
  time:Date.parse(date),
  value:chineseCampaigns.slice(0,i+1).reduce((sum,[,n])=>sum+n,0),
}));
// Hold the previous count until the next offensive starts.
const china=[
  ...lossSeries([["1950-10-24",0]]),
  campaignEnds[0],{time:Date.parse("1950-11-24"),value:campaignEnds[0].value},
  campaignEnds[1],{time:Date.parse("1950-12-30"),value:campaignEnds[1].value},
  campaignEnds[2],{time:Date.parse("1951-01-24"),value:campaignEnds[2].value},
  campaignEnds[3],campaignEnds[4],{time:Date.parse(end),value:chinaFinal},
];

// Linear time within each gap avoids suppressing casualties near widely spaced reports.
const lossAt=(points:typeof us,time:number)=>interpolate(points,time,false);
export function lossesAt(time:number){
  return [
    time<allies[0].time?lossAt(us,time)+lossAt(otherAllies,time):lossAt(allies,time),
    lossAt(north,time)+lossAt(china,time),
  ];
}
export const lossRecords=[
  ...us.slice(1,3).map((p,i)=>({...p,label:i?"미군":"미 육군",source:i+1})),
  {...north[1],label:"북한군 추정",source:3},
  ...campaignEnds.map((p,i)=>({...p,label:"중국군 "+(i+1)+"차까지",source:4})),
  {...allies[0],label:"국군·유엔군",source:5},
  {...allies[1],label:"국군·유엔군",source:0},
  {time:Date.parse(end),value:finalLosses[1],label:"북·중 추정",source:0},
];

export function warCounters(index:number,progress:number){
  const time=playbackTime(index,progress);
  const values=strengthsAt(time);
  const losses=lossesAt(time);
  return values.map((strength,i)=>({
    strength,loss:losses[i],
    direction:time>=dates[dates.length-1]?0:Math.sign(interpolate(series[i],time+day/2)-strength),
    fraction:strength/(values[0]+values[1]),
    name:i===0?(time<Date.parse("1950-07-02")?"국군":"국군·유엔군"):(time<Date.parse("1950-10-19")?"북한군":"북한군·중국군"),
  }));
}
