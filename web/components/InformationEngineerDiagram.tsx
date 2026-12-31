import styles from "./study-visual.module.css";
export type InformationDiagramKind = "erd" | "tree" | "sequence" | "network" | "cpu" | "dfd" | "process" | "logic";
export function InformationEngineerDiagram({kind}: {kind: InformationDiagramKind}) {
  return <svg className={styles.circuit} viewBox="0 0 420 178" role="img" aria-label="정보처리 학습 구조도">
    <g stroke="#254768" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round">
      {kind === "erd" && <>
        <rect x="24" y="27" width="142" height="107" rx="6" fill="#e1efea"/>
        <rect x="254" y="27" width="142" height="107" rx="6" fill="#e5eaf5"/>
        <path d="M24 56H166M24 86H166M254 56H396M254 86H396M254 111H396"/>
        <path d="M166 72H254" stroke="#0c8492" strokeWidth="3"/>
        <path d="M176 64V80M244 64l10 8-10 8" stroke="#0c8492"/>
        <text x="95" y="42">고객</text><text x="95" y="72">PK 고객ID</text><text x="95" y="105">이름</text>
        <text x="325" y="42">주문</text><text x="325" y="72">PK 주문ID</text><text x="325" y="99">FK 고객ID</text><text x="325" y="123">주문일</text>
        <text x="210" y="60">1 : N</text><text x="210" y="158">한 고객에 여러 주문이 연결될 수 있음</text>
      </>}
      {kind === "tree" && <>
        <path d="M210 26L114 81M210 26L306 81M114 81L60 136M114 81L168 136M306 81L252 136M306 81L360 136"/>
        {[[210,26,"4"],[114,81,"2"],[306,81,"6"],[60,136,"1"],[168,136,"3"],[252,136,"5"],[360,136,"7"]].map(([x,y,v])=><g key={v}><circle cx={x} cy={y} r="17" fill="#e1efea"/><text x={x} y={y}>{v}</text></g>)}
        <text x="210" y="165">중위 순회: 1 → 2 → 3 → 4 → 5 → 6 → 7</text>
      </>}
      {kind === "sequence" && <>
        {[["사용자",65],["서비스",210],["DB",355]].map(([name,x])=><g key={name}><rect x={Number(x)-44} y="10" width="88" height="28" rx="5" fill="#e1efea"/><text x={x} y="24">{name}</text><path d={`M${x} 38V166`} strokeDasharray="4 5"/></g>)}
        <path d="M65 58H210l-8-5m8 5-8 5M210 87H355l-8-5m8 5-8 5" stroke="#0c8492"/>
        <path d="M355 116H210l8-5m-8 5 8 5M210 145H65l8-5m-8 5 8 5" stroke="#a76537" strokeDasharray="4 3"/>
        <text x="137" y="51">요청</text><text x="282" y="80">조회</text><text x="282" y="109">결과</text><text x="137" y="138">응답</text>
      </>}
      {kind === "network" && <>
        {["응용","표현","세션","전송","네트워크","데이터 링크","물리"].map((x,i)=><g key={x}><rect x="28" y={7+i*23} width="140" height="21" rx="3" fill={i%2===0?"#e1efea":"#e5eaf5"}/><text x="98" y={17+i*23}>{7-i}. {x}</text></g>)}
        {["응용","전송","인터넷","네트워크 접근"].map((x,i)=><g key={x}><rect x="253" y={[7,76,99,122][i]} width="139" height={[67,21,21,44][i]} rx="3" fill="#f3e5ce"/><text x="322" y={[40,86,109,144][i]}>{x}</text></g>)}
        <path d="M168 40H253M168 86H253M168 109H253M168 144H253" stroke="#0c8492" strokeDasharray="5 4"/>
        <text x="210" y="17">OSI</text><text x="210" y="165">TCP/IP</text>
      </>}
      {kind === "dfd" && <>
        <rect x="16" y="64" width="92" height="48" rx="2" fill="#e5eaf5"/><text x="62" y="88">사용자</text>
        <rect x="160" y="64" width="100" height="48" rx="22" fill="#e1efea"/><text x="210" y="88">주문 처리</text>
        <path d="M310 64H403M310 112H403M310 64V112" stroke="#254768" fill="#f3e5ce"/>
        <text x="357" y="88">주문 자료</text>
        <path d="M108 77H160l-8-5m8 5-8 5M260 77H310l-8-5m8 5-8 5" stroke="#0c8492"/>
        <path d="M310 100H260l8-5m-8 5 8 5M160 100H108l8-5m-8 5 8 5" stroke="#a76537"/>
        <text x="134" y="56">요청</text><text x="285" y="56">기록</text><text x="285" y="127">조회</text><text x="134" y="127">결과</text>
        <text x="62" y="151">외부 개체</text><text x="210" y="151">처리 과정</text><text x="357" y="151">자료 저장소</text><text x="210" y="169">화살표 = 자료의 흐름</text>
      </>}
      {kind === "process" && <>
        <rect x="20" y="64" width="104" height="34" rx="6" fill="#e5eaf5"/><rect x="158" y="64" width="104" height="34" rx="6" fill="#e1efea"/><rect x="296" y="64" width="104" height="34" rx="6" fill="#f3e5ce"/>
        <path d="M124 81H158l-7-5m7 5-7 5M262 81H296l-7-5m7 5-7 5M210 64V30H72V64l-5-7m5 7 5-7M348 98V140H72V98l-5 7m5-7 5 7"/>
        <text x="72" y="81">준비</text><text x="210" y="81">실행</text><text x="348" y="81">대기</text>
        <text x="141" y="68">배정</text><text x="279" y="68">I/O</text><text x="143" y="20">시간 할당량 만료 등</text><text x="210" y="155">입출력 완료 → 준비 상태</text>
      </>}
      {kind === "logic" && <>
        <path d="M36 45H100M36 83H100M100 29H133A35 35 0 0 1 133 99H100Z" fill="#e1efea"/><path d="M168 64H199"/>
        <text x="28" y="45">A</text><text x="28" y="83">B</text><text x="134" y="64">AND</text><text x="182" y="52">Y</text>
        <path d="M228 45H270M228 83H270M264 29Q322 29 361 64Q322 99 264 99Q288 64 264 29Z" fill="#f3e5ce"/><path d="M361 64H396"/>
        <text x="220" y="45">A</text><text x="220" y="83">B</text><text x="313" y="64">OR</text><text x="386" y="52">Y</text>
        <text x="105" y="130">A · B</text><text x="315" y="130">A + B</text>
        <text x="210" y="163">AND: 둘 다 1일 때 1 · OR: 하나 이상 1이면 1</text>
      </>}
      {kind === "cpu" && <>
        <rect x="28" y="25" width="172" height="125" rx="6" fill="#e1efea"/>
        <rect x="46" y="56" width="60" height="41" rx="4" fill="#e5eaf5"/><rect x="120" y="56" width="62" height="41" rx="4" fill="#f3e5ce"/><rect x="46" y="110" width="136" height="28" rx="4" fill="#dbe7ec"/>
        <rect x="261" y="25" width="133" height="53" rx="6" fill="#e5eaf5"/><rect x="261" y="97" width="133" height="53" rx="6" fill="#f3e5ce"/>
        <path d="M200 85H230V51H261M230 85V124H261" stroke="#0c8492" strokeWidth="4"/>
        <text x="114" y="39">CPU</text><text x="76" y="76">제어장치</text><text x="151" y="76">ALU</text><text x="114" y="124">레지스터</text><text x="328" y="50">주기억장치</text><text x="328" y="124">입출력장치</text><text x="230" y="166">시스템 버스</text>
      </>}
    </g>
  </svg>;
}
