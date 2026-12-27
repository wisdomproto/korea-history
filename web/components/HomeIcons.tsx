const symbols = {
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
export function NotebookBuddy({theme, mood}: {theme?: BuddyTheme; mood?: "win" | "retry"}) {
  const cover = theme === "civil" ? "#aa8cff" : theme === "cert" ? "#44dabe" : "#558aff";
  return <svg aria-hidden="true" viewBox={mood ? "58 -12 148 129" : theme ? "35 -23 185 141" : "0 0 222 118"} fill="none" strokeLinecap="round" strokeLinejoin="round">
    <ellipse cx="123" cy="109" rx="69" ry="5" fill="#dae5fd"/>
    <path d="M23 78q-19 8-11 17c8 8 31-28 35-12s-18 11-14 3q8-15 33-12" stroke="#90adf5" strokeWidth="2.5" strokeDasharray="4 6"/>
    <path d="m50 13 3 9 9 3-9 3-3 9-3-9-9-3 9-3zm150 58 2 7 7 2-7 2-2 7-2-7-7-2 7-2z" fill="#ffc044"/>
    <path d="m72 49-11-3m12 12H53m19 7-6 1" stroke="#6698ff" strokeWidth="3"/>
    <g stroke="#203d80" strokeWidth="5">
      <path d="m117 85-11 14-14-8m49-5 12 12 14-9"/>
      <path d="M97 64Q76 80 73 70m87-18q15 13 23 2"/>
    </g>
    <g transform="rotate(-10 128 50)">
      <rect x="93" y="18" width="71" height="77" rx="12" fill="#3259cf" stroke="#203d80" strokeWidth="3"/>
      <rect x="92" y="14" width="71" height="76" rx="10" fill="#fff" stroke="#203d80" strokeWidth="3"/>
      <rect x="90" y="10" width="72" height="75" rx="10" fill={cover} stroke="#203d80" strokeWidth="3"/>
      <path d="M105 13v69" stroke="#396ee8" strokeWidth="2"/>
      <path d="M137 11v19l7-4 7 4V11" fill="#ffda65" stroke="#203d80" strokeWidth="2.5"/>
      {[23,39,55,71].map(y=><g key={y}><circle cx="97" cy={y} r="4" fill="#203d80"/><path d={`M96 ${y}h-11`} stroke="#203d80" strokeWidth="7"/><path d={`M96 ${y}h-11`} stroke="#fff" strokeWidth="3"/></g>)}
      <ellipse cx="117" cy="56" rx="6" ry="3.5" fill="#ffb1a9"/>
      <ellipse cx="151" cy="56" rx="6" ry="3.5" fill="#ffb1a9"/>
      <path d={mood === "win" ? "M117 49q5-11 10 0m12 0q5-11 10 0" : "M122 44v5m22-5v5"} stroke="#112967" strokeWidth="5"/>
      <path d={mood === "retry" ? "M128 60q6-7 12 0" : "M128 55q6 10 12 0"} stroke="#112967" strokeWidth="3.5"/>
      {mood === "retry" && <path d="M152 31q-11 13 0 13t0-13" fill="white"/>}
      {mood === "win" && <path d="M105 7l-5-21 14 9 10-12 9 13 14-8-6 19z" fill="#ffd458" stroke="#203d80" strokeWidth="3"/>}
      {theme === "history" && <g fill="#233a68"><path d="M100 11l6-22h37l6 22Z"/><ellipse cx="124" cy="11" rx="43" ry="6"/><path d="M105 3h40" stroke="#65c6eb" strokeWidth="3"/></g>}
      {theme === "civil" && <g stroke="#203d80" strokeWidth="2.8"><circle cx="122" cy="47" r="10"/><circle cx="145" cy="47" r="10"/><path d="M132 47h3m-23 0-7-4M120 81l6-9 6 9-6 10Z" fill="#ff9682"/></g>}
      {theme === "cert" && <g stroke="#203d80" strokeWidth="2.6" fill="#ffcb52"><path d="M99 11a27 27 0 0 1 54 0Z"/><rect x="120" y="-18" width="12" height="26" rx="5"/><rect x="93" y="6" width="66" height="9" rx="4"/></g>}
    </g>
    <g transform="rotate(28 185 53)" stroke="#203d80" strokeWidth="2.6">
      <rect x="178" y="8" width="14" height="65" rx="5" fill="#ff989c"/>
      <path d="M178 22h14v48l-7 14-7-14z" fill="#ffdb6b"/>
      <path d="M178 70h14l-7 14z" fill="#fff1d8"/>
      <path d="M183 79h4l-2 5z" fill="#203d80"/>
      <path d="M178 18h14v7h-14z" fill="white"/>
    </g>
    <g fill="white" stroke="#203d80" strokeWidth="2.6">
      <path d="M68 65q6-4 11 2t-1 10q-10 4-13-5-2-6 3-7z"/>
      <path d="M178 49q3-5 6-1 7-1 7 6 1 9-10 8-8-1-3-13z"/>
    </g>
  </svg>;
}
