import { readFileSync, writeFileSync } from "node:fs";
const folder = new URL("../public/history-map/hd/", import.meta.url);
const data = [];
function write(n) {
  while (n >= 128) {
    data.push((n & 127) | 128);
    n >>>= 7;
  }
  data.push(n);
}
for (const ring of readFileSync(new URL("coast.txt",folder),"utf8").trim().split("M").slice(1)) {
  const pairs = ring.slice(0,-1).split("L");
  write(pairs.length);
  const previous = [0,0];
  for (const pair of pairs) {
    pair.split(",").forEach((value,axis)=>{
      const n = Math.round(Number(value)*100);
      if (n/100 !== Number(value)) throw Error("Unexpected precision");
      const d = n - previous[axis];
      write((d<<1)^(d>>31));
      previous[axis] = n;
    });
  }
}
writeFileSync(new URL("coast-v1.bin",folder),Uint8Array.from(data));
