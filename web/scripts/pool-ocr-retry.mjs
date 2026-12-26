import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
import { once } from "node:events";
import sharp from "sharp";
const root = ".exam-sources/pools/ocr";
const retryDir = ".exam-sources/pools/ocr-retry";
fs.mkdirSync(retryDir, { recursive: true });
const empty = fs
  .readdirSync(root)
  .filter(
    (name) =>
      name.endsWith(".txt") &&
      !fs.readFileSync(path.join(root, name), "utf8").trim(),
  );
const limit = Number(process.env.POOL_OCR_RETRY_LIMIT);
if (Number.isInteger(limit) && limit > 0) empty.length = Math.min(empty.length, limit);
const workers = Array.from({ length: 8 }, () =>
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
const done = workers.map(
  (w) =>
    new Promise((resolve) => {
      w.on("error", () => resolve(1));
      w.on("exit", (code) => resolve(code ?? 1));
      w.stdin.on("error", () => {});
    }),
);
let next = 0,
  attempted = 0,
  skipped = 0;
async function prepare() {
  for (let name = empty.pop(); name; name = empty.pop()) {
    const file = name.slice(0, -4);
    const original = path.join(root, file);
    const target = path.join(retryDir, file + ".png");
    try {
      if (!fs.existsSync(target + ".txt")) {
        const source = sharp(original).flatten({ background: "white" });
        const meta = await source.metadata();
        // Small raster text benefits from scaling. Large images are kept within OCR limits.
        const width = Math.min(2400, Math.max(meta.width, meta.width * 2));
        await source
          .resize({ width, height: 2400, fit: "inside" })
          .grayscale()
          .normalize()
          .png()
          .toFile(target);
        const live = workers.filter(
          (w) => w.exitCode === null && !w.stdin.destroyed,
        );
        if (!live.length) throw Error("no worker");
        const pipe = live[next++ % live.length].stdin;
        if (!pipe.write(target + "\n")) await once(pipe, "drain");
      }
      attempted++;
    } catch {
      skipped++;
    }
  }
}
await Promise.all(Array.from({ length: 8 }, prepare));
workers.forEach((w) => w.stdin.end());
const results = await Promise.all(done);
let recovered = 0;
for (const name of fs
  .readdirSync(retryDir)
  .filter((n) => n.endsWith(".png.txt"))) {
  const result = fs.readFileSync(path.join(retryDir, name), "utf8").trim();
  const original = path.join(root, name.replace(/\.png\.txt$/, ".txt"));
  if (
    result &&
    fs.existsSync(original) &&
    !fs.readFileSync(original, "utf8").trim()
  ) {
    fs.writeFileSync(original, result);
    recovered++;
  }
}
console.log(JSON.stringify({ attempted, skipped, recovered }));
if (results.some((code) => code !== 0)) process.exitCode = 1;
