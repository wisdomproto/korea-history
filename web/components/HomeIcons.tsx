const symbols = {
  person: <><circle cx="12" cy="8" r="4"/><path d="M4 21v-1a8 6 0 0 1 16 0v1"/></>,
  quiz: <><rect x="4" y="4" width="16" height="17" rx="3"/><rect x="8" y="2" width="8" height="5" rx="2" fill="var(--button-bg,white)"/><path d="m8 14 3 3 5-6"/></>,
  note: <><path d="M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14"/><path d="m6 10 2 .3m8 0 2-.3"/></>,
  map: <path d="m2 6 7-3 6 3 7-3v15l-7 3-6-3-7 3zM9 3v15m6-12v15"/>,
  grid: <>{[3,14].flatMap(x=>[3,14].map(y=><rect key={x+"-"+y} x={x} y={y} width="7" height="7" rx="2"/>))}</>,
  pencil: <><path d="M14 5H6a3 3 0 0 0-3 3v10a3 3 0 0 0 3 3h10a3 3 0 0 0 3-3v-7"/><path d="m9 15 1-4 9-9 3 3-9 9z"/></>,
  book: <><rect x="4" y="3" width="16" height="18" rx="3"/><path d="M8 3v18m4-13h4m-4 4h3"/></>,
  play: <path d="M7 5.5q0-2 2-1l11 6.5q1.6 1 0 2L9 19.5q-2 1-2-1z" fill="currentColor" stroke="none"/>,
};
export function HomeIcon({name}:{name:keyof typeof symbols}) {
  return <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none">{symbols[name]}</svg>;
}

export function OutlineToggleIcon({open}:{open:boolean}) {
  return <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M9 4v16"/><path d={open?"m16 9-3 3 3 3":"m13 9 3 3-3 3"}/></svg>;
}
export type BuddyTheme = "history" | "civil" | "cert";
export function NotebookBuddy({theme, mood, compact}: {theme?: BuddyTheme; mood?: "win" | "retry"; compact?: boolean}) {
  const win = mood === "win";
  // Keep a landscape slot on the home and account pages and a square slot in quiz results.
  const width = compact || mood ? 126 : theme ? 153 : 175;
  return (
    <svg aria-hidden="true" viewBox={`0 0 ${width} 120`} fill="none">
      <image
        href={win ? "/brand/noti-win.webp" : "/brand/noti.webp"}
        width={width}
        height={120}
        preserveAspectRatio="xMidYMid meet"
      />
    </svg>
  );
}
