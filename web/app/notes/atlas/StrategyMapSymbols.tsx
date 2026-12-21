import type { HistoryTopic } from "@/lib/history-events";

export function StrategyCity({ x, y, size, capital }: {x:number;y:number;size:number;capital:boolean}) {
  return <g transform={`translate(${x} ${y}) scale(${size})`} aria-hidden="true" pointerEvents="none">
    <ellipse cx="0" cy="8" rx="15" ry="6" fill="#22332a" opacity=".25" />
    <g stroke="#433e30" strokeWidth="1.5" strokeLinejoin="round">
      {capital ? <>
        <path d="M-14 8V-4H-9V-9H-4V-4H4V-9H9V-4H14V8Z" fill="#dfc491"/>
        <path d="M-18 -5L-10 -12L-2 -5ZM2 -5L10 -12L18 -5Z" fill="#80543d"/>
        <path d="M-8 8V-10H8V8Z" fill="#eee0b6"/>
        <path d="M-12 -10L0 -20L12 -10L8 -8H-8Z" fill="#93513e"/>
        <path d="M-3 8V1Q0 -4 3 1V8" fill="#604b35"/>
        <path d="M0 -20V-26L8 -23L0 -20" fill="#d4af59"/>
      </> : <>
        <path d="M-9 7V-4H9V7Z" fill="#e5c795"/>
        <path d="M-13 -4L0 -14L13 -4L9 -2H-9Z" fill="#936043"/>
        <path d="M-3 7V0H3V7" fill="#654a35"/>
      </>}
    </g>
  </g>;
}

export function StrategyToken({ x, y, size, color, kind, active=false }: {x:number;y:number;size:number;color:string;kind:HistoryTopic|"진격"|"의병"|"조정"|"분조"|"해전";active?:boolean}) {
  return <g transform={`translate(${x} ${y}) scale(${size})`} aria-hidden="true" pointerEvents="none">
    <ellipse cx="0" cy="11" rx="13" ry="5" fill="#152a29" opacity=".32" />
    <path d="M-14 -10Q0 -17 14 -10V5Q14 12 0 19Q-14 12 -14 5Z" fill="#263a35" stroke={active?"#ffdf88":"#e6d5a9"} strokeWidth={active?2.4:1.5}/>
    <path d="M-10 -8Q0 -13 10 -8V4Q10 10 0 14Q-10 10 -10 4Z" fill={color}/>
    <g stroke="#28362f" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" fill="none">
      {kind==="해전" ? <><path d="M-7 6H8L4 10H-3ZM0 5V-9L7 2H0L-6 2Z"/></> :
        kind==="전쟁·외교"||kind==="진격"||kind==="의병" ? <><path d="M-7 -6L7 8M7 -6L-7 8M-6 3L-1 8M1 8L6 3"/><path d="M-7 -6L-3 -5M7 -6L3 -5"/></> :
        kind==="정치·제도"||kind==="조정"||kind==="분조" ? <><path d="M-7 1L-5 -7L0 -2L5 -7L7 1ZM-6 5H6"/></> :
        kind==="문화" ? <><path d="M0 8V-5M-8 -6Q-2 -8 0 -5Q3 -8 8 -6V6Q3 4 0 8Q-3 4 -8 6Z"/></> : <><path d="M-6 7V-3H6V7ZM-8 -3L0 -9L8 -3Z"/></>}
    </g>
  </g>;
}
