import styles from "./study-visual.module.css";

export type ConstructionSafetyKind = "scaffold" | "shoring" | "excavation" | "rigging" | "concrete" | "steel" | "soil";
export function ConstructionSafetyStructure({ kind }: { kind: ConstructionSafetyKind }) {
  return <svg className={styles.circuit} viewBox="0 0 420 178" role="img" aria-label="건설 안전 학습 구조도">
    <g stroke="#254768" strokeWidth="2" fill="none" strokeLinejoin="round" strokeLinecap="round">
      {kind === "scaffold" && <>
        <path d="M24 150H396" stroke="#867659"/>
        {[80,210,340].map(x => <g key={x}><path d={`M${x} 23V146`} strokeWidth="5"/><rect x={x-13} y="146" width="26" height="5" fill="#b9c7bd"/></g>)}
        <path d="M80 28H340M80 47H340M80 99H340M80 133H340" strokeWidth="3"/>
        <path d="M80 133L210 68 340 133M80 68L210 133 340 68" stroke="#a76537"/>
        <rect x="77" y="63" width="266" height="8" fill="#e4ad65"/>
        <text x="210" y="14">안전난간</text><text x="52" y="88">기둥</text><text x="210" y="58">작업발판</text><text x="210" y="121">가새</text><text x="210" y="168">받침철물</text>
      </>}
      {kind === "shoring" && <>
        <rect x="35" y="27" width="350" height="29" fill="#d3d9d8"/>
        <path d="M49 44H371" stroke="#a76537" strokeWidth="4"/>
        <rect x="27" y="56" width="366" height="11" fill="#e4ad65"/>
        {[80,210,340].map(x => <g key={x}><path d={`M${x} 67V150`} strokeWidth="5"/><path d={`M${x-13} 150h26`} strokeWidth="5"/></g>)}
        <path d="M80 88H340M80 145L210 88 340 145" stroke="#0c8492" strokeWidth="3"/>
        <path d="M22 154H398" stroke="#867659"/>
        <text x="210" y="19">철근콘크리트 슬래브</text><text x="210" y="82">거푸집</text><text x="53" y="127">동바리</text><text x="280" y="121">가새</text><text x="210" y="168">받침부</text>
      </>}
      {kind === "excavation" && <>
        <path d="M20 30H91V144H329V30H400V159H20Z" fill="#e8d6b1"/>
        <path d="M20 65H91M20 105H91M329 65H400M329 105H400" stroke="#a98555"/>
        <path d="M91 26V158M329 26V158" strokeWidth="8"/>
        {[55,105].map(y => <g key={y}><rect x="95" y={y-7} width="10" height="14" fill="#8fadb5"/><rect x="315" y={y-7} width="10" height="14" fill="#8fadb5"/><path d={`M105 ${y}H315`} strokeWidth="5"/></g>)}
        <text x="52" y="20">배면 토사</text><text x="370" y="20">배면 토사</text><text x="210" y="45">버팀보</text><text x="150" y="90">띠장</text><path d="M125 85L100 62" stroke="#a76537"/><text x="210" y="135">굴착면</text><text x="210" y="171">흙막이 벽체와 버팀 구조</text>
      </>}
      {kind === "rigging" && <>
        <path d="M210 12V31" strokeWidth="5"/><circle cx="210" cy="40" r="8" fill="#dfb76b"/>
        <path d="M205 46L124 115M215 46L296 115" stroke="#a76537" strokeWidth="5"/>
        <rect x="91" y="115" width="238" height="30" rx="3" fill="#b7c8cb"/>
        <path d="M210 48V109" strokeDasharray="4 4"/><text x="247" y="25">훅</text><text x="106" y="70">슬링</text><text x="230" y="81">θ</text><text x="210" y="135">인양물</text><text x="210" y="168">대칭 두 줄걸이의 개념</text>
      </>}
      {kind === "steel" && <>
        <rect x="53" y="22" width="83" height="131" fill="#bdd1d7"/>
        <path d="M53 30H136M53 144H136" strokeWidth="6"/>
        <path d="M136 59H369V73H154V110H369V124H136Z" fill="#c2d1d2"/>
        <rect x="136" y="55" width="70" height="74" fill="#d6ac74"/>
        {[153,185].map(x => [71,112].map(y => <circle key={`${x}-${y}`} cx={x} cy={y} r="5" fill="#254768"/>))}
        <text x="95" y="15">기둥</text><text x="282" y="52">보</text><text x="172" y="42">접합판</text><text x="171" y="146">볼트</text>
      </>}
      {kind === "soil" && <>
        <path d="M20 40H58V126Q105 92 152 126V40H187V157H20Z" fill="#e8d6b1"/>
        <path d="M58 40V126M152 40V126" strokeWidth="5"/>
        <path d="M58 126Q105 92 152 126" stroke="#a76537" strokeWidth="3"/>
        <path d="M105 125V95m-5 7 5-7 5 7" stroke="#a76537"/>
        <text x="104" y="22">히빙</text><text x="104" y="77">점토 저면 융기</text>
        <path d="M233 40H267V129H362V40H399V157H233Z" fill="#e8d6b1"/>
        <path d="M267 40V129M362 40V129" strokeWidth="5"/>
        {[286,315,344].map(x => <path key={x} d={`M${x} 141V111m-5 7 5-7 5 7`} stroke="#0c8492" strokeWidth="3"/>)}
        <text x="315" y="22">보일링</text><text x="315" y="77">상향 침투수</text>
        <text x="210" y="171">굴착 저면 파괴 현상의 비교</text>
      </>}
      {kind === "concrete" && <>
        <rect x="50" y="31" width="320" height="116" rx="2" fill="#dce3df"/>
        <rect x="76" y="50" width="268" height="77" rx="5" stroke="#a76537" strokeWidth="4"/>
        {[86,210,334].map(x => <g key={x}><circle cx={x} cy="60" r="6" fill="#254768"/><circle cx={x} cy="117" r="6" fill="#254768"/></g>)}
        <path d="M210 60V19M344 89H389M50 137H76" stroke="#a76537"/>
        <text x="210" y="12">주근</text><text x="386" y="82">띠철근</text><text x="210" y="94">콘크리트 단면</text><text x="64" y="161">피복</text>
      </>}
    </g>
  </svg>;
}
