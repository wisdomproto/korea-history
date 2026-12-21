import type { Kingdom } from "@/lib/king-study";

// Decorative ink landscapes. The silhouettes are deliberately separate from
// the study materials and historical maps.
function Roof({x, y, size = 1}: {x:number; y:number; size?:number}) {
  return <g transform={`translate(${x} ${y}) scale(${size})`}>
    <path d="M-36 2Q-18 0-10-10L-9-12H9L10-10Q18 0 36 2L32 6Q0 3-32 6Z"/>
    <path d="M-37 0Q-33 3-27 3H27Q33 3 37 0M-11-14Q0-12 11-14" fill="none" stroke="currentColor" strokeWidth="1.4"/>
    <path d="M-29 3H29M-8-9L-18 1M-5-9L-11 1M0-9V1M5-9L11 1M8-9L18 1" stroke="var(--sky)" opacity=".45" strokeWidth=".8"/>
  </g>;
}
function Fortress() {
  return <g>
    <g transform="translate(216 52)">
      <path d="M-23 2H23V20H-23Z" />
      {[-19,-11,-3,5,13].map(x=><rect key={x} x={x} y="5" width="5" height="11" fill="var(--sky)" opacity=".63"/>)}
      <Roof x={0} y={0} size={.96}/>
      <path d="M-12-10V-25H12V-10H8V-20H4V-10H-4V-20H-8V-10Z"/>
      <Roof x={0} y={-24} size={.65}/>
      <path d="M-30 17H30L35 32H-35Z"/>
      <path d="M-32 22H32M-14 17V22M16 17V22M-31 26H31" stroke="var(--sky)" opacity=".44" fill="none"/>
    </g>
    <path d="M130 93L130 85L138 82V76L145 73V80L152 77V71L159 69V73L168 71V65L176 64V69L186 66V62H190V91ZM246 61L250 63V68L260 70V64L267 67V72L278 74V68L286 70V76L299 79V73L307 75V94H245Z"/>
    <path d="M129 88Q166 74 187 73M245 73L305 85" stroke="var(--sky)" fill="none" opacity=".64"/>
    {[177,256].map(x=><g key={x} transform={`translate(${x},40)`}>
      <path d="M0 30V-9" stroke="currentColor" strokeWidth="1.5"/><path d="M0-7Q8-10 15-4L11 0L16 4Q9 0 0 3Z"/>
    </g>)}
  </g>;
}
function Pagoda() {
  return <g transform="translate(223 0)">
    <path d="M-4 19L0 5L4 19M-29 78H29V81H-29ZM-33 82H33V85H-33Z"/>
    {[0,1,2,3,4].map(i=><g key={i} transform={`translate(0 ${17+i*11+i*i*.57}) scale(${.45+i*.12})`}>
      <path d="M-17 1H17V13H-17Z"/>
      <path d="M-11 4H-6V12H-11ZM-3 4H3V12H-3ZM6 4H11V12H6Z" fill="var(--sky)" opacity=".65"/>
      <path d="M-28 -3Q-13 0-9-7H9Q13 0 28-3L23 2H-23Z"/>
    </g>)}
    <g transform="translate(50 68) scale(.58)"><path d="M-26 3H26V22H-26Z"/><Roof x={0} y={0}/></g>
    <path d="M-75 84Q-50 74 0 85Q34 79 92 81V90H-75Z"/>
    <path d="M-120 89H87M-69 93H22" fill="none" stroke="var(--sky)" strokeWidth="1.5" opacity=".65"/>
  </g>;
}
function Observatory() {
  return <g transform="translate(216 0)">
    <path d="M-29 81H29V88H-29ZM-19 14H19V19H-19ZM-17 20H17Q14 52 26 80H-26Q-14 52-17 20Z"/>
    <path d="M-20 16H20M-29 84H29M0 12V20" stroke="var(--sky)" opacity=".6"/>
    {Array.from({length:13},(_,i)=>{
      const w = 16 + Math.pow(i/12, 2.6)*8;
      return <path key={i} d={`M${-w} ${22+i*4.6}h${2*w} m${-w+(i%2?5:0)} 0v4.5m-11-4.5v4.5m22-4.5v4.5`} strokeWidth=".9" stroke="var(--sky)" opacity=".55" fill="none"/>;
    })}
    <rect x="-5.5" y="40" width="11" height="12" stroke="currentColor" strokeWidth="2" fill="var(--sky)"/>
    <path d="M-95 90Q-71 56-36 83L-2 90M27 90Q59 42 105 75V91Z"/>
    <path d="M-4 22Q-6 66-15 80H25Q15 55 17 20Z" opacity=".17"/>
    <path d="M-61 25l5 8 19 3 11-11M37 32l12-8 15 13 9-3" stroke="currentColor" strokeWidth=".7" opacity=".54" fill="none"/>
    {[[37,32],[49,24],[64,37],[73,34],[-61,25],[-56,33],[-37,36],[-26,25]].map(([x,y])=><circle key={x} cx={x} cy={y} r="1.6"/>)}
  </g>;
}

export default function KingdomArt({country}: {country:Kingdom}) {
  return <svg aria-hidden="true" viewBox="0 0 310 96" preserveAspectRatio="xMaxYMax meet" fill="currentColor">
    <circle cx={country==="백제"?166:261} cy="29" r="17" fill="var(--sun)"/>
    <path d="M92 66L144 32L163 44L180 34L227 63L287 20L301 32L310 27V99H92Z" opacity=".11"/>
    <path d="M90 83Q135 57 163 49L190 70L216 48L233 58L267 37L279 49Q298 32 310 43V100H90Z" opacity=".18"/>
    <path d="M22 92Q70 74 107 79Q133 78 169 58Q196 67 227 66Q270 72 310 51V100H22Z" opacity=".25"/>
    <path d="M91 57h38m-26-5h37m109-23h48m-39 5h28M134 18h43" stroke="var(--sky)" strokeWidth="2" opacity=".84"/>
    {country!=="신라" && <path d="M146 32q7-2 10 3q1-6 9-7m-41 14q6-2 9 2q1-5 9-6" stroke="currentColor" fill="none" strokeWidth="1.4"/>}
    {country==="고구려"?<Fortress/>:country==="백제"?<Pagoda/>:<Observatory/>}
    <path d="M0 95C68 94 73 80 125 85S173 81 197 86Q241 94 258 82T315 80V100H0Z" opacity=".8"/>
    <path d="M47 98Q92 93 109 88T184 92T253 90T310 86V98Z"/>
    {[124,136,150,278,287,298,306].map((x,i)=><g key={x} transform={`translate(${x} ${91-i}) scale(${.45+i%3*.14})`}>
      <path d="M0-38L-8-23H-5L-12-14H-7L-14-4H-2V2H2V-4H13L6-14H11L5-23H8Z"/>
    </g>)}
  </svg>;
}
