"use client";

import { useEffect, useMemo, useState } from "react";
import type { PoolData, PoolNote, PoolRef } from "@/lib/pool-notes";
import styles from "./pool.module.css";

type Props = {
  stem: string;
  id: string;
  title: string;
  exam: string;
  base: string;
  cdn: string;
  reference: boolean;
  history: boolean;
};
const size = 10;
function Figure({ src }: { src: string }) {
  const [status, setStatus] = useState("loading");
  return (
    <a href={src} target="_blank" rel="noopener">
      {status === "loading" && <span>원본 지문을 불러오는 중…</span>}
      {status === "error" ? (
        <span>지문 이미지 원본 열기 ↗</span>
      ) : (
        <img
          alt="기출 자료 원본 확대"
          src={src}
          onLoad={() => setStatus("ready")}
          onError={() => setStatus("error")}
        />
      )}
    </a>
  );
}
function position(mask: number) {
  return ["발문", "지문", "①", "②", "③", "④", "⑤", "⑥"]
    .filter((_, i) => mask & (1 << i))
    .join(" · ");
}

export default function PoolNotebook(props: Props) {
  const [pool, setPool] = useState<PoolData>();
  const [error, setError] = useState(false);
  useEffect(() => {
    const ac = new AbortController();
    async function load() {
      const r = await fetch("/exam-pools/" + props.id + ".gz", {
        signal: ac.signal,
      });
      if (!r.ok) throw Error();
      const bytes = await r.arrayBuffer();
      const stream = new Blob([bytes]).stream();
      const data = await new Response(
        new Uint8Array(bytes)[0] === 31
          ? stream.pipeThrough(new DecompressionStream("gzip"))
          : stream,
      ).json();
      if (data.stem !== props.stem) throw Error();
      if (!ac.signal.aborted) setPool(data);
    }
    load().catch(() => {
      if (!ac.signal.aborted) setError(true);
    });
    return () => ac.abort();
  }, [props.id, props.stem]);
  return (
    <main className={styles.wrap}>
      <header>
        <a href={props.base}>‹ {props.exam}</a>
        <h1>{props.title} 요약노트</h1>
        {pool && (
          <p>
            {pool.dates.at(-1)?.[1].slice(0, 4)}–{pool.dates[0][1].slice(0, 4)}
            년 · {pool.meta.rounds}회 · 개념{" "}
            {pool.concepts.length.toLocaleString()}개 · 빈칸{" "}
            {(pool.meta.drills ?? pool.meta.cards).toLocaleString()}개
          </p>
        )}
      </header>
      {pool ? (
        <Book {...props} pool={pool} />
      ) : error ? (
        <p>
          노트를 불러오지 못했습니다.{" "}
          <button onClick={() => location.reload()}>다시 시도</button>
        </p>
      ) : (
        <p role="status">기출 개념을 불러오는 중…</p>
      )}
    </main>
  );
}

