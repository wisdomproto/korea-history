import styles from "./study-visual.module.css";

export type IndustrialSafetyKind = "nip" | "press" | "relief" | "ventilation";
export function IndustrialSafetyStructure({kind}: { kind: IndustrialSafetyKind }) {
  return <svg className={styles.circuit} viewBox="0 0 420 178" role="img" aria-label="산업안전 설비 학습 구조도">
    <g stroke="#254768" strokeWidth="2" fill="none" strokeLinejoin="round" strokeLinecap="round">
      {kind === "nip" && <>
        <rect x="45" y="29" width="330" height="124" rx="8" stroke="#0c8492" strokeDasharray="5 4" fill="#e4f1ec"/>
        <circle cx="163" cy="89" r="45" fill="#b5c9d0"/>
        <circle cx="253" cy="89" r="45" fill="#b5c9d0"/>
        <path d="M133 62A40 40 0 0 1 190 61l-10-2m10 2-3-10M283 62A40 40 0 0 0 226 61l3-10m-3 10 10-2" stroke="#a76537" strokeWidth="3"/>
        <path d="M208 50V83m-5-7 5 7 5-7" stroke="#c44c36" strokeWidth="3"/>
        <text x="210" y="17">방호 울 또는 덮개</text><text x="163" y="89">회전체</text><text x="253" y="89">회전체</text><text x="210" y="145">접촉부의 물림 위험</text><text x="210" y="169">회전체 접촉 구역 접근 방지</text>
      </>}
      {kind === "press" && <>
        <path d="M72 145V22H348V145H318V44H102V145Z" fill="#c9d7db"/>
        <rect x="174" y="44" width="72" height="42" fill="#a9b9bf"/><rect x="147" y="86" width="126" height="14" fill="#c6ad7c"/>
        <rect x="147" y="121" width="126" height="14" fill="#c6ad7c"/><path d="M132 139H288" strokeWidth="5"/>
        <path d="M146 49V136M274 49V136" stroke="#0c8492" strokeWidth="5"/>
        {[66,84,102,120].map(y=><path key={y} d={`M146 ${y}H274`} stroke="#0c8492" strokeDasharray="3 5"/>)}
        <text x="210" y="13">프레스 본체</text><text x="210" y="66">슬라이드</text><text x="210" y="110">위험 구역</text><text x="210" y="166">감응형 방호 개념</text>
        <text x="65" y="72">발광부</text><text x="356" y="72">수광부</text>
      </>}
      {kind === "relief" && <>
        <path d="M34 143V96Q34 69 130 69Q226 69 226 96V143Q226 158 130 158Q34 158 34 143Z" fill="#cfdddf"/><ellipse cx="130" cy="96" rx="96" ry="27"/>
        <path d="M130 69V47H97V25H163V47H130M163 38H245V25H300" strokeWidth="4"/>
        <path d="M108 44l8-7 8 7 8-7 8 7 8-7" stroke="#a76537" strokeWidth="3"/>
        <text x="130" y="17">안전밸브</text><text x="131" y="121">압력 용기</text><text x="280" y="15">안전한 방출 경로</text>
        <path d="M274 89H387V145H274Z" fill="#e5d0b8"/><path d="M274 118H387M330 89V145" stroke="#a76537" strokeWidth="4"/>
        <text x="330" y="78">파열판</text><text x="330" y="165">압력에 따른 파열</text>
      </>}
      {kind === "ventilation" && <>
        <path d="M22 142H120M41 142V123H101V142" fill="#d9c9aa"/>
        <path d="M51 119q-12-11 0-22t0-23M70 119q-12-11 0-22t0-23M90 119q-12-11 0-22t0-23" stroke="#a76537" strokeDasharray="3 4"/>
        <path d="M28 68H110L92 41H46Z" fill="#bcd4d6"/>
        <path d="M69 41V27H174V68" strokeWidth="9"/>
        <rect x="145" y="68" width="58" height="65" rx="5" fill="#d2dfd9"/><path d="M156 80l36 35m-36-14 29 22m-9-43 16 16" stroke="#0c8492"/>
        <path d="M203 100H249" strokeWidth="8"/><circle cx="270" cy="100" r="21" fill="#c1d2d6"/><path d="M270 79l12 28-27-2Z" fill="#0c8492"/>
        <path d="M291 100H358V32" strokeWidth="8"/><path d="M358 18V8m-5 7 5-7 5 7" stroke="#0c8492"/>
        <text x="70" y="166">발생원</text><text x="67" y="59">후드</text><text x="120" y="16">덕트</text><text x="174" y="147">정화장치</text><text x="270" y="138">송풍기</text><text x="365" y="20">배출</text>
      </>}
    </g>
  </svg>;
}
