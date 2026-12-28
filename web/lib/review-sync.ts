import type { WrongAnswer } from "./wrong-answers";

type Key = { exam: string; subject: string; id: number };
export type Change = Key & {
  kind: "wrong" | "resolve" | "reopen" | "delete" | "import";
  answer?: WrongAnswer;
};
type Operation = Change & { at: number };
type Row = Key & { answer: WrongAnswer | null; revision: number };
export type ReviewPage = { premium: boolean; rows: Row[] };
export type Exchange = (owner: string, after: number, operations: Operation[]) => Promise<ReviewPage>;
export type SyncStatus = "loading" | "syncing" | "saved" | "error" | "locked";
const keyOf = (k: Key) => JSON.stringify([k.exam, k.subject, k.id]);

// Account data is kept in memory. Only unsent changes need durable storage.
// Each batch has its own key so two tabs cannot overwrite each other's edits.
export class ReviewSync {
  readonly prefix: string;
  private cursor = 0;
  private pending = new Map<string, Operation[]>();
  private base = new Map<string, Row>();
  private busy = false;
  private again = false;
  private stopped = false;
  private lastTime = 0;
  status: SyncStatus = "loading";

  constructor(
    readonly owner: string,
    private exchange: Exchange,
    private notify: () => void,
    private imported: (changes: Change[]) => void,
    private storage: Storage | null,
  ) {
    this.prefix = "gcnote:review:" + owner + ":";
    this.restore();
  }

  private restore() {
    try {
      const store = this.storage;
      if (!store) return;
      for (let i = 0; i < store.length; i++) {
        const key = store.key(i);
        if (!key?.startsWith(this.prefix) || this.pending.has(key)) continue;
        const batch: Operation[] = JSON.parse(store.getItem(key) || "[]");
        if (Array.isArray(batch) && batch.length && batch.every(op => Number.isSafeInteger(op?.at))) {
          this.pending.set(key, batch);
          this.lastTime = Math.max(this.lastTime, batch[batch.length-1].at);
        }
      }
    } catch { /* In private browsing, retry from memory. */ }
  }

  stop() { this.stopped = true; }

  private ordered() {
    return [...this.pending.entries()].sort(([,a],[,b]) => a[0].at - b[0].at);
  }

  entries() {
    const view = new Map(this.base);
    for (const [, batch] of this.ordered()) for (const op of batch) {
      const key = keyOf(op);
      const old = view.get(key);
      if (op.kind === "import" && old) continue;
      if (op.kind === "delete") view.delete(key);
      else if (op.answer) view.set(key, { ...op, answer: op.answer, revision: 0 });
      else if (old?.answer) {
        const resolved = op.kind === "resolve";
        view.set(key, { ...old, answer: { ...old.answer, resolved,
          resolvedAt: resolved ? new Date(op.at).toISOString() : undefined } });
      }
    }
    return [...view.values()];
  }

  enqueue(changes: Change[]) {
    if (this.stopped || !changes.length) return;
    const at = this.lastTime = Math.max(Date.now(), this.lastTime + 1);
    for (let i = 0; i < changes.length; i += 50) {
      const key = this.prefix + (crypto.randomUUID?.() ?? at + "-" + Math.random());
      const batch = changes.slice(i, i + 50).map(change => ({ ...change, at }));
      this.pending.set(key, batch);
      try { this.storage?.setItem(key, JSON.stringify(batch)); } catch { /* Keep the batch in memory. */ }
    }
    this.status = "syncing";
    this.notify();
    void this.sync();
  }

  async sync() {
    if (this.stopped) return;
    if (this.busy) { this.again = true; return; }
    this.busy = true;
    try {
      do {
        this.again = false;
        this.restore();
        const [key, batch] = this.ordered()[0] ?? [null, []];
        let outgoing = batch;
        while (true) {
          const page = await this.exchange(this.owner, this.cursor, outgoing);
          if (this.stopped) return;
          if (!Array.isArray(page?.rows) || typeof page.premium !== "boolean") throw Error("Invalid review page");
          if (!page.premium) {
            this.base.clear();
            this.cursor = 0;
          } else {
            for (const row of page.rows) {
              if (row.revision <= this.cursor) throw Error("Invalid review cursor");
              if (row.answer) this.base.set(keyOf(row), row);
              else this.base.delete(keyOf(row));
              this.cursor = row.revision;
            }
          }
          if (page.rows.length < 200) {
            this.status = page.premium ? "saved" : "locked";
            break;
          }
          outgoing = [];
        }
        if (key) {
          this.imported(batch.filter(op => op.kind === "import" && this.base.has(keyOf(op))));
          this.pending.delete(key);
          try { this.storage?.removeItem(key); } catch { /* Retries are idempotent. */ }
        }
        if (this.pending.size) this.again = true;
        if (this.again) this.status = "syncing";
      } while (this.again);
    } catch {
      this.status = "error";
    } finally {
      this.busy = false;
      if (!this.stopped) this.notify();
    }
  }
}
