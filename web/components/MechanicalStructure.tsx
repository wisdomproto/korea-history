import type { ReactNode } from "react";
import styles from "./study-visual.module.css";

export type MechanicalKind = "manometer" | "pumpCurve" | "jet" | "venturi" | "pump" | "sprinkler" | "foam" | "gas" | "smoke" | "hydrostaticGate" | "pipeLoss" | "pitot";

export function MechanicalStructure({ kind }: { kind: MechanicalKind }) {
  const box = (x: number, y: number, width: number, height: number, label: string, fill = "#fff") =>
    <g><rect x={x} y={y} width={width} height={height} rx="5" fill={fill}/><text x={x + width/2} y={y + height/2 + 4}>{label}</text></g>;
  const arrow = (x: number, y: number) =>
    <path d={`M${x-6} ${y-5}L${x} ${y}l${-6} 5`} stroke="#0c8492"/>;
  const valve = (x: number, y: number) =>
    <path d={`M${x-9} ${y-8}L${x+9} ${y+8}V${y-8}L${x-9} ${y+8}Z`} fill="#fff"/>;
  const head = (x: number, y: number) =>
    <g><path d={`M${x} ${y-20}V${y-7}m-8 0h16m-11 8h22`}/><circle cx={x} cy={y-2} r="3" fill="#d2944b"/></g>;
  const tank = <g><path d="M14 70V133H76V70" fill="#dceff6"/><path d="M14 88H76" stroke="#0c8492"/><text x="45" y="116">수조</text></g>;
  let drawing: ReactNode;
  switch (kind) {
    case "hydrostaticGate": drawing = <>
      <path d="M36 28H190V148H36Z" fill="#dceff6" stroke="none"/>
      <path d="M36 28H190" stroke="#0c8492" strokeDasharray="4 4"/>
      <path d="M190 22V148" strokeWidth="5"/>
      <path d="M190 28L310 148H190Z" fill="#e8ded0" stroke="#a35730" />
      {[52,76,100,124].map(y=><g key={y}><path d={`M190 ${y}H${190+y-28}`} stroke="#a35730"/>{arrow(190+y-28,y)}</g>)}
      <path d="M100 28V88M107 28H89M107 88H89" strokeDasharray="3 3"/>
      <circle cx="190" cy="88" r="4" fill="#0c8492"/><circle cx="190" cy="108" r="4" fill="#a35730"/>
      <path d="M190 108H272" stroke="#a35730" strokeWidth="3"/>{arrow(272,108)}
      <text x="74" y="60">H/2</text><text x="130" y="87">도심</text><text x="130" y="110">압력중심</text>
      <text x="268" y="91">F</text><text x="342" y="144">ρgH</text><text x="270" y="19">압력 분포</text>
    </>; break;
    case "pipeLoss": drawing = <>
      <path d="M28 88H390" stroke="#9dbac8" strokeWidth="26"/><path d="M28 88H390" stroke="#dceff6" strokeWidth="20"/>
      {valve(242,88)}{arrow(79,88)}{arrow(333,88)}
      <path d="M72 76V26M344 76V55" strokeWidth="4"/>
      <path d="M72 26L344 55" stroke="#a35730" strokeDasharray="4 4"/>
      <path d="M72 114H344M72 108V120M344 108V120"/>
      <text x="208" y="134">관로 길이 L</text><text x="242" y="67">밸브 K</text>
      <text x="72" y="16">수두 H₁</text><text x="344" y="45">수두 H₂</text>
      <text x="208" y="155">마찰손실 + 국부손실</text>
    </>; break;
    case "pitot": drawing = <>
      <path d="M20 73H400V140H20Z" fill="#dceff6"/><path d="M185 14V98H145" strokeWidth="7"/><path d="M185 14V98H145" stroke="#fff" strokeWidth="3"/>
      <path d="M275 14V73" strokeWidth="7"/><path d="M275 14V73" stroke="#fff" strokeWidth="3"/>
      <path d="M185 29H275" strokeDasharray="3 3"/><text x="230" y="19">Δp</text>
      {arrow(90,107)}{arrow(135,107)}{arrow(345,107)}
      <text x="133" y="45">전압 p₀</text><text x="326" y="45">정압 p</text>
      <text x="210" y="164">흐름 방향 →</text><text x="127" y="97">입구</text>
    </>; break;
    case "manometer": drawing = <>
      <path d="M120 28V118Q120 153 169 153H251Q300 153 300 118V28" strokeWidth="26" stroke="#a8becb"/>
      <path d="M120 28V118Q120 153 169 153H251Q300 153 300 118V28" strokeWidth="20" stroke="#f9fcfd"/>
      <path d="M120 65V118Q120 153 169 153H251Q300 153 300 118V106" strokeWidth="18" stroke="#cd7650"/>
      <path d="M133 65H340M312 106H340" strokeDasharray="3 4"/>
      <path d="M338 65V106m-5-35 5-6 5 6m-10 29 5 6 5-6" stroke="#0c8492"/>
      <text x="357" y="87">h</text><text x="120" y="15">p₁</text><text x="300" y="15">p₂</text>
      <text x="210" y="135">밀도 ρ</text>
    </>; break;
    case "pumpCurve": drawing = <>
      <path d="M52 20V143H388M45 27L52 20 59 27M381 136L388 143 381 150"/>
      <path d="M58 36C145 40 221 77 363 123" stroke="#1a5e88" strokeWidth="3"/>
      <path d="M58 118C189 118 259 81 363 29" stroke="#aa6534" strokeWidth="3"/>
      <circle cx="242" cy="84" r="5" fill="#20594e"/>
      <path d="M242 84V143M52 84H242" strokeDasharray="3 4"/>
      <text x="25" y="25">H</text><text x="392" y="160">Q</text>
      <text x="124" y="30">펌프 성능곡선</text><text x="312" y="24">시스템 곡선</text>
      <text x="244" y="158">운전점 유량</text>
    </>; break;
    case "jet": drawing = <>
      <path d="M35 68H105L150 80H235V112H150L105 124H35Z" fill="#dceff6"/>
      {arrow(82,96)}{arrow(184,96)}{arrow(225,96)}
      <path d="M256 34V145" strokeWidth="6"/>
      <path d="M240 95Q245 66 235 38M240 95Q245 125 235 151" stroke="#0c8492" strokeWidth="3"/>
      <path d="M264 95H352" stroke="#a35730" strokeWidth="3"/>{arrow(352,95)}
      <text x="114" y="55">노즐</text><text x="198" y="136">Q, v</text><text x="256" y="20">평판</text><text x="324" y="79">작용력 F</text>
    </>; break;
    case "venturi": drawing = <>
      <path d="M20 53H132L180 79H238L286 53H400V131H286L238 105H180L132 131H20Z" fill="#dceff6"/>
      <path d="M92 53V18H115V53M199 79V38H222V79" />
      <path d="M92 25H115M199 50H222" stroke="#0c8492"/>
      {arrow(75,92)}{arrow(212,92)}{arrow(344,92)}
      <text x="103" y="15">p₁</text><text x="210" y="35">p₂</text>
      <text x="95" y="155">A₁ · v₁</text><text x="209" y="155">A₂ · v₂</text>
      <text x="335" y="155">유동 방향 →</text>
    </>; break;
    case "pump": drawing = <>
      {tank}<path d="M76 106H117M163 106H393M188 106V46H32V70" />
      <circle cx="140" cy="106" r="23" fill="#e6f5f8"/><path d="M130 118V94L153 106Z" fill="#b8dce7"/>
      {valve(144,46)}{valve(226,106)}{valve(280,106)}{arrow(332,106)}
      <text x="140" y="147">소화펌프</text><text x="226" y="92">체크밸브</text><text x="280" y="92">차단밸브</text>
      <text x="90" y="35">릴리프 환류(예시)</text><text x="369" y="94">설비로</text>
      <path d="M306 106V55H394"/>{valve(346,55)}<text x="354" y="42">시험배관</text>
    </>; break;
    case "sprinkler": drawing = <>
      {tank}<path d="M76 105H110M156 105H195V47H394"/>
      <circle cx="133" cy="105" r="23" fill="#e6f5f8"/><path d="M123 117V93L146 105Z" fill="#b8dce7"/>
      {valve(195,85)}<text x="248" y="87">습식 유수검지</text>
      {[256,321,382].map(x=><g key={x}><path d={`M${x} 47V75`}/>{head(x,95)}</g>)}
      <path d="M382 101l-18 30m18-30v34m0-34 18 30" stroke="#0c8492" strokeDasharray="3 4"/>
      <text x="133" y="142">펌프</text><text x="300" y="31">물 충전 배관</text><text x="335" y="150">가열된 헤드 개방</text>
    </>; break;
    case "foam": drawing = <>
      {box(14,110,77,37,"소화수","#dceff6")}{box(14,26,77,38,"포 원액","#f4e5cc")}
      <path d="M91 45H239V81M91 128H154V101H210M268 101H345"/>
      {box(210,81,58,40,"혼합기")}{arrow(185,101)}{arrow(318,101)}
      <path d="M345 85L395 66V136L345 117Z" fill="#dceff6"/>
      <text x="370" y="55">포 방출</text><text x="165" y="153">포 수용액 생성</text>
    </>; break;
    case "gas": drawing = <>
      {[35,88,141].map(x=><g key={x}><rect x={x-15} y="72" width="30" height="74" rx="13" fill="#d8eee5"/><path d={`M${x} 72V44H190`}/></g>)}
      <path d="M190 44H253V109H286M253 44H359V109H392"/>{valve(253,76)}{valve(359,76)}<text x="302" y="31">선택밸브</text>
      <path d="M286 109l-12 26h24ZM392 109l-12 26h24Z" fill="#e6f5f8"/>
      <text x="88" y="161">저장용기</text><text x="190" y="32">집합관</text><text x="334" y="156">방출 노즐</text>
    </>; break;
    case "smoke": drawing = <>
      <path d="M22 40H398V145H22Z" fill="#f7f1e3"/><path d="M245 40V68M245 123V145M245 123L273 141" />
      <path d="M47 84V22H169V54H210" stroke="#0c8492" strokeWidth="8"/><circle cx="89" cy="22" r="14" fill="#dceff6"/><path d="M89 12l9 17H80Z" fill="#0c8492"/>
      <path d="M200 86H280" stroke="#0c8492" strokeWidth="3"/>{arrow(280,86)}<path d="M205 112H281" stroke="#0c8492"/>{arrow(281,112)}
      <text x="111" y="103">급기 부속실</text><text x="111" y="122">높은 압력</text><text x="327" y="103">화재구역</text>
      <text x="137" y="15">급기 덕트와 송풍기</text><text x="247" y="164">문 개방 시 풍향 개념</text>
    </>; break;
  }
  return <svg className={styles.circuit} viewBox="0 0 420 178" role="img" aria-label="소방기계설비 및 유체역학 학습 구조도">
    <g stroke="#254768" strokeWidth="2" fill="none" strokeLinejoin="round" strokeLinecap="round">{drawing}</g>
  </svg>;
}
