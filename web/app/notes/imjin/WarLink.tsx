export default function WarLink(){
  return <a href="/imjin/war.html" className="my-2 flex items-center gap-3 rounded-xl px-4 py-3 text-sm no-underline shadow-sm"
    style={{background:"linear-gradient(95deg,#08242e 12%,#123b43e6 60%,#0a263482),url(/history-map/east-asia-strategy.webp) center 65% / cover",color:"#fff3d6"}}>
    <span aria-hidden="true" className="grid size-9 shrink-0 place-items-center rounded-full bg-[#ffcf82] text-[#12323a]">▶</span>
    <strong className="flex-1">임진왜란 7년 전쟁 <span className="hidden sm:inline">· 부산진에서 노량까지</span></strong>
    <span className="font-bold text-[#ffdf9c]">90초 전황 지도 →</span>
  </a>
}
