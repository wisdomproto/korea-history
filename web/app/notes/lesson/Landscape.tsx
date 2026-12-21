// Decorative scenery only. Buildings and boats are not reconstructions of the events.
export default function Landscape({variant}:{variant:number}) {
  return <svg viewBox="0 0 270 92" aria-hidden="true" fill="currentColor">
    <circle cx={variant===1?212:185} cy={variant===2?44:31} r="21" fill="var(--sun)"/>
    <path d="M71 65 103 52l15 2 24-14 12 2 20-11 20 12 10-2 41 26H71Z" opacity=".11"/>
    <path d="M90 70q26-4 38-13l12-2 14-8 21 6 13-6 16 2 19-10 10 1 13-11 14-2 10-5v52H90Z" opacity=".19"/>
    <path d="M60 75q48-3 65-12l29 3 26-7 22 6 31-9 37-4v27H80Z" opacity=".26"/>
    <path d="M55 78h215v14H55Z" opacity=".08"/>
    <path d="M52 83h101m20 5h47m-122 2h20m9-11h74" stroke="var(--sky)" strokeWidth="2"/>
    {variant===0 && <>
      <path d="m96 91 28-8 20-1 12-3 16 4h20l19-5 11-5 19 2 29-8v25H96Z" opacity=".74"/>
      <path d="M193 80q16-3 25-11t27-3l25-15v41h-77Z"/>
      <path d="M233 69q0-19-6-35l5 3 4 19 10-13-9 18 1 11Zm20-7 1-25-8-16 10 12 6-12-5 17 1 28Z"/>
      <path d="M209 36q1-5 9-6 4-6 10-5 10-1 11 6 9 0 8 7h-38ZM233 25q0-6 9-7 1-7 12-7 8-4 13 2h3v13ZM241 46q0-5 8-7 3-5 12-6l9 1v14Z"/>
    </>}
    {variant===1 && <>
      <path d="M206 92q20-8 26-9l7-5 14-1 17-9v24Z" opacity=".8"/>
      <path d="M154 74q28 5 64-2l-8 8h-48ZM188 35h2v41h-2Z"/>
      <path d="M186 40q-17 11-21 29h21Zm6 6v22h14q-2-14-14-22Z" fill="var(--paper)" stroke="currentColor"/>
      <path d="M166 63h19m-15-7h15m8 7h10m-20 21h20m-45 5h32" stroke="currentColor" opacity=".5"/>
    </>}
    {variant===2 && <>
      <path d="M56 92q31-10 76-8l15-3 29 1 25-7 14 1 20-5 35-2v24Z" opacity=".55"/>
      <path d="M147 92q17-7 35-8l22-4 20-3 46-4v19Z"/>
      <path d="M186 75h65v5h-65ZM193 54h4v22h-4Zm16 0h3v22h-3Zm16 0h3v22h-3Zm15 0h4v22h-4Z"/>
      <path d="M177 47q14 2 27-12h29q11 13 27 12l-7 7h-69Zm12-15q18 6 30-3 12 9 29 3l-8 6h-42Z"/>
      <path d="M190 56h57m-60 13h63m-56 3h50" stroke="currentColor" strokeWidth="2"/>
    </>}
    <path d="m117 32 6 2 6-4m2-5 4 1 4-3m-15 17 4 1 4-3" fill="none" stroke="currentColor" strokeWidth="1.5" opacity=".65"/>
  </svg>;
}
