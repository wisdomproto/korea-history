// Run from web/. Optional PID is an already-running pool-ocr process.
// Resume after interruption by running this script again without an argument.
import { spawnSync } from "node:child_process";
import { setTimeout as sleep } from "node:timers/promises";
import fs from "node:fs";
const dir = ".exam-sources/";
const pid = Number(process.argv[2]);
function active() {
  if (!Number.isInteger(pid) || pid < 1) return false;
  try {
    process.kill(pid, 0);
    return true;
  } catch {
    return false;
  }
}
function run(name) {
  const result = spawnSync(process.execPath, ["scripts/" + name + ".mjs"], {
    stdio: "inherit",
  });
  if (result.status !== 0)
    throw result.error || Error(name + " " + result.status);
}
function refresh() {
  run("build-pools");
  run("audit-pools");
  run("pool-content-audit");
  run("pool-image-audit");
  const stats = JSON.parse(fs.readFileSync(dir + "pool-audit.json", "utf8"));
  fs.appendFileSync(
    dir + "progress.jsonl",
    JSON.stringify({ time: new Date(), ...stats }) + "\n",
  );
}
while (active()) {
  for (let i = 0; i < 20 && active(); i++) await sleep(30000);
  if (active()) refresh();
}
run("pool-ocr");
run("pool-ocr-retry");
refresh();
console.log("complete", new Date());
