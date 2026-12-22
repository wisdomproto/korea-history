// Build the detailed sheets from exactly the same HTML as 전체 요약.
// A template keeps off-screen images inert until their sheet is rendered.
export type Piece={group?:boolean;text:string;key?:boolean;highlight?:boolean;image?:string;href?:string;blank?:number};
type Row=Piece[][];
export type Page={title:string;rows:Row[];columns:string[];answers:string[];parallel?:boolean};
const plain=(pieces:Piece[])=>pieces.map(p=>p.text).join("").trim();
const clean=(node:Node)=>node.textContent?.trim()??"";

function pieces(node:Node):Piece[]{
  if(node.nodeType===Node.TEXT_NODE)return [{text:(node.textContent??"").replace(/\s+/g," ")}];
  if(!(node instanceof HTMLElement)||node.matches("button,style,script"))return [];
  if(node instanceof HTMLImageElement)return [{image:node.getAttribute("src")??"",text:node.alt}];
  if(node.matches("br"))return [{text:"\n"}];
  if(node.matches("a[href]")&&/^(https?:\/\/|\/notes\/)/.test(node.getAttribute("href")!))
    return [{text:clean(node),href:node.getAttribute("href")!}];
  const children=Array.from(node.childNodes).flatMap(pieces);
  if(node.matches("li,p"))children.push({text:"\n"});
  if(node.matches(".keyword,.highlight,strong,b,.badge")&&!node.querySelector("img,br,a")){
    return [{text:clean(node),key:true,highlight:node.matches(".highlight")}];
  }
  return children;
}

// Keep the original diagram boundaries within a topic. Each block has its
// own column headings and layout, but playback and blanks span the sheet.
export type Topic=Page & {blocks: {page:Page;start:number;ordinal:number}[]};
export function topicSheets(pages:Page[]){
  const topics:Topic[]=[];
  pages.forEach((page,i)=>{
    const title=page.title.replace(/ \(\d+\/\d+\)$/,"");
    let topic=topics.at(-1);
    if(!topic||topic.title!==title){
      topic={title,columns:[],rows:[],answers:[],blocks:[]};
      topics.push(topic);
    }
    const offset=topic.answers.length;
    const rows=page.rows.map(row=>row.map(cell=>cell.map(piece=>
      piece.blank===undefined?piece:{...piece,blank:piece.blank+offset})));
    topic.blocks.push({page:{...page,title,rows},start:topic.rows.length,ordinal:i+1});
    topic.rows.push(...rows);
    topic.answers.push(...page.answers);
  });
  return topics;
}

// Keep the subject of each continued row when a table uses rowspan.
function tableRows(table:HTMLTableElement){
  const carried:{left:number;value:Piece[]}[]=[];
  return Array.from(table.rows).map(tr=>{
    const row:Row=[];
    const carry=()=>{
      while(carried[row.length]?.left>0){
        const cell=carried[row.length];
        cell.left--;
        row.push(cell.value.map(p=>({...p})));
      }
    };
    for(const cell of Array.from(tr.cells)){
      carry();
      const value=pieces(cell);
      if(cell.rowSpan>1)carried[row.length]={left:cell.rowSpan-1,value};
      row.push(value);
      for(let i=1;i<cell.colSpan;i++)row.push([]);
    }
    carry();
    return {row,header:tr.parentElement?.tagName==="THEAD"||Array.from(tr.cells).every(c=>c.tagName==="TH")};
  });
}

