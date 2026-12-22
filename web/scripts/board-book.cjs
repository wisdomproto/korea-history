// Run from web with the local site running and playwright-core available.
// node scripts/board-book.cjs <output folder> [1..7]
const {chromium}=require(process.env.PLAYWRIGHT_PATH||"playwright-core");
const fs=require("node:fs"),path=require("node:path");
const out=process.argv[2];
if(!out) throw Error("Specify a proof folder");
fs.mkdirSync(out,{recursive:true});
const ids=[...new Set([...fs.readFileSync("lib/board-plans.ts","utf8").match(/s\d-\d\d/g),"s3-07"])].sort();
const era=["","선사·고조선·삼국·남북국","고려","조선 전기","조선 후기","근대","일제 강점기","현대"];
const css=`
@page{size:996px 1408.63px;margin:0}
html,body{background:white!important;margin:0!important;padding:0!important;height:auto!important;overflow:visible!important;print-color-adjust:exact}
body>*:not(#proof){display:none!important}
#proof{width:996px;color:#19393a;line-height:1.45;font-family:var(--gc-font-sans)}
.leaf{position:relative;overflow:hidden;width:995px;height:1407px;padding:0;box-sizing:border-box;break-after:page}
.leaf:last-child{break-after:auto}
.surface{display:inline-block;vertical-align:top;break-inside:avoid;position:absolute;top:44px;left:48px;width:900px}
.running,.folio{display:flex;justify-content:space-between;align-items:center;font-weight:750;font-size:16px;letter-spacing:.04em}
.running{height:44px;border-bottom:3px solid #20594e}
.folio{height:38px;border-top:1px solid #82a8a0;font-size:14px}
.folio b{color:#135f52;font-size:17px}
.content{height:1240px;display:flex;flex-direction:column;justify-content:space-evenly}
.chunk{flex:none;width:900px}
#proof [data-book]>div{border:none;border-radius:0;overflow:visible}
#proof [data-book]{--reading-size:17px}
#proof [data-block][data-heading=true]{border:none;padding-top:.35em}
#proof .chunk+.chunk{border-top:1px solid #bad1ca}
#proof [data-block]>*{padding-inline:1%;padding-block:.52em}
#proof .unit{font-size:22px;font-weight:800;background:#e7f3ee;display:flex;align-items:center;gap:14px;margin:6px 0}
#proof .unit b{padding:6px 14px;background:#216657;color:white;font-size:20px}
#proof button{cursor:default}
#proof [data-book="s6-08"] :is(mark,strong,b){background-image:none}
#proof *{animation:none!important;transition:none!important}
#proof [data-book] h4 small,#proof [data-book] aside>small:last-child{display:none}
`;
async function compose({chapters,k,era}){
  const proof=document.createElement("div");proof.id="proof";document.body.append(proof);
  const parts=[];
  function element(cls,text=""){const d=document.createElement("div");d.className=cls;d.textContent=text;return d}
  for(const {id,html,name} of chapters){
    const template=document.createElement("template");template.innerHTML=html;
    const board=template.content.firstElementChild,sheet=board.firstElementChild;
    for(const title of board.querySelectorAll("[data-block] h3")){
      title.textContent=title.textContent.replace(/[\p{Extended_Pictographic}\uFE0F\u200D]+\s*/gu,"");
    }
    for(const img of board.querySelectorAll("img"))img.loading="eager";
    for(const small of board.querySelectorAll("button small"))if(small.textContent.includes("지도"))small.remove();
    let overview=true;
    function add(){
      const node=element("chunk"),b=board.cloneNode(false),s=sheet.cloneNode(false);
      if(overview){
        const head=element("unit",name),num=document.createElement("b");
        num.textContent=id.slice(-2);head.prepend(num);node.append(head);
      }
      b.append(s);node.append(b);proof.append(node);parts.push({id,name,node,overview});overview=false;
      return s;
    }
    const first=add();
    const plates=sheet.querySelector("figure")?.closest("section");
    if(plates?.querySelector("figcaption")){
      plates.remove();
      if(id==="s1-13"){
        const second=plates.cloneNode(true);
        plates.querySelectorAll("figure:nth-child(n+5)").forEach(el=>el.remove());
        second.querySelectorAll("figure:nth-child(-n+4)").forEach(el=>el.remove());
        first.append(plates);add().append(second);
      }else add().append(plates);
    }
    for(const child of Array.from(sheet.children)){
      if(!child.hasAttribute("data-note")){first.append(child);continue}
      let topic;
      for(const block of Array.from(child.children)){
        if(!topic||block.dataset.heading==="true"){topic=child.cloneNode(false);add().append(topic)}
        topic.append(block);
      }
    }
  }
  await Promise.all(Array.from(proof.querySelectorAll("img"),img=>img.decode().catch(()=>{throw Error("Missing photo "+img.alt)})));
  await document.fonts.ready;
  // Preserve topic boundaries. Minimize unused space over the whole era,
  // charging extra for a chapter change in the middle of a leaf.
  const H=1240,n=parts.length,dp=Array(n+1).fill(Infinity),to=[];
  dp[n]=0;
  for(let i=n-1;i>=0;i--){
    let h=0,changes=0;
    for(let j=i;j<n;j++){
      h+=parts[j].node.getBoundingClientRect().height+2;
      if(j>i&&parts[j].overview)changes++;
      if(j>i&&h>H*1.085)break;
      const cost=dp[j+1]+.16+Math.pow((H-h)/H,2)*6+changes*.1;
      if(cost<dp[i]){dp[i]=cost;to[i]=j+1}
    }
  }
  const report=[];
  for(let i=0;i<n;i=to[i]){
    const group=parts.slice(i,to[i]),leaf=element("leaf"),surface=element("surface"),content=element("content");
    const head=element("running",era),label=element("",group[0].overview?"한국사  /  전체 흐름":group[0].name);
    head.append(label);
    const foot=element("folio","기출노트　/　한국사　　0"+k),num=document.createElement("b");
    num.textContent=String(report.length+1).padStart(2,"0");foot.append(num);
    surface.append(head,content,foot);leaf.append(surface);proof.append(leaf);
    group.forEach(p=>content.append(p.node));
    const height=()=>group.reduce((sum,p)=>sum+p.node.offsetHeight,0);
    // Enlarge the typography before distributing the remaining leading.
    let size=17;
    while(height()<H*.94&&size<21){
      size+=.5;content.querySelectorAll("[data-book]").forEach(b=>b.style.setProperty("--reading-size",size+"px"));
      if(height()>H){
        size-=.5;content.querySelectorAll("[data-book]").forEach(b=>b.style.setProperty("--reading-size",size+"px"));break;
      }
    }
    if(height()<H*.88){
      for(const p of group){
        const photos=p.node.querySelectorAll("figure img");
        if(photos.length){
          const rows=new Set(Array.from(photos,img=>Math.round(img.getBoundingClientRect().top))).size;
          const extra=Math.min(120,(H*.95-height())/rows);
          if(extra>0)for(const img of photos)img.style.height=102+extra+"px";
        }
      }
    }
    if(height()<H*.92){
      const single=content.querySelector('[data-form="gallery"][data-count="1"] img');
      if(single){
        const h=Math.min(420,single.offsetHeight+H*.95-height());
        single.style.cssText+=";width:100%;object-fit:contain;max-height:none;height:"+h+"px";
      }
      const spare=Math.max(0,H*.95-height());
      const photos=content.querySelectorAll("article [data-step] button img");
      for(const img of photos)img.style.height=Math.min(165,63+spare/2)+"px";
      const rows=Array.from(content.querySelectorAll('[role="row"]>div, [data-kind], [data-block]>*'));
      const extra=Math.min(18,Math.max(0,(H*.94-height())/(2*rows.length)));
      for(const row of rows){
        const style=getComputedStyle(row);
        row.style.paddingBlock=(parseFloat(style.paddingTop)+extra)+"px "+(parseFloat(style.paddingBottom)+extra)+"px";
      }
    }
    const scale=Math.min(1,(H-2)/height());
    if(scale<1){
      // Keep the entire unit together even for a tall photo comparison.
      for(const p of group){
        const wrap=element("");wrap.style.cssText="flex:none;height:"+p.node.offsetHeight*scale+"px";
        p.node.before(wrap);wrap.append(p.node);p.node.style.transform="scale("+scale+")";p.node.style.transformOrigin="center top";
      }
    }
    report.push({id:group[0].id,fill:Math.round(height()*scale/H*100),size,scale:+scale.toFixed(3)});
  }
  return report;
}
(async()=>{
  const browser=await chromium.launch({channel:"chrome"});
  try{
    const workers=await Promise.all([1,2,3].map(()=>browser.newPage({reducedMotion:"reduce",viewport:{width:1200,height:1000}})));
    for(const page of workers)await page.route("**/*",r=>r.request().url().startsWith("http://127.0.0.1:3000/")?r.continue():r.abort());
    for(let k=1;k<=7;k++){
      if(process.argv[3]&&k!==Number(process.argv[3]))continue;
      const queue=ids.filter(id=>id.startsWith("s"+k+"-")),chapters=[];
      await Promise.all(workers.map(async page=>{
        while(queue.length){
          const id=queue.shift();
          await page.goto("http://127.0.0.1:3000/notes/"+id+"?view=summary",{waitUntil:"domcontentloaded"});
          await page.waitForSelector("[data-book] [data-block]");
          chapters.push(await page.evaluate(id=>({id,name:document.querySelector("header h1 span:last-child")?.innerText||document.querySelector(".note-print-area h1.hidden").textContent,html:document.querySelector("[data-book]").outerHTML}),id));
        }
      }));
      const page=workers[0];
      await page.emulateMedia({media:"screen"});
      await page.addStyleTag({content:css});
      const report=await page.evaluate(compose,{chapters:chapters.sort((a,b)=>a.id.localeCompare(b.id)),era:era[k],k});
      const base=path.join(out,"board-"+k);
      fs.writeFileSync(base+".json",JSON.stringify(report));
      await page.pdf({path:base+".pdf",printBackground:true,preferCSSPageSize:true});
      console.log(k,chapters.length,report.length,report.filter(p=>p.scale<.93||p.fill<80));
    }
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
