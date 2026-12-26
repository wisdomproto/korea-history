import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";
import {getCbtExam,type CbtExamData} from "../lib/cbt-data";
import {subjects} from "../lib/national-archive";
import archive from "../lib/national-archive.json";

const root=process.argv[2]||".exam-sources/national";
async function run(){
  for(const dir of ["big","img"])fs.mkdirSync(path.join(root,dir),{recursive:true});
  const ids=Object.keys(archive);
  async function worker(){
    for(let id=ids.pop();id;id=ids.pop()){
      const file=path.join(root,id+".json");
      let data:CbtExamData|null;
      if(fs.existsSync(file))data=JSON.parse(fs.readFileSync(file,"utf8"));
      else{
        data=await getCbtExam("9급-국가직-공무원-"+subjects[id.slice(0,2)],id);
        if(!data||data.exam_id!==id)throw Error("기출 누락 "+id);
        fs.writeFileSync(file,JSON.stringify(data));
      }
      if(!data)throw Error(id);
      for(const q of data.questions){
        for(const pic of [...(q.images??[]),...q.choices.flatMap(c=>c.images??[])]){
          const url=new URL(pic.url);
          if(url.origin!==new URL(process.env.R2_PUBLIC_URL||"https://pub-777d764118c647a2a715fb0b17072419.r2.dev").origin)throw Error("이미지 저장소 확인 "+id);
          const name=path.basename(url.pathname)+".png";
          const raw=path.join(root,"img",name),big=path.join(root,"big",name);
          if(!fs.existsSync(raw)){
            const r=await fetch(url,{signal:AbortSignal.timeout(30000)});
            if(!r.ok)throw Error(id+" "+r.status);
            await sharp(Buffer.from(await r.arrayBuffer())).flatten({background:"white"}).png().toFile(raw);
          }
          if(!fs.existsSync(big)){
            const source=sharp(raw);
            const width=(await source.metadata()).width!;
            await source.resize({width:Math.min(width*2,2300)}).grayscale().normalise().png().toFile(big);
          }
        }
      }
    }
  }
  await Promise.all(Array.from({length:4},worker));
}
run().catch(error=>{console.error(error);process.exitCode=1});
