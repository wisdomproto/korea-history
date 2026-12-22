import type {Topic,Page} from "./board-pages";
import {drawingBlocks} from "./detail-layout";
import {words} from "./diagram-plan";

// Editorial breaks for dense sheets at the A4 landscape text width.
// Match the source heading and start the new sheet *at* the named row.
// A changed source never drops a row or splits an individual answer.
type Breaks=[RegExp,string,...[RegExp,string][]];
const cuts:Partial<Record<string,Breaks[]>>={
  "s1-07":[[/중대 왕별/,"통일과 왕권 강화",[/성덕왕/,"전성기와 중대의 끝"]]],
  "s1-12":[[/대표 석탑 총정리/,"백제와 신라",[/석가탑/,"불국사와 대리석 석탑"]]],
  "s1-13":[[/대표 불상 비교/,"삼국",[/석굴암/,"통일 신라와 고려"]]],
  "s2-10":[[/시험 핵심 키워드/,"무역·화폐와 토지",[/역분전/,"토지와 사회"]]],
  "s2-11":[[/시험 핵심 키워드/,"역사서와 교육·과거",[/^사학|^최충/,"사학과 관학 진흥"]]],
  "s3-15":[[/예술과 문화유산/,"도자기와 회화",[/^건축/,"건축·문학과 작품 구별"]]],
  "s5-03":[[/시험 핵심 키워드/,"대외 정세와 백성의 부담",[/^근대 시설|^전신/,"근대 시설과 관련 인물"],[/^기타|^근대$/,"개혁과 농민 운동"],[/^아관파천/,"인물과 주요 사건"]]],
  "s6-11":[[/화북 이동과 조선의용군/,"화북으로 이동",[/1942년 5월/,"두 부대로 분화"]]],
  "s6-14":[[/국어 연구 발전/,"개항기 국어 연구",[/1921/,"우리말 표준화와 수난"]]],
  "s6-16":[[/시험 핵심 키워드/,"종교 단체와 출판",[/^대종교/,"종교인의 활동"]]],
  "s7-10":[[/유신체제/,"성립 배경과 헌법",[/^주요 사건/,"유신 체제의 전개와 붕괴"]]],
  "s7-11":[[/서울의 봄/,"신군부와 계엄",[/^5[.·]18 기념탑/,"광주와 사회 통제"]]],
};

export function paginate(id:string,topic:Topic):Topic[]{
  const blocks=drawingBlocks(topic);
  const rule=cuts[id]?.find(([match])=>match.test(topic.title));
  if(!rule)return [{...topic,blocks}];
  const [,first,...starts]=rule;
  const breaks=[{at:0,label:first}];
  for(const [pattern,label] of starts){
    const at=topic.rows.findIndex((row,i)=>i>breaks.at(-1)!.at&&
      row.some(cell=>pattern.test(words(cell))));
    if(at<1)return [{...topic,blocks}];
    breaks.push({at,label});
  }
  return breaks.map(({at,label},i)=>{
    const end=breaks[i+1]?.at??topic.rows.length;
    const title=topic.title+" · "+label;
    const answers:string[]=[];
    const rows=topic.rows.slice(at,end).map(row=>row.map(cell=>cell.map(piece=>{
      if(piece.blank===undefined)return piece;
      return {...piece,blank:answers.push(topic.answers[piece.blank])-1};
    })));
    const parts=blocks.flatMap(({ordinal,start,page})=>{
      const from=Math.max(at,start),to=Math.min(end,start+page.rows.length);
      if(from>=to)return [];
      const part:Page={...page,title,rows:rows.slice(from-at,to-at),answers};
      return [{start:from-at,ordinal,page:part}];
    });
    return {title,columns:[],rows,answers,blocks:parts};
  });
}

