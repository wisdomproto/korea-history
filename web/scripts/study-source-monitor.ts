import fs from "node:fs";
import {getCbtManifest,getCbtExam} from "../lib/cbt-data";
import {commonCivilFor} from "../lib/common-civil";
const [, , mode, request, output]=process.argv;
const data=JSON.parse(fs.readFileSync(request,"utf8"));
async function run(){
  if(mode==="paper") return getCbtExam(data.stem,data.id);
  if(mode==="common") return commonCivilFor(data.stem)?.id??null;
  if(mode!=="list"||!Array.isArray(data))throw Error("Invalid source monitor request");
  const result:Record<string,unknown>={};
  let cursor=0;
  await Promise.all(Array.from({length:12},async()=>{
    while(cursor<data.length){
      const stem=data[cursor++];
      try {const manifest=await getCbtManifest(stem);if(manifest)result[stem]=manifest.exams;}
      catch(error){console.warn(stem,error);}
    }
  }));
  return result;
}
run().then(result=>fs.writeFileSync(output,JSON.stringify(result))).catch(error=>{console.error(error);process.exitCode=1});
