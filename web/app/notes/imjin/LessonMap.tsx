"use client";

import { useEffect, useRef, useState } from "react";
import { IMJIN_EVENTS, type ImjinEvent } from "@/lib/imjin";
import { MAP_WIDTH, MAP_HEIGHT, mapProject } from "@/lib/history-map";
import { StrategyToken } from "../atlas/StrategyMapSymbols";
import styles from "./lesson.module.css";

type View = { x: number; y: number; width: number };
const RATIO = 1.44;
const KOREA: View = { x: 0, y: 365, width: MAP_WIDTH };
const SOUTH: View = { x: 550, y: 1134, width: 540 };
const MIN_WIDTH = 155;
const POSITION_KEY = "gcnote.imjin.camera.v1";
const STYLE_KEY = "gcnote.history-map-style";
const directions: Record<string, string> = {
  imjin: styles.above, hansan: styles.below, noryang: styles.left, myeongnyang: styles.left,
};
const clamp = (val: number, end: number) => Math.max(0, Math.min(val, end));
function bounded(view: View): View {
  const width = Math.max(MIN_WIDTH, Math.min(MAP_WIDTH, view.width));
  return { x: clamp(view.x, MAP_WIDTH - width), y: clamp(view.y, MAP_HEIGHT - width / RATIO), width };
}

interface Props {
  event: ImjinEvent;
  onSelect: (event: ImjinEvent) => void;
}