// Number of neighboring topic slices on each A4 portrait leaf, measured at
// 924 × 1356 CSS pixels. Unknown or revised chapters retain each slice.
const leafGroups:Partial<Record<string,number[]>>={
  "s1-01":[3,1,2],
  "s1-02":[2,3,2,2],
  "s1-03":[4,2,3],
  "s1-04":[2,2,2],
  "s1-05":[2,2],
  "s1-06":[2,1,1,2],
  "s1-07":[2,1,2,1,2],
  "s1-08":[3,3,3,4,1],
  "s1-09":[2,3,2],
  "s1-10":[2,2,2,1],
  "s1-11":[2,1,1,2,2],
  "s1-12":[2,1,2,2],
  "s1-13":[2,2,2],
  "s2-01":[2,1,1,2],
  "s2-02":[2,2],
  "s2-03":[2,2,3,2,2],
  "s2-04":[3,3],
  "s2-05":[3,4,3,1],
  "s2-06":[4,3,2,2],
  "s2-07":[4],
  "s2-08":[4,1],
  "s2-09":[2,2,3],
  "s2-10":[4,2,3,3,2],
  "s2-11":[4,2,2,2],
  "s3-01":[2,2,2,2],
  "s3-02":[2,2,2,3],
  "s3-03":[2,3],
  "s3-04":[2,2,2],
  "s3-05":[2,2,2],
  "s3-06":[2,1,2,1],
  "s3-07":[3,2,2],
  "s3-08":[2,2,3],
  "s3-09":[2,2,3],
  "s3-10":[3,1],
  "s3-11":[3],
  "s3-12":[1],
  "s3-13":[2,2,2],
  "s3-14":[3,3,2,1],
  "s3-15":[3,2,2,2],
  "s3-16":[2,1,2],
  "s3-17":[1],
  "s3-18":[2,2,3],
  "s3-19":[2,2,2],
  "s3-20":[3,3,1],
  "s4-01":[4,3,3],
  "s4-02":[2,2,1],
  "s4-03":[4],
  "s4-04":[3,3,2],
  "s4-05":[2,3,2],
  "s5-01":[2,2,3,2],
  "s5-02":[4,2],
  "s5-03":[3,2,2,1],
  "s5-04":[3,2],
  "s5-05":[2,3],
  "s6-01":[2,2,2],
  "s6-02":[2,2],
  "s6-03":[3,2],
  "s6-04":[2,2,2],
  "s6-05":[3,3],
  "s6-06":[2,2,3],
  "s6-07":[3,2,2],
  "s6-08":[2,2,2,1,1],
  "s6-09":[3,3],
  "s6-10":[4,4,3],
  "s6-11":[3,1,1,2],
  "s6-12":[3,3],
  "s6-13":[1],
  "s6-14":[2,2,2],
  "s6-15":[2,2,2,2],
  "s6-16":[2,3],
  "s6-17":[2,2],
  "s7-01":[2,3],
  "s7-02":[2,2,2],
  "s7-03":[2,3],
  "s7-04":[2,2,3],
  "s7-05":[2,2,3],
  "s7-06":[1],
  "s7-07":[2,2,3],
  "s7-08":[2,3],
  "s7-09":[2,2],
  "s7-10":[1,1],
  "s7-11":[3,2],
  "s7-12":[2,2,2,1],
  "s7-13":[2,1,2,3],
  "s7-14":[2],
  "s7-15":[2,3],
  "s7-16":[2,3],
};

// Pack neighboring subtopics into one printed-width composition. The
// handoff is by complete topic, never by line or by individual table cell.
export function composeLeaves(id:string,topics:Topic[]):Topic[]{
  const slices=topics.flatMap(topic=>paginate(id,topic));
  const groups=leafGroups[id];
  if(!groups||groups.reduce((n,size)=>n+size,0)!==slices.length)return slices;
  let next=0;
  return groups.map(size=>{
    const group=slices.slice(next,next+size);
    next+=size;
    if(size===1)return group[0];
    const leaf:Topic={blocks:[],rows:[],answers:[],columns:[],
      title:group.map(t=>t.title.split(" › ").at(-1)).join(" · ")};
    for(const part of group){
      const offset=leaf.answers.length;
      for(const block of part.blocks){
        const rows=block.page.rows.map(row=>row.map(cell=>cell.map(piece=>
          piece.blank===undefined?piece:{...piece,blank:piece.blank+offset})));
        leaf.blocks.push({...block,start:leaf.rows.length,page:{...block.page,rows}});
        leaf.rows.push(...rows);
      }
      leaf.answers.push(...part.answers);
    }
    return leaf;
  });
}