export function boardPages(html:string,title:string,terms:string[]=[]){
  const root=document.createElement("template");
  root.innerHTML=html;
  const pages:Page[]=[];
  const termsByLength=Array.from(new Set([
    ...terms,...Array.from(root.content.querySelectorAll(".keyword,.highlight")).map(clean)
  ])).filter(word=>word.length>=2&&word.length<=18).sort((a,b)=>b.length-a.length);
  const labels=new Set(["연결해서 기억하기","핵심 흐름","시험 핵심 키워드"]);
  let heading=title,columns:string[]=[],batch:Row[]=[],weight=0;
  function finish(parallel=false){
    if(!batch.length)return;
    const answers:string[]=[];
    for(const row of batch){
      const all=row.flat();
      const candidates=all.filter(p=>p.key&&!labels.has(p.text)&&p.text.length>0&&p.text.length<=24);
      if(!candidates.length){
        const subject=row.length>1?row[0].find(p=>p.text.trim()):undefined;
        if(subject&&!subject.image&&!subject.href&&subject.text.trim().length<=20)candidates.push(subject);
      }
      if(!candidates.length){
        // On prose pages, blank an actual term from the same note only.
        for(const cell of row){
          const i=cell.findIndex(p=>!p.href&&!p.image&&!labels.has(p.text)&&termsByLength.some(t=>p.text.includes(t)));
          if(i<0)continue;
          const p=cell[i];
          const term=termsByLength.find(t=>p.text.includes(t))!;
          const start=p.text.indexOf(term);
          const token={text:term,key:true};
          cell.splice(i,1,{...p,text:p.text.slice(0,start)},token,{...p,text:p.text.slice(start+term.length)});
          candidates.push(token);
          break;
        }
      }
      for(const token of candidates){
        token.blank=answers.length;
        answers.push(token.text);
      }
    }
    pages.push({title:heading,rows:batch,columns,answers,parallel});
    batch=[];weight=0;
  }
  function add(row:Row){
    if(!row.some(cell=>plain(cell)||cell.some(p=>p.image)))return;
    const image=row.flat().some(p=>p.image);
    const cost=image?6:Math.max(1,...row.map(cell=>Math.ceil(plain(cell).length/(row.length===1?57:Math.max(12,53/row.length)))+cell.filter(p=>p.text==="\n").length*.4));
    if(batch.length&&(weight+cost>10||batch.length>=8||image))finish();
    batch.push(row);
    weight+=cost;
    if(image)finish();
  }
  function visit(container:ParentNode){
    let inline:Piece[]=[];
    const flush=()=>{if(inline.length)add([inline]);inline=[]};
    for(const child of Array.from(container.childNodes)){
      if(!(child instanceof HTMLElement)||!child.matches("details,summary,h2,h3,h4,table,div,p,ul,li")){
        inline.push(...pieces(child));
        continue;
      }
      flush();
      if(child.matches("summary,h2,h3,h4")){
        finish();heading=clean(child)||title;
      }else if(child instanceof HTMLTableElement){
        const parentTitle=heading;
        const rows=tableRows(child);
        // Keep a short introduction and two comparable subjects on one sheet.
        // Count the longer column once, since the two columns sit side by side.
        if(!child.caption&&batch.length===1&&batch[0].length===1&&weight<=2&&
          rows.length===3&&rows[0].header&&rows[0].row.length===3&&
          rows.slice(1).every(({row,header})=>!header&&row.length===3&&
            row.every(cell=>plain(cell)&&!cell.some(p=>p.image))&&
            plain(row[0]).length<=15&&plain(row[1]).length<=24&&plain(row[2]).length<=180)){
          columns=rows[0].row.map(plain);
          batch.push(rows[1].row,rows[2].row);
          finish(true);
          columns=[];
          continue;
        }
        finish();
        if(child.caption)heading=clean(child.caption);
        for(const {row,header} of rows){
          if(header){finish();columns=row.map(plain)}
          else add(row);
        }
        finish();columns=[];heading=parentTitle;
      }else if(child.matches("details")){
        finish();
        const parentTitle=heading;
        const first=pages.length;
        const summary=child.querySelector(":scope > summary");
        visit(child);
        finish();
        if(summary&&pages[first]&&pages[first].title!==clean(summary)){
          for(const page of pages.slice(first))page.title=clean(summary)+" › "+page.title;
        }
        if(child.previousElementSibling?.matches("h2,h3,h4")&&pages[first])pages[first].title=parentTitle+" › "+pages[first].title;
        heading=parentTitle;
      }else if(child.matches("li,p")&&!child.querySelector("ul,table,details")){
        const cell=Array.from(child.childNodes).flatMap(pieces);
        if(cell.length&&child.matches("p")&&child.nextElementSibling?.matches("ul")&&plain(cell).length<=18)cell[0].group=true;
        add([cell]);
      }else visit(child);
    }
    flush();
  }
  visit(root.content);
  finish();
  const counts=new Map<string,number>();
  for(const page of pages)counts.set(page.title,(counts.get(page.title)??0)+1);
  const seen=new Map<string,number>();
  for(const page of pages){
    const total=counts.get(page.title)!;
    if(total>1){
      const pos=(seen.get(page.title)??0)+1;
      seen.set(page.title,pos);
      page.title+=" ("+pos+"/"+total+")";
    }
  }
  return pages;
}
