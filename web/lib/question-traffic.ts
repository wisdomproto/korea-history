import { BlockList, isIP } from "node:net";
import { createHmac, randomBytes } from "node:crypto";
import ranges from "./crawler-ranges.json";

const crawlers = new BlockList();
for (const cidr of Object.values(ranges).flat()) {
  const [address, bits] = cidr.split("/");
  crawlers.addSubnet(address, Number(bits), isIP(address) === 6 ? "ipv6" : "ipv4");
}

// Only these public routes may skip the notebook membership check.
export function questionRoute(path: string) {
  if (/^\/api\/study\/questions\/?$/.test(path) || /^\/r2\/(cbt|questions)\//.test(path)) return "batch";
  if (/^\/(exam-pools|r2)\//.test(path)) return null;
  if (/^\/(?:api\/(?:pool-practice|national-practice\/[^/]+\/[^/]+|study\/sources)|(?:[^/]+\/[^/]+\/)?exam\/[^/]+\/\d+)\/?$/.test(path)) return "single";
  return null;
}

const budgets = {
  single: { burst: 120, perMinute: 120 },
  batch: { burst: 12, perMinute: 12 },
};

// Per-instance backstop for bursts. No raw addresses in memory keys or logs.
export function createQuestionLimiter() {
  const salt = randomBytes(32);
  const buckets = new Map<string, { remaining: number; time: number }>();
  return function retrySeconds(ip: string, kind: keyof typeof budgets, now = Date.now()) {
    const family = isIP(ip);
    if (!family) return 0;
    const key = kind + createHmac("sha256", salt).update(ip).digest("hex");
    const { burst, perMinute } = budgets[kind];
    const old = buckets.get(key);
    const tokens = old ? Math.min(burst, old.remaining + Math.max(0, now - old.time) * perMinute / 60000) : burst;
    if (tokens < 1) {
      if (crawlers.check(ip, family === 6 ? "ipv6" : "ipv4")) return 0;
      return Math.ceil((1 - tokens) * 60 / perMinute);
    }
    buckets.delete(key);
    if (buckets.size >= 10000) buckets.delete(buckets.keys().next().value!);
    buckets.set(key, { remaining: tokens - 1, time: now });
    return 0;
  };
}
