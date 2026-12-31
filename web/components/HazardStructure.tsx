import styles from "./study-visual.module.css";

export type HazardStructureKind = "tank" | "containment" | "tanker" | "warehouse";

export function HazardStructure({ kind }: { kind: HazardStructureKind }) {
  return <svg className={styles.circuit} viewBox="0 0 420 178" role="img" aria-label="위험물 안전설비 학습 구조도">
    <g stroke="#254768" strokeWidth="2" fill="none" strokeLinejoin="round" strokeLinecap="round">
      {kind === "warehouse" && <>
        <path d="M18 146V62L210 20 402 62V146Z" fill="#f3f6f2"/>
        <path d="M18 146H402M18 62H402"/>
        <path d="M48 145V77H142V145M48 101H142M48 124H142M278 145V77H372V145M278 101H372M278 124H372" strokeWidth="3"/>
        {[63,95,127,293,325,357].map(x=><g key={x}><rect x={x-10} y="81" width="20" height="18" rx="3" fill="#dae6dc"/><rect x={x-10} y="104" width="20" height="18" rx="3" fill="#e5dece"/></g>)}
        <path d="M50 65V50H170M250 50H370V65" stroke="#0c8492" strokeWidth="5"/>
        <circle cx="210" cy="50" r="15" fill="#d8e7ec"/>
        <path d="M210 39l9 16h-18Z" fill="#0c8492"/>
        <path d="M170 142H250" stroke="#a35730" strokeDasharray="4 4"/>
        <text x="210" y="9">환기설비</text><text x="96" y="70">보관 구역</text><text x="324" y="70">보관 구역</text><text x="210" y="137">통로</text>
        <text x="210" y="166">저장 구획 및 접근 동선 학습 개념</text>
      </>}
      {kind === "tank" && <>
        <path d="M12 146H408" stroke="#7e8b69"/>
        <path d="M40 136V58Q40 43 107 43Q174 43 174 58V136Q107 153 40 136Z" fill="#dee8ed"/>
        <ellipse cx="107" cy="58" rx="67" ry="15" fill="#ecf2f4"/>
        <path d="M40 96Q107 113 174 96V136Q107 153 40 136Z" fill="#c8e3df"/>
        <path d="M107 43V22H128V31M174 120H207"/>
        <text x="107" y="109">저장액</text><text x="107" y="75">기상부</text><text x="112" y="13">통기관</text>
        <text x="107" y="166">옥외탱크</text>
        <path d="M215 62H407M215 66H407" stroke="#7e8b69"/>
        <rect x="235" y="91" width="151" height="45" rx="22" fill="#d4e8e6"/>
        <path d="M262 91V35H280M360 91V50H378" strokeWidth="4"/>
        <text x="312" y="114">지하 저장탱크</text><text x="311" y="158">지중 설치 개념</text>
        <text x="263" y="21">주입관</text><text x="370" y="40">통기관</text>
      </>}
      {kind === "containment" && <>
        <path d="M18 155l18-47h22v34h298v-34h22l20 47Z" fill="#c5d0bc"/>
        <path d="M98 141V49Q98 33 210 33Q322 33 322 49V141" fill="#dee8ed"/>
        <ellipse cx="210" cy="49" rx="112" ry="16" fill="#ecf2f4"/>
        <path d="M98 90Q210 106 322 90V141H98Z" fill="#d5e8e6"/>
        <path d="M322 118H339V146H356" stroke="#a35730" strokeDasharray="4 4"/>
        <path d="M72 141H96M324 141H356" strokeWidth="4" stroke="#0c8492"/>
        <text x="210" y="77">저장탱크</text><text x="210" y="119">저장액</text>
        <text x="49" y="93">방유제</text><text x="370" y="93">방유제</text>
        <text x="210" y="166">누출 시 액체의 외부 확산을 제한</text>
      </>}
      {kind === "tanker" && <>
        <path d="M20 142H400" stroke="#7e8b69"/>
        <rect x="87" y="48" width="235" height="67" rx="31" fill="#dee8ed"/>
        <rect x="24" y="79" width="62" height="41" rx="5" fill="#d5e8e6"/>
        <path d="M47 79V64H86V120H26"/>
        <path d="M157 51V112M244 51V112" strokeDasharray="5 4"/>
        <path d="M87 119H330"/>
        {[56,118,285,312].map(x=><circle key={x} cx={x} cy="130" r="11" fill="#789399"/>)}
        <path d="M322 99H352V148H369" stroke="#a35730"/>
        <path d="M369 148V158M360 158H378M363 162H375M366 166H372" stroke="#a35730"/>
        <text x="204" y="79">이동탱크</text><text x="157" y="35">구획·방파 구조</text>
        <text x="345" y="87">접지 연결</text><text x="204" y="103">액체 이동에 따른 정전기 관리</text>
      </>}
    </g>
  </svg>;
}
