import { isIP } from "node:net";
import { writeFile } from "node:fs/promises";

// Refresh at build time. A provider outage must not remove the checked-in ranges.
const sources = {
  naver: "https://searchadvisor.naver.com/doc/naverbot.json",
  google: "https://developers.google.com/static/crawling/ipranges/common-crawlers.json",
  googleSpecial: "https://developers.google.com/static/crawling/ipranges/special-crawlers.json",
};
try {
  const entries = await Promise.all(Object.entries(sources).map(async ([name, url]) => {
    const response = await fetch(url, { signal: AbortSignal.timeout(6000), redirect: "error" });
    if (!response.ok) throw Error(name);
    const { prefixes } = await response.json();
    if (!Array.isArray(prefixes) || prefixes.length < 2 || prefixes.length > 10000) throw Error(name);
    const ranges = prefixes.map(p => {
      const value = p.ipv4Prefix ?? p.ipv6Prefix;
      const [ip, bits] = value.split("/");
      const family = isIP(ip);
      if (!family || !/^\d+$/.test(bits) || value !== ip + "/" + bits ||
          Number(bits) < (family === 4 ? 12 : 24) || Number(bits) > (family === 4 ? 32 : 128)) throw Error(name);
      return value;
    });
    return [name, ranges.sort()];
  }));
  await writeFile(new URL("../lib/crawler-ranges.json", import.meta.url),
    JSON.stringify(Object.fromEntries(entries), null, 2) + "\n");
} catch (error) {
  console.warn("Using bundled search crawler ranges:", error.message);
}