export default function LessonMap({ event, onSelect }: Props) {
  const positionKey = POSITION_KEY + ":" + event.id;
  const national = event.id === "pyongyang-recovery" || event.id === "imjin";
  const [view, setView] = useState(national ? KOREA : SOUTH);
  const [flat, setFlat] = useState(false);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const stage = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; y: number; view: View } | null>(null);

  useEffect(() => {
    try {
      setFlat(localStorage.getItem(STYLE_KEY) === "flat");
      const saved = JSON.parse(sessionStorage.getItem(positionKey) ?? "null");
      if (saved && [saved.x, saved.y, saved.width].every(Number.isFinite)) {
        setView(bounded(saved));
      }
    } catch {}
    setReady(true);
  }, [positionKey]);

  useEffect(() => {
    if (!ready) return;
    const save = () => {
      try { sessionStorage.setItem(positionKey, JSON.stringify(view)); } catch {}
    };
    const timer = setTimeout(save, 120);
    window.addEventListener("pagehide", save);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("pagehide", save);
    };
  }, [positionKey, view, ready]);

  function zoom(factor: number, rx = 0.5, ry = 0.5) {
    setView(old => {
      const width = Math.min(MAP_WIDTH, Math.max(MIN_WIDTH, old.width * factor));
      return bounded({ x: old.x + (old.width - width) * rx, y: old.y + (old.width - width) * ry / RATIO, width });
    });
  }
  useEffect(() => {
    const target = stage.current!;
    const wheel = (e: WheelEvent) => {
      if (e.ctrlKey || e.metaKey) return;
      e.preventDefault();
      const rect = target.getBoundingClientRect();
      zoom(e.deltaY < 0 ? 0.83 : 1.2, (e.clientX - rect.left) / rect.width, (e.clientY - rect.top) / rect.height);
    };
    target.addEventListener("wheel", wheel, { passive: false });
    return () => target.removeEventListener("wheel", wheel);
  }, []);

  const wide = view.width > 680;
  const early = event.year === 1592;
  const height = view.width / RATIO;
  const topLeft = ([x, y]: [number, number]) => ({
    left: ((x - view.x) * 100 / view.width) + "%",
    top: ((y - view.y) * 100 / height) + "%",
  });
  const [x, y] = mapProject(event.place);
  function locate() {
    setView(bounded({ x: x - 152, y: y - 152 / RATIO, width: 304 }));
  }
  function changeMode() {
    setFailed(false);
    setFlat(!flat);
    try { localStorage.setItem(STYLE_KEY, flat ? "terrain" : "flat"); } catch {}
  }

  return <figure className={styles.map}>
    <div ref={stage} role="group" aria-label="사건 위치 지도. 방향키로 이동하고 더하기와 빼기로 확대하거나 축소합니다."
      className={styles.stage} tabIndex={0}
      onPointerDown={e => {
        if (!e.isPrimary || e.button !== 0 || (e.target as Element).closest("button")) return;
        drag.current = { x: e.clientX, y: e.clientY, view };
        e.currentTarget.setPointerCapture(e.pointerId);
      }}
      onPointerMove={e => {
        const start = drag.current;
        if (!start || !e.isPrimary) return;
        const scale = start.view.width / e.currentTarget.clientWidth;
        setView(bounded({ ...start.view, x: start.view.x + (start.x - e.clientX) * scale, y: start.view.y + (start.y - e.clientY) * scale }));
      }}
      onLostPointerCapture={() => { drag.current = null; }}
      onKeyDown={e => {
        if (e.target !== e.currentTarget) return;
        const step = view.width / 10;
        if (e.key === "+" || e.key === "=") zoom(.75);
        else if (e.key === "-") zoom(1.35);
        else if (e.key === "ArrowLeft") setView(bounded({ ...view, x: view.x - step }));
        else if (e.key === "ArrowRight") setView(bounded({ ...view, x: view.x + step }));
        else if (e.key === "ArrowUp") setView(bounded({ ...view, y: view.y - step }));
        else if (e.key === "ArrowDown") setView(bounded({ ...view, y: view.y + step }));
        else return;
        e.preventDefault();
      }}>
      <svg className={styles.raster} viewBox={[view.x, view.y, view.width, height].join(" ")} aria-hidden="true">
        <image href={flat ? "/history-map/east-asia-strategy.webp" : "/history-map/east-asia-relief.webp"}
          width={MAP_WIDTH} height={MAP_HEIGHT} onError={() => setFailed(true)} />
        {flat && <image href="/history-map/east-asia-strategy-coast.png" width={MAP_WIDTH} height={MAP_HEIGHT} />}
        {wide && early && IMJIN_EVENTS[0].routes?.map((route, i) => {
          const color = i === 0 ? "#ac3d2b" : "#144c71";
          const width = view.width / 110;
          return <g key={route.label}>
            <defs><marker id={"lesson-arrow-" + i} markerWidth="4" markerHeight="4" orient="auto" refX="3.8" refY="2">
              <path d="M0 0L4 2L0 4L1 2Z" fill={color}/>
            </marker></defs>
            <polyline points={route.points.map(p => mapProject(p).join(",")).join(" ")}
              stroke={color} strokeWidth={width} strokeLinejoin="round" strokeDasharray={i ? width * 1.6 : undefined}
              markerEnd={"url(#lesson-arrow-" + i + ")"} fill="none" />
          </g>;
        })}
      </svg>
      {wide && <span className={styles.city} style={topLeft(mapProject({ lon: 126.98, lat: 37.57 }))}>한양</span>}
      {wide && early && <span className={styles.city} style={topLeft(mapProject({ lon: 124.54, lat: 40.2 }))}>의주</span>}
      {IMJIN_EVENTS.map(item => {
        const active = event.id === item.id;
        const north = item.id === "pyongyang-recovery";
        if (wide && !north && item.id !== (event.id === "pyongyang-recovery" ? "imjin" : event.id)) return null;
        const point = mapProject(item.place);
        const rx = (point[0] - view.x) / view.width, ry = (point[1] - view.y) / height;
        if (rx < 0 || rx > 1 || ry < 0 || ry > 1) return null;
        let direction = wide ? (north ? styles.left : styles.right) : directions[item.id] ?? styles.right;
        if (rx < .24 && direction === styles.left) direction = styles.right;
        if (rx > .76 && direction === styles.right) direction = styles.left;
        if (ry < .17 && direction === styles.above) direction = styles.below;
        if (ry > .83 && direction === styles.below) direction = styles.above;
        return <button key={item.id} className={[styles.pin, direction].join(" ")} style={topLeft(point)}
          aria-label={item.place.label + " · " + item.title} aria-pressed={active} onClick={() => onSelect(item)}>
          <span className={styles.dot}>
            {flat && <svg viewBox="-23 -23 46 46" aria-hidden="true">
              <StrategyToken x={0} y={0} size={1} kind={north || item.id === "imjin" ? "전쟁·외교" : "해전"} color={active ? "#ffd580" : "#d8eadd"} active={active} />
            </svg>}
          </span>
          <span className={styles.pinName}>{item.marker}</span>
        </button>;
      })}
      <span className={styles.compass} aria-hidden="true">N</span>
      <div className={styles.mapTools}>
        <button aria-label="지도 확대" disabled={view.width <= MIN_WIDTH} onClick={() => zoom(.72)}>＋</button>
        <button aria-label="지도 축소" disabled={view.width >= MAP_WIDTH} onClick={() => zoom(1.4)}>−</button>
        <button aria-label="선택 장소로 이동" onClick={locate}>◎</button>
      </div>
      {wide && early && <div className={styles.legend}><span>일본군 북상</span><span>선조 피란</span></div>}
      {failed && <button className={styles.mapError} onClick={changeMode}>지도 로드 실패 · 다른 지도로 보기</button>}
    </div>
    <figcaption className={styles.mapFooter}>
      <button onClick={() => setView(wide ? SOUTH : KOREA)}>{wide ? "남해안 확대" : "한반도 전체"}</button>
      <button onClick={changeMode}>{flat ? "실제 지형" : "2D 일러스트"}</button>
      <a href="https://registry.opendata.aws/terrain-tiles/" target="_blank" rel="noreferrer">현재 해안선 · Mapzen</a>
    </figcaption>
  </figure>;
}
