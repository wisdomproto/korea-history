"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import styles from "./reader.module.css";

const pages = [
  {
    title: "견내량에 닿다",
    image: "lookout.webp",
    alt: "조선 수군의 배에서 좁은 물길을 살피는 지휘관",
    narration: "1592년, 임진왜란이 한창이던 때. 와키자카 야스하루의 함대가 견내량에 머물고 있다는 소식이 조선 수군에 전해졌다.",
    dialogue: "물길이 좁고 암초도 많다. 넓은 바다로 끌어내자.",
    speaker: "이순신",
    stage: 0,
  },
  {
    title: "넓은 바다로",
    image: "lure.webp",
    alt: "좁은 해협을 지나 넓은 바다로 향하는 조선 전선",
    narration: "조선 전선이 다가갔다가 물러났다. 일본 함대가 뒤를 쫓자, 조선 수군은 한산도 앞바다에서 뱃머리를 돌렸다.",
    dialogue: "신호에 맞춰 뱃머리를 돌려라!",
    speaker: "조선 수군 지휘관",
    stage: 1,
  },
  {
    title: "학의 날개를 펼치다",
    image: "formation.webp",
    alt: "한산도 앞바다에 날개처럼 펼쳐진 조선 수군의 전선",
    narration: "조선 수군의 양쪽 날개가 일본 함대를 감싸듯 펼쳐졌다. 학익진을 펼친 조선 수군은 화포와 화살로 공격해 승리했다.",
    dialogue: "양쪽에서 전선을 펼쳐라!",
    speaker: "조선 수군 지휘관",
    stage: 2,
  },
];

const stages = [
  { title: "대치", place: "견내량", detail: "좁은 해협과 암초 때문에 판옥선이 움직이기 어려웠어요.", view: "250 0 390 320" },
  { title: "유인", place: "견내량 → 한산도 앞바다", detail: "조선 전선이 물러나며 일본 함대를 넓은 바다로 끌어냈어요.", view: "105 0 535 410" },
  { title: "학익진", place: "한산도 앞바다", detail: "조선 수군이 양쪽 날개를 펼쳐 일본 함대를 감싸듯 공격했어요.", view: "70 115 530 405" },
  { title: "승리", place: "한산도 앞바다", detail: "조선 수군이 승리해 남해에서 일본 수군의 활동을 막는 데 기여했어요.", view: "0 0 640 490" },
];

const fleets = [
  { joseon: [[365, 188], [342, 204]], japan: [[427, 122], [448, 101]], route: "" },
  { joseon: [[297, 267], [265, 289]], japan: [[369, 194], [395, 167]], route: "M431 119 Q399 209 293 271" },
  { joseon: [[164, 244], [189, 281], [229, 310], [278, 321], [328, 310], [370, 281], [397, 243]], japan: [[261, 228], [286, 245], [310, 222]], route: "" },
  { joseon: [[207, 235], [244, 280], [295, 281], [340, 239]], japan: [], route: "" },
];

function BattleMap({ stageIndex }: { stageIndex: number }) {
  const stage = stages[stageIndex];
  const fleet = fleets[stageIndex];

  return (
    <svg className={styles.map} viewBox={stage.view} role="img" aria-label={`${stage.title}: ${stage.place}. ${stage.detail}`}>
      <defs>
        <pattern id="sea-grid" width="26" height="26" patternUnits="userSpaceOnUse">
          <path d="M26 0H0V26" fill="none" stroke="#9fbfc2" strokeOpacity=".13" />
        </pattern>
        <marker id="fleet-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto">
          <path d="M0 0 10 5 0 10Z" fill="#f4cc80" />
        </marker>
      </defs>
      <path d="M0 0H640V520H0Z" fill="#163a46" />
      <path d="M0 0H640V520H0Z" fill="url(#sea-grid)" />
      <g fill="#506754" stroke="#aec192" strokeWidth="2" strokeLinejoin="round">
        <path d="M0 0H455L446 39 424 59 412 99 381 110 359 143 324 151 304 130 273 153 249 139 225 171 190 154 164 178 125 162 99 189 57 184 46 217 0 226Z" />
        <path d="M488 0H640V325L605 303 583 273 552 263 553 236 519 220 527 190 490 175 499 146 475 132 482 109 453 83 478 54Z" />
        <path d="M111 375 161 347 202 362 244 353 272 386 313 393 328 426 306 448 311 487 276 520H116L116 470 94 441 126 420Z" />
        <path d="M445 328 458 317 480 328 476 346 452 350Z M66 302 77 292 103 299 100 315 80 322Z" />
      </g>
      <g fill="none" stroke="#c2cb9e" strokeOpacity=".21" strokeWidth="2">
        <path d="M5 153 86 137 114 111 166 125 202 95 265 104 309 79 361 82 400 34M4 133 76 116 109 88 157 99 195 67 261 80 303 53 356 60 386 25M515 13 501 62 522 100 513 127 549 157 542 192 578 208 589 245 635 272M137 429 161 393 192 390 226 379 258 415 283 428 275 468 286 496" />
      </g>
      <g className={styles.mapLabels} fill="#f5e9cb">
        <text x="308" y="74">통영</text>
        <text x="520" y="150">거제도</text>
        <text x="187" y="431">한산도</text>
        <text x="424" y="160">견내량</text>
        <text x="273" y="350" textAnchor="middle">한산도 앞바다</text>
      </g>
      {fleet.route && <path d={fleet.route} stroke="#f4cc80" strokeWidth="4" strokeDasharray="7 8" fill="none" markerEnd="url(#fleet-arrow)" />}
      {stageIndex === 2 && <path d="M164 244Q219 390 397 243" stroke="#66e4d4" strokeWidth="3" strokeDasharray="6 6" fill="none" />}
      {fleet.joseon.map(([x, y]) => <circle key={x} cx={x} cy={y} r="8" fill="#66e4d4" stroke="#102d34" strokeWidth="2" />)}
      {fleet.japan.map(([x, y]) => <rect key={x} x={x - 7} y={y - 7} width="14" height="14" rx="2" fill="#ff9b84" stroke="#492a2a" strokeWidth="2" transform={`rotate(45 ${x} ${y})`} />)}
    </svg>
  );
}

