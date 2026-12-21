import { AwsClient } from "aws4fetch";

export function storeFor(id:number|string) {
  const {R2_ACCOUNT_ID:account,R2_BUCKET_NAME:bucket,R2_ACCESS_KEY_ID:accessKeyId,R2_SECRET_ACCESS_KEY:secretAccessKey}=process.env;
  if (!account || !bucket || !accessKeyId || !secretAccessKey) throw Error("Missing statistics storage");
  const client=new AwsClient({accessKeyId,secretAccessKey,service:"s3",region:"auto",retries:0});
  const stage=process.env.NODE_ENV==="production"?"live":"dev";
  const path=typeof id==="number"?"han/"+id:"cbt/"+Buffer.from(id).toString("base64url");
  const url=`https://${account}.r2.cloudflarestorage.com/${bucket}/answer-counts/v1/${stage}/${path}.json`;
  return (init:RequestInit)=>client.fetch(url,{...init,cache:"no-store",signal:AbortSignal.timeout(4500)});
}

// Only the five counters are persisted. Retry a conflicting write against the new version.
export async function countsFor(request:(init:RequestInit)=>Promise<Response>,choice?:number){
  if(choice!==undefined&&(!Number.isInteger(choice)||choice<1||choice>5))throw Error("Invalid choice");
  for(let attempt=0;attempt<5;attempt++){
    const read=await request({method:"GET"});
    if(!read.ok&&read.status!==404)throw Error("Read failed");
    const missing=read.status===404;
    if(missing)await read.body?.cancel();
    const counts:number[]=missing?[0,0,0,0,0]:await read.json();
    if(!Array.isArray(counts)||counts.length!==5||!counts.every(n=>Number.isSafeInteger(n)&&n>=0))throw Error("Invalid counters");
    if(!choice)return counts;
    const tag=read.headers.get("etag");
    if(!missing&&!tag)throw Error("No version");
    counts[choice-1]++;
    const write=await request({method:"PUT",body:JSON.stringify(counts),headers:{
      "Content-Type":"application/json","Cache-Control":"no-store",
      ...(tag?{"If-Match":tag}:{"If-None-Match":"*"})
    }});
    await write.body?.cancel();
    if(write.ok)return counts;
    if(write.status!==412&&write.status!==409)throw Error("Write failed");
  }
  throw Error("Busy");
}