function Book({
  pool,
  base,
  cdn,
  id,
  reference,
  history,
}: Props & { pool: PoolData }) {
  const [mode, setMode] = useState("전체 요약");
  const [duoOnly, setDuoOnly] = useState(false);
  const [query, setQuery] = useState("");
  const [origin, setOrigin] = useState(() => {
    const params = new URLSearchParams(location.search);
    const p = pool.dates.findIndex(([id]) => id === params.get("paper"));
    const n = Number(params.get("no"));
    return p >= 0 && n > 0 ? { p, n } : null;
  });
  const [page, setPage] = useState(0);
  const [cursor, move] = useState(0);
  const [picked, pick] = useState("");
  const [onlyWrong, filterWrong] = useState(false);
  const [progress, save] = useState<Record<string, boolean>>({});
  const storage = "gc-pool-v1:" + id;
  useEffect(() => {
    try {
      save(JSON.parse(localStorage.getItem(storage) || "{}") || {});
    } catch {}
  }, [storage]);
  const list = useMemo(() => {
    const s = query.trim().toLowerCase().replace(/\s/g, "");
    return pool.concepts.filter(
      ([name, notes, refs]) =>
        (!origin || refs.some(([p, n]) => p === origin.p && n === origin.n)) &&
        (!s ||
          [name, ...notes.map((n) => n[0])].some((t) =>
            t.toLowerCase().replace(/\s/g, "").includes(s),
          )),
    );
  }, [query, pool, origin]);
  const cards = useMemo(
    () =>
      list.flatMap(([name, notes]) =>
        notes.filter(note=>note[7]!=="summary").map((note) => ({
          name,
          note,
          key: JSON.stringify([name, note[3], note[4], note[0]]),
        })),
      ),
    [list],
  );
  const [review, setReview] = useState<string[]>([]);
  const active = duoOnly ? cards.filter((c) => !!c.note[2]) : cards;
  const deck = onlyWrong
    ? active.filter((c) => review.includes(c.key))
    : active;
  const cur = deck[cursor];
  const wrong = active.filter((c) => progress[c.key] === false);
  function record(ok: boolean) {
    const next = { ...progress, [cur.key]: ok };
    save(next);
    try {
      localStorage.setItem(storage, JSON.stringify(next));
    } catch {}
  }
  function reset() {
    setDuoOnly(false);
    setPage(0);
    move(0);
    pick("");
    filterWrong(false);
  }
  function link(p: number, n: number, mask = 0) {
    return (
      <a
        key={p + "." + n}
        target="_blank"
        rel="noopener"
        href={
          base +
          "/exam/" +
          pool.dates[p][0] +
          "/" +
          n +
          (history ? "?fromPool=1" : "")
        }
      >
        {pool.dates[p][1]} · {n}번 {position(mask)} ↗
      </a>
    );
  }
  function pic(note: PoolNote) {
    return note[5] ? <Figure key={note[5]} src={cdn + note[5]} /> : null;
  }
  function refs(rows: PoolRef[]) {
    return (
      <details>
        <summary>관련 기출 {rows.length}문항</summary>
        <div className={styles.refs}>
          {rows.map(([p, n, m]) => link(p, n, m))}
        </div>
      </details>
    );
  }
  function turn(step: number) {
    move(cursor + step);
    pick("");
    document
      .querySelector("article progress")
      ?.closest("article")
      ?.scrollIntoView({ block: "center" });
  }
  function challenge() {
    if (!cur) return <p>해당하는 빈칸이 없습니다.</p>;
    const { name, note } = cur;
    const [body, answer, other, p, n] = note;
    const comparison = note[7] === "comparison";
    const has = body.includes(answer);
    const duo = !!other;
    const options = (p + n + cursor) % 2 ? [answer, other] : [other, answer];
    return (
      <article>
        <div className={styles.row}>
          <strong>
            {cursor + 1} / {deck.length} · {duo ? "2지선다" : "직접 떠올리기"}
          </strong>
          <button
            onClick={() => {
              setReview(wrong.map((c) => c.key));
              filterWrong(!onlyWrong);
              pick("");
              move(0);
            }}
            disabled={!onlyWrong && !wrong.length}
          >
            {onlyWrong ? "전체로 돌아가기" : "틀린 빈칸 " + wrong.length}
          </button>
        </div>
        <progress max={deck.length} value={cursor + 1} />
        {!duo && has && name !== answer && <strong>{name}</strong>}
        {!note[6] && pic(note)}
        <h2>
          {comparison ? name + "에 대한 옳은 설명은?" : has ? body.replaceAll(answer, "〔　　 〕") : body + " → 〔　　 〕"}
        </h2>
        <div className={styles.options} data-comparison={comparison || undefined}>
          {duo ? (
            options.map((o) => (
              <button
                key={o}
                disabled={!!picked}
                data-result={picked ? (answer === o ? "yes" : "no") : ""}
                onClick={() => {
                  pick(o);
                  record(o === answer);
                }}
              >
                {o}
              </button>
            ))
          ) : !picked ? (
            <button onClick={() => pick(answer)}>정답 확인</button>
          ) : null}
        </div>
        {picked && (
          <div aria-live="polite">
            <h3>
              {duo
                ? picked === answer
                  ? "정답이에요"
                  : "다시 기억해 두세요"
                : "정답"}{" "}
              · {answer}
            </h3>
            <p>
              {name} · {link(p, n)}
            </p>
            {note[6] && pic(note)}
            {!duo && (
              <div className={styles.options}>
                {[false, true].map((ok) => (
                  <button
                    key={String(ok)}
                    aria-pressed={progress[cur.key] === ok}
                    onClick={() => record(ok)}
                  >
                    {ok ? "기억했어요" : "다시 볼래요"}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
        <div className={styles.row}>
          <button disabled={!cursor} onClick={() => turn(-1)}>
            ‹ 이전
          </button>
          <button
            className={styles.action}
            onClick={() => turn(cursor === deck.length - 1 ? -cursor : 1)}
          >
            {cursor === deck.length - 1 ? "처음으로" : "다음 빈칸 →"}
          </button>
        </div>
      </article>
    );
  }
  const pages = Math.ceil(list.length / size);
  const pagination = (
    <div className={styles.row}>
      <button
        disabled={!page}
        onClick={() => {
          setPage(page - 1);
          window.scrollTo(0, 0);
        }}
      >
        ‹ 이전
      </button>
      <span>
        {page + 1} / {pages}
      </span>
      <button
        disabled={page + 1 >= pages}
        onClick={() => {
          setPage(page + 1);
          window.scrollTo(0, 0);
        }}
      >
        다음 ›
      </button>
    </div>
  );
  return (
    <>
      <nav>
        {["전체 요약", "빈칸 도전", "기출 목록"].map((v) => (
          <button
            key={v}
            aria-pressed={mode === v}
            onClick={() => {
              setMode(v);
              reset();
            }}
          >
            {v}
          </button>
        ))}
        {reference && (
          <a href={base + "/notes?view=reference"}>단원별 기본 이론 ↗</a>
        )}
      </nav>
      <p className={styles.caption}>
        기출 {pool.meta.questions.toLocaleString()}문항 중{" "}
        {pool.meta.linked.toLocaleString()}문항 연결 · 발문·지문·선지에 같은
        개념이 여러 번 나와도 한 문항으로 셉니다.{" "}
        {pool.meta.unread > 0
          ? "이미지 " +
            pool.meta.unread.toLocaleString() +
            "건은 문자 자료만으로 확인하기 어려워 원본 문제와 함께 확인하세요. "
          : ""}
        기출 당시 정답과 학습 범위를 기준으로 정리했습니다. 법령·기준은 시험 연도를
        확인하세요.
      </p>
      {mode === "기출 목록" ? (
        <>
          {pool.dates.map(([exam, date], i) => (
            <article key={exam}>
              <a
                href={base + "/exam/" + exam + (history ? "/1?fromPool=1" : "")}
              >
                {date} 기출 풀기 ↗
              </a>
              <div className={styles.refs}>
                {pool.unlinked
                  .filter(([p]) => p === i)
                  .map(([p, n]) => (
                    <a
                      key={n}
                      href={
                        base +
                        "/exam/" +
                        exam +
                        "/" +
                        n +
                        (history ? "?fromPool=1" : "")
                      }
                    >
                      미분류 {n}번
                    </a>
                  ))}
              </div>
            </article>
          ))}
        </>
      ) : (
        <>
          {origin && (
            <div className={styles.row}>
              <strong>
                {pool.dates[origin.p][1]} · {origin.n}번 관련 개념
              </strong>
              <button
                onClick={() => {
                  setOrigin(null);
                  setQuery("");
                  reset();
                }}
              >
                과목 전체 보기
              </button>
            </div>
          )}
          <div className={styles.row}>
            <input
              aria-label="개념 검색"
              placeholder="개념이나 핵심 문장 검색"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                reset();
              }}
            />
            <span>{list.length}개 개념</span>
          </div>
          {mode === "빈칸 도전" ? (
            <>
              <div className={styles.row}>
                <button
                  aria-pressed={duoOnly}
                  disabled={!cards.some((c) => c.note[2])}
                  onClick={() => {
                    reset();
                    setDuoOnly(!duoOnly);
                  }}
                >
                  2지선다만 풀기
                </button>
                <strong>
                  확인{" "}
                  {active.filter((c) => progress[c.key] !== undefined).length} /{" "}
                  {active.length}
                </strong>
              </div>
              {challenge()}
            </>
          ) : !pages ? (
            <p>일치하는 개념이 없습니다.</p>
          ) : (
            <>
              {pagination}
              {list
                .slice(page * size, page * size + size)
                .map(([name, notes, rows]) => {
                  const fact = (note: PoolNote, i: number) => (
                    <div className={styles.fact} key={i}>
                      {pic(note)}
                      {note[6] === "choice" && (
                        <small>원본 선지 문자 인식</small>
                      )}
                      <p>
                        {note[0]}
                        {note[2] && !note[0].includes(note[1]) && (
                          <strong> → {note[1]}</strong>
                        )}
                      </p>
                      {link(note[3], note[4])}
                    </div>
                  );
                  return (
                    <article key={name}>
                      <div className={styles.row}>
                        <h2>{name}</h2>
                        <strong>관련 기출 {rows.length}문항</strong>
                      </div>
                      {notes.slice(0, 2).map(fact)}
                      {notes.length > 2 && (
                        <details>
                          <summary>
                            핵심 문장 {notes.length - 2}개 더 보기
                          </summary>
                          {notes.slice(2).map(fact)}
                        </details>
                      )}
                      {refs(rows)}
                      {cards.some(c=>c.name===name)&&<button
                        onClick={() => {
                          reset();
                          move(cards.findIndex((c) => c.name === name));
                          setMode("빈칸 도전");
                          window.scrollTo(0, 0);
                        }}
                      >
                        이 개념 빈칸 풀기 →
                      </button>}
                    </article>
                  );
                })}
              {pagination}
            </>
          )}
        </>
      )}
    </>
  );
}