export default function HansandoReader() {
  const [pageIndex, setPageIndex] = useState(0);
  const [stageIndex, setStageIndex] = useState(0);
  const page = pages[pageIndex];
  const stage = stages[stageIndex];

  function turnPage(index: number) {
    setPageIndex(index);
    setStageIndex(pages[index].stage);
  }

  return (
    <main className={styles.reader}>
      <header className={styles.intro}>
        <p className={styles.eyebrow}>한국사 학습 만화 · 임진왜란</p>
        <h1>한산도 대첩</h1>
        <p>견내량의 좁은 물길에서 한산도 앞바다까지. 만화와 지도로 전투를 따라가 보세요.</p>
      </header>
      <div className={styles.spread}>
        <section className={styles.comic} aria-label="만화">
          <nav className={styles.pages} aria-label="만화 페이지">
            {pages.map(({ title }, index) => (
              <button key={title} type="button" aria-current={index === pageIndex ? "page" : undefined} onClick={() => turnPage(index)}>
                <span>{index + 1}</span> {title}
              </button>
            ))}
          </nav>
          <div className={styles.panel}>
            <Image src={`/comics/hansando/${page.image}`} alt={page.alt} fill sizes="(max-width: 760px) 100vw, 560px" priority={pageIndex === 0} />
            <div className={styles.bubble}>
              <span>{page.speaker}</span>
              <p>“{page.dialogue}”</p>
            </div>
          </div>
          <div className={styles.caption} aria-live="polite">
            <h2>{page.title}</h2>
            <p>{page.narration}</p>
          </div>
          <div className={styles.pagination}>
            <button type="button" disabled={pageIndex === 0} onClick={() => turnPage(pageIndex - 1)}>← 이전 페이지</button>
            <span>{pageIndex + 1} / {pages.length}</span>
            <button type="button" disabled={pageIndex === pages.length - 1} onClick={() => turnPage(pageIndex + 1)}>다음 페이지 →</button>
          </div>
          <a className={styles.mapJump} href="#hansan-map">이 장면의 지도 보기 ↓</a>
        </section>
        <section id="hansan-map" className={styles.battle} aria-labelledby="battle-title">
          <div className={styles.battleHeader}>
            <h2 id="battle-title">전장 지도</h2>
            <span>1592년 · 남해</span>
          </div>
          <BattleMap stageIndex={stageIndex} />
          <div className={styles.legend}>
            <span><i /> 조선 수군</span><span><i /> 일본 수군</span>
            <span>해안선·이동 경로 개략도</span>
          </div>
          <div className={styles.stages} role="group" aria-label="전투 단계">
            {stages.map(({ title }, index) => (
              <button key={title} type="button" aria-pressed={index === stageIndex} onClick={() => setStageIndex(index)}>
                <span>{index + 1}</span> {title}
              </button>
            ))}
          </div>
          <div className={styles.stageDetail} aria-live="polite">
            <h3>{stage.place}</h3>
            <p>{stage.detail}</p>
          </div>
        </section>
      </div>
      <section className={styles.review} aria-labelledby="review-title">
        <h2 id="review-title">한능검으로 복습하기</h2>
        <div>
          <Link href="/notes/s3-08"><span>요약노트</span>임진왜란과 정유재란 <b aria-hidden="true">↗</b></Link>
          <Link href="/exam/45/24"><span>한능검 심화 기출</span>제45회 24번 풀기 <b aria-hidden="true">↗</b></Link>
        </div>
      </section>
      <p className={styles.source}>만화의 대사는 학습용으로 재구성했습니다. <a href="https://contents.history.go.kr/front/hm/print.do?levelId=hm_079_0040&tabId=01&treeId=020105&whereStr=">사료로 본 한국사 · 이순신과 한산도 대첩</a></p>
    </main>
  );
}
