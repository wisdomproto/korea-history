import fs from "node:fs";
import { spawn } from "node:child_process";
import { once } from "node:events";
import os from "node:os";
import { setTimeout as delay } from "node:timers/promises";
const root = ".exam-sources/pools/",
  out = root + "ocr/";
fs.mkdirSync(out, { recursive: true });
const stems = JSON.parse(fs.readFileSync(root + "index.json", "utf8"));
const host = new URL(
  process.env.R2_PUBLIC_URL ||
    "https://pub-777d764118c647a2a715fb0b17072419.r2.dev",
).origin;
const workerCount = Math.max(
  1,
  Math.min(
    16,
    Number(process.env.POOL_OCR_WORKERS) ||
      Math.floor(os.availableParallelism() / 4),
  ),
);
const downloadCount = Math.max(
  1,
  Math.min(48, Number(process.env.POOL_OCR_DOWNLOADS) || workerCount * 3),
);
console.log("OCR workers:", workerCount, "download workers:", downloadCount);
const workers = Array.from({ length: workerCount }, () =>
  spawn(
    "powershell.exe",
    [
      "-NoProfile",
      "-ExecutionPolicy",
      "RemoteSigned",
      "-File",
      "scripts/pool-ocr.ps1",
    ],
    { stdio: ["pipe", "inherit", "inherit"] },
  ),
);
const workerResults = workers.map(
  (worker) =>
    new Promise((resolve) => {
      worker.once("error", () => resolve(1));
      worker.once("exit", (code) => resolve(code ?? 1));
      worker.stdin.on("error", () => {});
    }),
);
let next = 0,
  pending = 0;
function imageBytes(bytes) {
  return (
    bytes.length >= 12 &&
    (bytes.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff])) ||
      bytes.subarray(0, 4).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47])) ||
      bytes.subarray(0, 3).toString("ascii") === "GIF" ||
      bytes.subarray(0, 2).toString("ascii") === "BM" ||
      (bytes.subarray(0, 4).toString("ascii") === "RIFF" &&
        bytes.subarray(8, 12).toString("ascii") === "WEBP"))
  );
}
async function cachedImage(file, url) {
  if (fs.existsSync(file) && imageBytes(fs.readFileSync(file))) return true;
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const res = await fetch(url, { signal: AbortSignal.timeout(20000) });
      if (res.ok) {
        const bytes = Buffer.from(await res.arrayBuffer());
        if (imageBytes(bytes)) {
          fs.writeFileSync(file + ".part", bytes);
          fs.renameSync(file + ".part", file);
          return true;
        }
      }
      if (res.status === 429) await delay(30000);
    } catch {}
    await delay(1000 * (attempt + 1));
  }
  console.log("unavailable image", url.pathname);
  return false;
}
async function read(list) {
  for (let pic = list.pop(); pic; pic = list.pop()) {
    if (!URL.canParse(pic.url)) continue;
    const u = new URL(pic.url);
    if (u.origin !== host || !u.pathname.startsWith("/cbt-images/")) continue;
    const name = u.pathname.split("/").pop();
    if (!name || !/^[a-z0-9_().-]+$/i.test(name)) continue;
    const file = out + name;
    if (fs.existsSync(file + ".txt")) continue;
    const prev = ".exam-sources/national/big/" + name + ".png.txt";
    if (fs.existsSync(prev)) {
      fs.copyFileSync(prev, file + ".txt");
      continue;
    }
    try {
      if (!(await cachedImage(file, u))) continue;
      const available = workers.filter(
        (worker) =>
          !worker.killed && worker.exitCode === null && !worker.stdin.destroyed,
      );
      if (!available.length) throw Error("No OCR workers available");
      const pipe = available[next++ % available.length].stdin;
      if (!pipe.write(file + "\n")) await once(pipe, "drain");
    } catch {
      console.log("skip", name);
    }
  }
}
const done = new Set();
do {
  const files = stems.filter(
    (s) => !done.has(s) && fs.existsSync(root + s + ".json"),
  );
  const images = [];
  for (const s of files) {
    const papers = JSON.parse(fs.readFileSync(root + s + ".json", "utf8"));
    for (const p of papers)
      for (const q of p.questions)
        for (const v of [q, ...q.choices]) images.push(...(v.images || []));
    done.add(s);
  }
  const queue = [...new Map(images.map((p) => [p.url, p])).values()].reverse();
  console.log(done.size, queue.length);
  await Promise.all(Array.from({ length: downloadCount }, () => read(queue)));
  if (!files.length) pending++;
  else pending = 0;
  if (pending) await delay(10000);
} while (done.size < stems.length && pending < 6);
for (const w of workers) w.stdin.end();
const codes = await Promise.all(workerResults);
if (codes.some((code) => code !== 0)) process.exitCode = 1;
