import type {Page, Piece} from "./board-pages";

export const words=(cell:Piece[])=>cell.map(p=>p.text).join("").trim();
type Branch=[name:string,...rows:number[]];
type Crown={arms:Branch[]};

// Rows stay in their original playback order. Only group a reign when all
// of its policies are present on this sheet.
const reigns:Record<string,Crown>={
  "태조 이성계":{arms:[
    ["도읍과 토지",1,3],["재상 중심의 구상",2],["왕위 계승 갈등",4]]},
  "태종 이방원":{arms:[
    ["권력 집중",1,2,6],["백성과 국가",3,4],["언론과 출판",5,7]]},
  "세종":{arms:[
    ["국정과 인재",1,2],["문자와 기록",3,7],["기술·민생·국방",4,5,6]]},
  "세조":{arms:[
    ["정치 운영",1,2],["토지와 군역",3,5],["법전과 불교",4,6]]},
  "성종":{arms:[
    ["법과 재정",1,5],["교육과 편찬",2,4],["왕과 신하의 균형",3,6]]},
};

export function planFor(page:Page){
  const {rows,title,columns}=page;
  const [first="",second=""]=columns;
  const fields=Math.max(columns.length,...rows.map(r=>r.length));
  if(rows.some(r=>r.flat().some(p=>p.image)))return {kind:"image"} as const;
  const reign=reigns[title.split(" (재위")[0]];
  if(reign&&fields===1&&reign.arms.flatMap(([, ...ids])=>ids).length+1===rows.length)
    return {kind:"crown",reign} as const;
  if(first==="시기"&&second==="분화")return {kind:"split"} as const;
  if(second==="당파"&&first==="단계")return {kind:"family"} as const;
  if(title.startsWith("붕당 정치의 성립")&&words(rows[1]?.[0]??[])==="서인"&&rows.length===4)
    return {kind:"parties"} as const;
  if(fields===1)return {kind:"story"} as const;
  if(fields>=3&&/^(구분|항목|분야|기준|비교|비교 항목|특징)$/.test(first)&&!/(키워드|내용|인물|설명|사건|특징|시기)/.test(second))
    return {kind:"compare"} as const;
  const date=columns.findIndex(c=>/^(시기|시대|재위|연도|연대|일시|연월|년대|왕대|재위 기간)/.test(c));
  if(date!==-1&&rows.length>1&&!/석탑명|불상명|소재지/.test(columns.join("")))
    return {kind:"time",date} as const;
  if(fields===2)return {kind:"pairs"} as const;
  return {kind:"fan",effect:columns.findIndex(c=>/목적|결과|의의|영향|효과/.test(c))} as const;
}

// Split only unmarked prose. A keyword, hyperlink or quiz answer is atomic.
export function divide(cell:Piece[],pattern:RegExp){
  const chunks:Piece[][]=[[]];
  for(const p of cell){
    if(p.key||p.blank!==undefined||p.image||p.href){chunks.at(-1)!.push(p);continue}
    p.text.split(pattern).forEach((text,i)=>{
      if(i)chunks.push([]);
      if(text)chunks.at(-1)!.push({text});
    });
  }
  return chunks.filter(c=>words(c)||c.some(p=>p.image));
}

export function lead(cell:Piece[]){
  const parts:Piece[]=[];
  for(const [i,p] of cell.entries()){
    if(p.blank===undefined&&!p.key&&!p.href&&!p.image){
      const pos=p.text.search(/[:：]/);
      if(pos>=0){
        parts.push({text:p.text.slice(0,pos)});
        if(words(parts).length>0&&words(parts).length<=24)
          return [parts,[{text:p.text.slice(pos+1)},...cell.slice(i+1)]];
        break;
      }
    }
    parts.push(p);
  }
  return [[],cell];
}
