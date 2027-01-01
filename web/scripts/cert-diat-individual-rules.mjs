// Deterministic, independently curated option definitions. Match only complete
// question contexts and recognized options; the archive answer is compared after.
const clean = value => (value ?? '').normalize('NFKC').toLowerCase().replace(/\s+/g, '').replace(/[.·]$/g,'');
const facts = new Map();
function fact(meaning, groups, aliases){
  const entry = { meaning, groups: new Set(groups.split(' ')) };
  for(const alias of aliases.split('|')) facts.set(clean(alias),entry);
}
function lookup(text){
  const value = clean(text);
  return facts.get(value) ?? facts.get(value.replace(/\([^()]*\)$/,''));
}
fact('자료를 입력하는 자판', 'input io', '키보드|keyboard');
fact('포인터 위치를 입력한다', 'input io', '마우스|mouse|트랙볼|trackball|조이스틱|joystick|터치패드|touchpad|디지타이저|digitizer|광펜|lightpen');
fact('광학 문자·마크·자기잉크 정보를 인식한다', 'input io', 'ocr|omr|micr|광학마크판독기|광학문자판독기|자기잉크문자판독기|자기잉크문자인식기|광학문자인식기|광학문자판독장치|광학마크판독장치|바코드판독기|바코드리더|바코드리더기|바코드판독장치');
fact('영상 또는 음성 데이터를 입력한다', 'input io', '스캐너|scanner|마이크|microphone|디지털카메라|digitalcamera|캠코더|camcorder|웹캠|webcam|녹음기|cctv');
fact('화면을 통해 결과를 출력한다', 'output io display', '모니터|monitor|crt|lcd|pdp|oled|led|디스플레이');
fact('종이 등에 결과를 인쇄·작도한다', 'output io', '프린터|printer|플로터|plotter|x-y플로터|xy플로터|레이저프린터|잉크젯프린터|도트매트릭스프린터|라인프린터|열전사프린터');
fact('소리로 결과를 출력한다', 'output io', '스피커|speaker|헤드폰');
fact('입력과 출력을 겸한다', 'input output io display', '터치스크린|touchscreen');
fact('연산과 제어를 수행한다', 'processor basic', 'cpu|중앙처리장치');
fact('중앙처리장치의 속도차를 완화하는 고속 기억장치', 'cache memory', '캐시기억장치|캐시메모리|캐시|cache|cachememory');
fact('주기억장치의 논리적인 용량을 확장한다', 'virtual memory', '가상기억장치|가상메모리|virtualmemory');
fact('저장 데이터의 내용으로 검색한다', 'associative memory', '연관기억장치|연관메모리|associativememory');
fact('장치 사이의 일시적 전송 데이터를 보관한다', 'buffer memory', '버퍼|버퍼기억장치|버퍼메모리|buffer|buffermemory');
fact('전기적 주소를 사용하여 임시 저장하는 휘발성 메모리', 'primary memory ram basic', 'ram|램|램메모리|ram메모리|sram|dram');
fact('읽기 중심의 비휘발성 메모리', 'primary memory rom basic', 'rom|롬|prom|eprom|eeprom');
fact('장기간 저장을 위한 비휘발성 저장 장치', 'secondary memory storage', '하드디스크|자기디스크|자기테이프|플로피디스크|ssd|usb|usb메모리|플래시메모리|sd|sd카드|메모리카드|광디스크|광디스크케이블|cd|cd-rom|cd-r|dvd|dvd-rom|자기드럼|외장하드|외장하드디스크|하드디스크드라이브');
fact('장치 사이 데이터와 신호 전송 경로', 'bus', '버스|bus');
fact('CPU의 일반 실행 흐름을 일시 변경하여 사건을 처리하도록 요청한다', 'interrupt', '인터럽트|interrupt');
fact('입출력 통신 경로 또는 전용 처리 장치를 뜻한다', 'channel', '채널|channel');
fact('Microsoft 개인용 컴퓨터 운영체제', 'os pc windows proprietary', 'windows|윈도우|윈도|windowsxp|윈도우xp|windowsvista|윈도우비스타|windows7|windows8|windows8.1|windows10|windows11|windowsnt|윈도우nt|윈도우7|윈도우8|윈도우10');
fact('Apple의 Mac용 운영체제', 'os pc mac proprietary', 'osx|macos|macosx|맥os|macos x');
fact('전통적인 다중 사용자·다중 작업 운영체제 계열', 'os pc unix', 'unix|유닉스');
fact('오픈소스 Linux 커널 기반 운영체제', 'os pc linux', 'linux|리눅스');
fact('전통적인 명령줄 PC 운영체제', 'os pc dos', 'ms-dos|msdos|dos|도스');
fact('전통적인 PC 운영체제', 'os pc', 'os/2|os2');
fact('Google 주도의 모바일 운영체제', 'os mobile android', 'android|안드로이드');
fact('Apple 모바일 운영체제', 'os mobile ios', 'ios|아이오에스');
fact('Microsoft의 과거 모바일 운영체제', 'os mobile mobilewindows', 'windowsphone|윈도폰|윈도우폰|windowsmobile|윈도우모바일|윈도모바일');
fact('BlackBerry의 과거 모바일 운영체제', 'os mobile', 'blackberryos|blackberry|블랙베리os|블랙베리');
fact('사무용 응용 프로그램', 'application office', 'msoffice|office|엑셀|excel|워드프로세서|한글|스프레드시트|프리젠테이션|프레젠테이션|파워포인트');
fact('Chrome 웹 브라우저 또는 서비스 이름이며 Chrome OS와 구별', 'browser', 'chrome|크롬');
fact('IT 기업', 'company', 'apple|google|구글|애플');
fact('프로그래밍 언어', 'language', 'basic|c|c++|java|python|코볼|cobol|포트란|fortran');
fact('문서 작성과 편집', 'application office word', 'word|msword|워드|워드프로세서|아래아한글|한글|훈민정음|워드패드|워드패드(wordpad)');
fact('수치 계산과 자료 분석', 'application office spreadsheet', '스프레드시트|excel|엑셀|넥셀|한셀');
fact('발표 슬라이드 작성', 'application office presentation', '프리젠테이션|프레젠테이션|파워포인트|powerpoint|키노트|keynote|한쇼');
fact('자료 저장 및 조회', 'application office db', '데이터베이스|database|access|액세스');
fact('압축 및 해제 유틸리티', 'utility compression', '알집|winzip|윈집|밤톨이|빵집|winrar|반디집|7-zip|7zip|winzip(윈집)|윈집(winzip)');
fact('바이러스·악성코드를 검사한다', 'utility antivirus security', 'v3|v3 lite|알약|바이로봇|avast|avira|mcafee|norton|노턴|시만텍|하우리');
fact('FTP 파일 전송 응용 프로그램', 'utility ftpclient', '알드라이브|fireftp|filezilla|알ftp|cuteftp|ws-ftp|wsftp|ws_ftp');
fact('가상화 플랫폼', 'virtualization', 'vmware|virtualbox');
fact('이미지 편집 응용 프로그램', 'application image', '포토샵|photoshop|어도비포토샵|paintshoppro|페인트샵프로|그림판|알씨|페인터|painter|paint');
fact('벡터 그래픽 응용 프로그램', 'application image vector', 'coreldraw|코렐드로우|illustrator|일러스트레이터|adobeillustrator');
fact('동영상 편집 응용 프로그램', 'application video', 'windowsmoviemaker|moviemaker|프리미어|premiere|adobepremiere|finalcut|finalcutpro|vegas|베가스|무비메이커');
fact('오디오 녹음 및 편집', 'application audio', 'goldwave|goldware|goldwave(골드웨이브)|waveedit|wareedit|골드웨이브|audacity|웨이브에디트');
fact('음악 제작 또는 기보', 'application audio music', 'cakewalk|encore|앙코르|케이크워크|cubase|nuendo');
fact('3D 그래픽 모델링 또는 제작', 'application image threeD', 'maya|3dsmax|3dstudiomax|마야|스케치업');
fact('웹 브라우저', 'browser application', 'safari|사파리|firefox|파이어폭스|오페라|opera|internetexplorer|인터넷익스플로러|lynx|네스케이프|netscape|chrome|크롬|mosaic|모자이크');
fact('표준 프로그래밍 표현 중 자연어', 'algorithmform', '자연어|자연언어');
fact('표준 프로그래밍 표현 중 의사코드', 'algorithmform', '의사코드|의사언어|pseudocode');
fact('표준 프로그래밍 표현 중 순서도', 'algorithmform', '순서도|흐름도|flowchart');
fact('CPU가 실행하는 이진 명령', 'machine', '기계어|machinelanguage');
fact('해결해야 할 질문', 'algproblem', '문제');
fact('과정에 입력되는 자료', 'alginput algcondition', '입력|입력성');
fact('과정 결과', 'algoutput algcondition', '출력|출력성');
fact('유한한 단계로 종료하는 성질', 'algcondition', '유한성');
fact('모호함이 없어야 하는 성질', 'algcondition', '명확성');
fact('실행 가능한 단계로 이루어지는 성질', 'algcondition', '유효성|실행가능성|효과성');
fact('암호·보호 속성이며 일반 알고리즘 성립 조건은 아님', 'security', '비밀성|기밀성');
fact('방법을 실행하는 단계', 'algexecute', '실행|문제해결|문제실행');
fact('해결 대상 분석 단계', 'alganalysis', '문제분석|문제분석및표현|문제표현');
fact('해결 방법을 찾거나 설계하는 단계', 'algdesign', '문제해결방법찾기|해결방법찾기|해결방법설계');
fact('방법과 결과가 요구 조건을 만족하는지 확인하는 단계', 'algevaluation', '평가|문제평가|결과평가');
fact('이론적 질문 또는 과제', 'other', '질문|해답|정답');
fact('여러 프로그램 실행을 지원하는 작업 처리 방식', 'osprocess multi', '다중프로그래밍시스템|다중프로그래밍|멀티프로그래밍|다중작업시스템|멀티태스킹');
fact('여러 CPU로 작업을 처리하는 방식', 'osprocess multiprocessing', '다중처리시스템|다중처리|병렬처리시스템|병렬처리');
fact('작업에 시간을 분할해 여러 사용자에게 서비스', 'osprocess timeshare', '시분할시스템|시분할처리시스템|시분할처리|시분할');
fact('작업을 모아 일괄로 처리한다', 'osprocess batch', '일괄처리|일괄처리시스템|배치처리시스템|배치처리');
fact('정해진 시간 내에 입력 및 결과를 처리한다', 'osprocess realtime', '실시간처리시스템|실시간처리');
fact('네트워크로 연결된 여러 시스템이 작업을 처리한다', 'osprocess distributed', '분산처리시스템|분산처리');
fact('작업량을 단위 시간으로 처리하는 능력', 'osmetric throughput', '처리능력|처리능력향상|처리능력증대|처리량');
fact('시스템이 이용 가능한 정도', 'osmetric availability', '사용가능도|사용가능도향상|가용성');
fact('일정한 기간 정상 동작할 가능성', 'osmetric reliability', '신뢰도|신뢰성|신뢰도향상|신뢰성향상');
fact('명령 후 응답까지 걸리는 시간', 'osmetric latency', '응답시간|반환시간|응답시간감소|응답시간단축|응답시간향상|응답속도');
fact('아날로그 정보를 디지털로 바꾼다', 'multimedia digital', '디지털화|digitalization');
fact('텍스트·영상 등 서로 다른 매체를 하나로 결합한다', 'multimedia integration', '통합성|integration');
fact('정보 제공자와 사용자가 상호 작용한다', 'multimedia interaction', '상호작용성|interaction|양방향성|쌍방향성');
fact('사용자의 선택에 따라 다양한 경로를 이동한다', 'multimedia nonlinear', '비선형성|non-linear|nonlinear');
fact('대표적인 멀티미디어 특성 분류에는 포함되지 않는다', 'other', '아날로그화|단방향성|선형성|정보의분산|정보의분산성|비동기화|비압축화|일방작용성|호환성|상호배제화|비정형성|비통합성|독자성|분산성|선형구조|배치성');
fact('픽셀 배열로 표현하는 영상 형식', 'raster', '래스터|비트맵|bitmap|픽셀|pixel');
fact('좌표와 기하학적 형태로 표현한 영상 형식', 'vector', '벡터|vector');
fact('공간 차원', 'other', '3d|2d');
fact('단방향 전송이며 TV와 라디오가 예시', 'direction simplex', '단방향|단방향통신|단방향전송|단방향방식|단방향(simplex)방식|단방향(simplex)|simplex');
fact('두 방향으로 교대로 송수신한다', 'direction halfduplex', '반이중|반이중통신|반이중전송|반이중방식|반이중(halfduplex)방식|반이중(halfduplex)|halfduplex');
fact('두 방향으로 동시에 송수신한다', 'direction fullduplex', '전이중|전이중통신|전이중전송|전이중방식|전이중(fullduplex)방식|전이중(fullduplex)|fullduplex');
fact('두 방향 통신의 포괄적인 개념', 'direction twoway', '쌍방향|쌍방향통신|쌍방향전송|양방향|양방향통신|양방향전송|양방향방식');
fact('각 비트를 하나의 경로로 순서대로 전달한다', 'bits serial', '직렬|직렬전송|serial');
fact('여러 비트를 여러 경로로 동시에 전달한다', 'bits parallel', '병렬|병렬전송|parallel');
fact('송신과 수신의 시점 또는 클럭을 맞춘다', 'timing sync', '동기식|동기식전송|동기식통신|동기전송|동기식통신방식');
fact('문자 단위 시작·정지 비트 등으로 구간을 구분한다', 'timing async', '비동기식|비동기식전송|비동기식통신|비동기전송');
fact('연속적인 아날로그 신호로 전송한다', 'signal analog', '아날로그전송|아날로그통신|아날로그방식');
fact('이산적인 디지털 신호로 전송한다', 'signal digital', '디지털전송|디지털통신|디지털방식');
fact('표준적인 통신 방향 분류가 아닌 명칭', 'other', '하이브리드(hybrid)방식|하이브리드방식|역방향(reverse)방식|역방향방식|겟(get)방식|다중화방식');
fact('무선 전파로 전송한다', 'wireless media', '지상마이크로파|마이크로파|위성통신|무선주파수|적외선');
fact('전선을 이용하는 유선 매체', 'wired media', '동축케이블|트위스트페어|꼬임선|이중나선|이중나선케이블|twistedpair|트위스티드페어|utp케이블|stp케이블');
fact('빛을 이용하는 유선 광섬유 매체', 'wired media fiber', '광섬유|광케이블|광섬유케이블|광통신케이블|광파이버');
fact('동일 프로토콜 망의 물리 신호 재생', 'netequipment repeater', '리피터|repeater|중계기');
fact('LAN을 MAC 주소 등으로 연결', 'netequipment bridge', '브리지|bridge|브릿지');
fact('패킷의 경로 선택 및 전달', 'netequipment router', '라우터|router');
fact('프로토콜 구조가 다른 망의 관문 역할', 'netequipment gateway', '게이트웨이|gateway');
fact('여러 장치의 연결 중심 장치', 'netequipment hub', '허브|hub');
fact('포트를 통해 프레임을 목적지로 전달', 'netequipment switch', '스위치|switch|스위칭허브');
fact('디지털-아날로그 신호 변조와 복조', 'netequipment modem', '모뎀|modem');
fact('중앙 장치 중심으로 노드 연결', 'topology star', '성형|스타형|star|별형');
fact('노드들이 고리를 이루는 연결', 'topology ring', '링형|ring|고리형|원형');
fact('공통 전송로에 노드 연결', 'topology bus_topology', '버스형|bus형');
fact('노드들이 여러 직접 연결을 이루는 구조', 'topology mesh', '망형|메시형|mesh형');
fact('계층형으로 분기되는 구조', 'topology tree', '계층형|트리형|tree형');
fact('논리적으로 브로드캐스트 도메인을 분리하는 LAN 기술', 'net vlan', 'vlan');
fact('주고받는 절차·규칙을 정하는 통신 규약', 'net protocol_generic', '프로토콜|protocol');
fact('파일 송수신 프로토콜', 'protocol ftp', 'ftp|filetransferprotocol');
fact('웹 문서 전송 프로토콜', 'protocol http', 'http|https');
fact('메일 발송 프로토콜', 'protocol mail smtp', 'smtp');
fact('메일 수신 프로토콜', 'protocol mail pop', 'pop|pop3');
fact('메일 서버 동기화 및 관리 프로토콜', 'protocol mail imap', 'imap|imap4');
fact('메일의 비텍스트 콘텐츠 인코딩 표준', 'mail mime', 'mime');
fact('IP 주소 등 이름 해석', 'protocol dns', 'dns|domainsystem|domainnamesystem');
fact('네트워크 IP 주소 자동 할당', 'protocol dhcp', 'dhcp');
fact('시간 동기화', 'protocol ntp', 'ntp');
fact('장치 네트워크 관리', 'protocol snmp', 'snmp');
fact('인터넷 뉴스 그룹 전송', 'protocol nntp', 'nntp');
fact('연결형 신뢰 전송 계층', 'protocol tcp', 'tcp');
fact('비연결형 데이터그램 전송 계층', 'protocol udp', 'udp');
fact('인터넷 주소와 데이터그램 라우팅', 'protocol ip', 'ip');
fact('IPv4 주소에 대응하는 MAC 주소 탐색', 'protocol arp', 'arp');
fact('네트워크 진단·오류 보고', 'protocol icmp', 'icmp');
fact('TCP/IP 프로토콜 모음', 'protocol', 'tcp/ip');
fact('텍스트 기반 원격 접속', 'protocol telnet', 'telnet|텔넷');
fact('실시간 인터넷 대화', 'irc', 'irc');
fact('프록시는 클라이언트·서버 중계', 'proxy', 'proxy|프록시');
fact('통신 정책 허용·차단', 'security firewall', 'firewall|방화벽');
fact('데이터 유출 방지', 'security dlp', 'dlp');
fact('클래스풀 A, 첫 옥텟 1~126의 대규모 유니캐스트 주소 범위', 'class a', 'a class|aclass|클래스a|a클래스');
fact('클래스풀 B, 첫 옥텟 128~191의 유니캐스트 주소 범위', 'class b', 'b class|bclass|클래스b|b클래스');
fact('클래스풀 C, 첫 옥텟 192~223의 유니캐스트 주소 범위', 'class c', 'c class|cclass|클래스c|c클래스');
fact('클래스풀 D, 첫 옥텟 224~239의 멀티캐스트 주소 범위', 'class d', 'd class|dclass|클래스d|d클래스');
fact('클래스풀 E, 첫 옥텟 240~255의 예약 범위', 'class e', 'e class|eclass|클래스e|e클래스');
fact('32비트 인터넷 주소', 'ipversion ipv4', 'ipv4');
fact('128비트 인터넷 주소', 'ipversion ipv6', 'ipv6');
fact('일반적으로 사용되는 인터넷 주소 표준이 아니다', 'other', 'ipv7|ipv8|ipv2|ipv5|ipv3');
fact('요청에 따라 동영상 제공', 'service vod', 'vod|주문형비디오|주문형비디오조회시스템');
fact('가상현실 기술', 'service vr', 'vr');
fact('콘텐츠를 전송받으며 재생한다', 'service streaming', 'streaming|스트리밍');
fact('화상 회의 서비스', 'service vcs', 'vcs');
fact('LTE망을 이용한 음성통화', 'service volte', 'volte');
fact('근거리 무선 LAN', 'service wifi', 'wifi|wi-fi|와이파이');
fact('매우 가까운 거리에서 무선 통신', 'service nfc', 'nfc');
fact('웹 블로그 게시', 'service blog', '블로그|blog');
fact('디지털 캐릭터로 자신을 표현', 'service avatar', '아바타|avatar');
fact('사용자 인터페이스의 기호', 'service icon', '아이콘|icon');
fact('감정 및 표현을 전달하는 그림이나 문자', 'service emoticon', '이모티콘|emoticon');
fact('방대한 데이터의 집합 및 분석 기술', 'service bigdata', '빅데이터|bigdata');
fact('관련 데이터를 조직적으로 저장한 모음', 'service database', '데이터베이스|database|데이터뱅크');
fact('네트워크에서 자원을 서비스로 제공한다', 'service cloud', '클라우드컴퓨팅|cloudcomputing|클라우드');
fact('여러 화면에서 콘텐츠를 이용하는 서비스', 'service nscreen', 'n스크린|n스크린서비스|n-screen');
fact('여러 정보통신 기술·서비스 결합', 'service convergence', '디지털컨버전스|디지털융합');
fact('사용자 간 연결 공유 서비스', 'service sns', 'sns|소셜네트워크서비스|소셜미디어');
fact('인터넷에서 주민번호 대신 본인 확인', 'identity ipin', 'i-pin|ipin|아이핀');
fact('개인 신분 확인용 식별 수단', 'identity', 'digi-pin|운전면허증번호|학생증번호|주민등록번호');
fact('사칭·기망으로 개인정보를 탈취한다', 'attack phishing', '피싱|phishing');
fact('이름 해석 등을 조작해 가짜 사이트로 유도', 'attack pharming', '파밍|pharming');
fact('네트워크 정보를 몰래 관찰한다', 'attack sniffing', '스니핑|sniffing|도청');
fact('주소·신원 등 송신 주체를 속인다', 'attack spoofing', '스푸핑|spoofing');
fact('정상 사용자의 서비스를 마비시킨다', 'attack dos', '서비스거부공격|서비스거부|dos공격|ddos공격|denialofservice');
fact('세션을 가로챈다', 'attack hijacking', '세션하이재킹|sessionhijacking');
fact('공격자 접근을 위한 우회 통로', 'attack backdoor', '백도어|backdoor|트랩도어|trapdoor');
fact('컴퓨터 시스템의 무단 침입 등', 'attack hacking', '해킹|hacking');
fact('사용자가 만드는 콘텐츠', 'service ucc', 'ucc|손수제작물');
fact('컴퓨터의 가장 작은 이진 표현 단위', 'dataunit bit', '비트|bit');
fact('비트 8개를 일반적으로 묶은 단위', 'dataunit byte', '바이트|byte');
fact('레코드를 묶어 저장한 파일', 'dataunit file', '파일|file');
fact('관련 필드들의 모음', 'dataunit record', '레코드|record');
fact('데이터 항목', 'dataunit field', '필드|field');
fact('CPU의 처리 단위', 'dataunit word', '워드|word');
fact('관찰·측정한 사실이나 값', 'dataunit raw', '자료|data|원자료');
fact('가공해 의미 있는 결과', 'dataunit info', '정보|information');
fact('산업재산권의 보호 대상 권리', 'ipright industrial', '특허권|상표권|디자인권|실용신안권|산업재산권|공업재산권');
fact('창작 표현물의 권리', 'ipright copyright', '저작권|저작인격권|저작재산권');
fact('새로운 기술 발전과 관련된 지식재산권', 'ipright newip', '신지식재산권');
fact('일반 재산권·청구권 등과 지식재산권을 구분한다', 'other', '부동산재산권|청구권|문화권|지식권|정보재산권');
fact('웹 브라우저의 기능을 확장하는 추가 프로그램','plugin','플러그인|plug-in|plugin');
fact('웹 요청 사이에서 상태 정보 등을 저장하는 데이터','cookie','쿠키|cookie');
fact('여러 웹사이트로 가는 연결 중심 사이트','hubsite','허브사이트');
fact('웹사이트의 URL을 저장해 재방문하기 위한 브라우저 기능','bookmark','즐겨찾기|북마크|bookmark');
fact('웹 브라우저 또는 운영체제 환경 변경','setting','인터넷옵션|환경설정');
fact('화면의 영상 또는 지정 범위를 저장하는 기능','capture','캡쳐|캡처|capture');
fact('정보를 찾는 기능','search','검색|search');
fact('악성코드 감염 예방','antivirusfeature','바이러스예방');
fact('악성코드 탐지 및 검사','antivirusfeature','바이러스검사|바이러스검색|바이러스탐지');
fact('악성코드 제거 또는 격리 처리','antivirusfeature','바이러스치료|바이러스제거');
fact('악성코드에 노출되는 상태','other','바이러스감염');
fact('역사적인 파일 또는 매크로·부트 바이러스','malware','cih|멜리사|melissa|미켈란젤로|예루살렘|jerusalem|미켈란젤로바이러스');
fact('바이러스 검사 제품','utility antivirus security','바이로봇|v3|알약');
fact('공통 자원이 서로에게 할당되어 진행할 수 없는 상태','deadlock','교착상태|deadlock');
fact('선택된 프로세스에 CPU 제어권을 인계','dispatch','디스패치|dispatch');
fact('처리 요청 순서를 결정하는 기준','priority','우선순위');
fact('처리할 프로세스를 선택하는 정책','scheduling','스케줄링|scheduling');
fact('개발 초기 내부 시험용 소프트웨어','alpha','알파버전');
fact('출시 전 사용자 테스트를 위한 버전','beta','베타버전');
fact('평가용 배포 후 구매 등 라이선스 조건에 따르는 유형','shareware','셰어웨어|쉐어웨어|shareware');
fact('기간 제한 체험판','trial','트라이얼버전|트라이얼웨어|평가판');
fact('무료 사용 조건으로 배포되는 소프트웨어','freeware','프리웨어|freeware');
fact('기존 소프트웨어 오류를 수정하는 업데이트','patch','패치버전|패치파일|패치');
fact('조직 내부용 네트워크','intranet','인트라넷|intranet');
fact('외부 협력자 등에게 허용된 범위의 내부 서비스 제공','extranet','엑스트라넷|extranet');
fact('전 세계의 상호 연결된 네트워크','internet','인터넷');
fact('인터넷 발전의 초기 연구망','arpanet','알파넷|아르파넷|arpanet');
fact('과거의 메일 전송 과금 제도 사례','other','온라인우표제');
fact('중복 서버에 동일한 콘텐츠 제공','mirror','미러사이트|미러링사이트|mirror');
fact('복사본 또는 다수 사이트의 일반적 표현','other','복사사이트|중복사이트|멀티사이트');
fact('연결을 미리 설정하는 데이터 교환 방식','exchange','회선교환|회선교환방식');
fact('메시지 단위 저장 후 전달','exchange','메시지교환|메시지교환방식');
fact('데이터를 패킷 단위로 나누어 전달','exchange','패킷교환|패킷교환방식');
fact('통신 기술의 표준 교환 방식 분류에 해당하지 않는 명칭','other','기계교환|기계교환방식');
fact('동영상 부호화 형식','videoformat','mpeg1|mpeg2|mpeg4|mpeg-1|mpeg-2|mpeg-4|h.264|h264|h.265|h265');
fact('정지 이미지 형식','imageformat','bmp|jpg|jpeg|gif|png|tiff|pcx|psd');
fact('온라인에서 신원을 드러내지 않고 활동하는 특성','cyberspace','익명성');
fact('온라인 참여와 접근을 허용하는 성격','cyberspace','개방성');
fact('온라인 상황에서 직접 대면하지 않는 성격','cyberspace','비대면성');
fact('온라인에서 정보가 빠르게 유통되는 성격','cyberspace','신속성');
fact('직접 얼굴을 마주하는 방식','other','대면성');
fact('영상 파일 형식 또는 동영상 데이터 컨테이너','videofile','mov|mpg|mpeg|wmv|avi|asf|mp4|mkv');
fact('음향 파일 형식','audiofile','mp3|wav|wma|aac|mid|midi');
fact('화면으로 결과를 출력하는 장치','output io display','LCD모니터|CRT모니터|PDP모니터');
fact('압축·해제 유틸리티','utility compression','WinACE|PKZIP|ARJ|ALZip');
fact('동영상 재생 응용 프로그램','application player','곰플레이어|GOMPlayer|윈도미디어플레이어');
fact('바이러스 감염을 예방하는 기능','antivirusfeature','예방');
fact('바이러스 감염 여부를 살펴보는 기능','antivirusfeature','검사');
fact('감염된 파일의 치료 또는 격리','antivirusfeature','치료');
fact('바이러스 유포·작성은 방어 기능이 아니다','other','바이러스제작|바이러스배포');
fact('파일 복사 또는 압축 기능','other','복사|압축');
fact('사용자가 쓸 수 있는 문서나 프로그램을 시연한다','demo','데모버전');
fact('뉴스 그룹 게시물을 주고받는 인터넷 서비스','netservice','Usenet|유즈넷');
fact('시작·종료 비트를 이용하거나 동기화하지 않고 전송하는 방식','timing async','비동기통신|비동기전송방식');
fact('데이터 범주별 요약 집계를 재배치하며 분석하는 표','pivot','피벗테이블|PivotTable');
fact('조건에 맞는 행을 선택해 보여주는 필터','filter','자동필터|고급필터');
fact('같은 범주를 기준으로 합계 등의 집계를 계산한다','subtotal','부분합');
fact('입출력 장치의 동작·접근을 관리한다','osrole','입출력장치관리|입력장치관리|출력장치관리');
fact('메모리 자원과 주소를 관리한다','osrole','메모리관리|기억장치관리');
fact('파일과 디렉터리, 저장 접근을 관리한다','osrole','파일시스템관리|파일관리');
fact('오디오 데이터를 재생하는 응용 프로그램의 기능','application','음악파일연주|음악파일재생');
fact('정보 전송 과정에서 신원을 확인한다','securitycomponent','인증');
fact('권한 없는 정보 공개를 막는 보안 목표이다','securitycomponent security','기밀성|비밀성');
fact('정보가 허가 없이 변경되는 것을 방지하는 보안 목표이다','securitycomponent','무결성');
fact('필요한 순간에 시스템과 정보에 접근할 수 있도록 하는 보안 목표이다','securitycomponent osmetric availability','가용성');
fact('악성코드 유형 중 하나','malware','바이러스|컴퓨터바이러스');
fact('수신자의 요청이나 동의 없이 대량으로 전달되는 메일','spam','스팸메일|스펨메일|SpamMail');
fact('수신자가 받은 일반 메일','mail','수신메일');
fact('수신 동의를 받은 메일','mail','옵트인메일|OptIn메일');
fact('발신자가 보낸 메일','mail','발신메일');
fact('제조 과정에서 미리 내용을 확정하는 비휘발성 읽기 전용 메모리','primary memory rom basic','Mask ROM|마스크롬');
const negative = /(?:아닌|않는|않은|거리가\s*먼|거리가\s*가장\s*먼|틀린|옳지|맞지|볼\s*수\s*없|해당하지|속하지)/;
function category(pattern, group, topic, statement){return {kind:'category',pattern, group, topic, statement};}
function answer(pattern, group, topic, statement){return {kind:'target',pattern,group,topic,statement};}
const rules = [
 category(/^(?:다음\s*중\s*)?(?:동영상\s*파일|동영상을\s*나타내는\s*확장자).*?(?:아닌|않는|않은|틀린|옳지|맞지)/,'videofile','동영상 파일 형식','MOV, WMV, AVI 등의 영상 파일을 MP3, WAV 등의 음향 파일과 구별한다.'),
 category(/백신\s*프로그램의?\s*(?:3대\s*)?기능.*?(?:아닌|않는|않은|먼|틀린|옳지|맞지)/,'antivirusfeature','백신 기능','예방·검사·치료는 백신의 주요 기능이다.'),
 answer(/(?:요약\s*및\s*분석|요약하고\s*분석).*?대화형\s*테이블/,'pivot','피벗 테이블','피벗 테이블은 자료 집계를 대화형으로 재구성한다.'),
 category(/운영체제의\s*역할.*?(?:아닌|않는|않은|먼|틀린|옳지|맞지)/,'osrole','운영체제 자원 관리','운영체제는 입출력 장치, 메모리, 파일 등 시스템 자원을 관리한다.'),
 category(/보안의\s*4대\s*요소.*?(?:아닌|않는|않은|먼|틀린|옳지|맞지)/,'securitycomponent','보안 목표','기밀성, 무결성, 가용성과 인증을 구별한다.'),
 answer(/무차별적으로\s*메일.*?광고성\s*메일/,'spam','스팸 메일','수신자의 요청이나 동의 없이 다량 발송하는 광고성 메일이다.'),
 {...answer(/(?:일정\s*기간).*?(?:사용할\s*수|사용해).*?(?:소프트웨어|프로그램)/,'trial','시험용 제한 소프트웨어','트라이얼은 일정 기간 시험 이용 후 구매 등을 결정하도록 하는 체험판이다.'), ambiguousGroup:'shareware'},
 category(/백신\s*프로그램의\s*기능.*?(?:아닌|않는|않은|먼|틀린|옳지|맞지)/,'antivirusfeature','백신 프로그램 기능','백신의 대표 기능은 예방, 탐지, 검사, 제거·격리이다.'),
 category(/(?:바이러스|악성코드)의\s*종류.*?(?:아닌|않는|않은|먼|틀린|옳지|맞지)/,'malware','바이러스와 백신','CIH, 멜리사, 미켈란젤로는 역사적 바이러스이고 V3와 바이로봇은 백신 제품이다.'),
 category(/데이터\s*교환\s*방식.*?(?:아닌|않는|않은|먼|틀린|옳지|맞지)/,'exchange','데이터 교환 방식','회선교환, 메시지교환, 패킷교환은 대표적인 데이터 교환 방식이다.'),
 category(/동영상\s*압축.*?(?:아닌|않는|않은|먼|틀린|옳지|맞지)/,'videoformat','영상 파일과 압축 형식','MPEG와 H.264는 동영상 부호화 규격이고 BMP는 정지 이미지 형식이다.'),
 category(/사이버\s*공간의\s*특징.*?(?:아닌|않는|않은|먼|틀린|옳지|맞지)/,'cyberspace','사이버 공간 특징','비대면성, 익명성, 개방성, 신속성은 대표적으로 설명되는 온라인 환경 특성이다.'),
 answer(/(?:절차나\s*규범이\s*되는\s*통신\s*규약|통신을\s*위하여\s*사용되는\s*규칙과\s*약속)/,'protocol_generic','통신 규약','프로토콜은 시스템 간 통신을 위해 합의한 규칙이다.'),
 answer(/자주\s*(?:가는|방문하는).*?사이트.*?저장.*?기능/,'bookmark','웹 브라우저 즐겨찾기','즐겨찾기는 다시 방문할 웹주소를 저장한다.'),
 answer(/방문\s*기록.*?(?:사용자와\s*웹사이트|웹\s*사이트와\s*사용자).*?매개/,'cookie','쿠키','브라우저가 웹 서버와 상태를 유지할 때 쿠키를 이용할 수 있다.'),
 answer(/(?:프로세스|작업).*?자원.*?(?:무한정|무한히).*?기다리/,'deadlock','교착상태','프로세스들이 상호 자원 해제를 기다려 계속 진행하지 못하는 상태이다.'),
 answer(/(?:정식\s*출시|정식\s*배포).*?사용자.*?테스트.*?공개/,'beta','소프트웨어 배포 유형','베타는 정식 배포 전 사용자의 테스트와 의견을 받기 위한 버전이다.'),
 answer(/기업\s*내부.*?네트워크.*?(?:업무|정보\s*공유)/,'intranet','인트라넷','조직 내부에 구축한 네트워크 서비스이다.'),
 answer(/(?:동일한|같은)\s*내용.*?사이트.*?(?:부하|다른)|서버의?\s*부하.*?동일한\s*내용/,'mirror','미러 사이트','같은 내용을 다른 서버에 제공해 접근 분산 등에 활용한다.'),
 answer(/(?:양쪽|양쪽\s*방향|양\s*방향).*?(?:동시\s*전송|동시에\s*전송).*?(?:불가능|할\s*수\s*없)/,'halfduplex','반이중 전송','양 방향 전송은 가능하지만 동시 송신과 수신은 불가능하다.'),
 category(/(?:주\s*기억\s*장치|주기억장치)의?\s*(?:종류)?(?:로|가|에|중).*?(?:아닌|않는|않은|먼|틀린|맞는|알맞은|옳은|해당하는)/,'primary','주기억장치 구분','RAM과 ROM은 전통적인 주기억장치의 범주에 속한다.'),
 category(/(?:영상|동영상|비디오|영화)\s*(?:편집|제작).*(?:소프트웨어|프로그램).*?(?:아닌|않는|않은|먼|틀린|맞는|알맞은|옳은|해당하는)/,'video','영상 편집 프로그램','Premiere, Movie Maker, Vegas, Final Cut은 동영상 편집에 이용된다.'),
 category(/(?:오디오|소리|음향|사운드)\s*(?:편집|제작).*(?:소프트웨어|프로그램).*?(?:아닌|않는|않은|먼|틀린|맞는|알맞은|옳은|해당하는)/,'audio','음향 편집과 음악 제작','GoldWave 등의 오디오 편집기와 음악 제작 소프트웨어의 사용 분야를 구분한다.'),
 category(/(?:유틸리티|유틸리티\s*프로그램)(?:의\s*종류)?(?:로|가|에|중).*?(?:아닌|않는|않은|먼|틀린|맞는|알맞은|옳은|해당하는)/,'utility','유틸리티 프로그램','압축, 악성코드 검사, 파일 전송 등 시스템 이용을 지원하는 프로그램은 유틸리티로 분류한다.'),
 category(/(?:응용\s*(?:소프트웨어|프로그램))(?:의\s*종류)?(?:로|가|에|중).*?(?:아닌|않는|않은|먼|틀린|맞는|알맞은|옳은|해당하는)/,'application','응용 소프트웨어','사용 목적의 업무, 작성, 편집 및 계산 등의 기능을 처리하는 프로그램이다.'),
 answer(/(?:해결해야\s*하는\s*(?:질문|과제)|문제점.*?해결해야)/,'algproblem','문제 해결 용어','문제는 해결할 대상으로 주어진 질문이나 과제이다.'),
 answer(/알고리즘.*?(?:마지막\s*단계|최종\s*단계).*?(?:수행|해당)/,'algevaluation','문제 해결 과정','실행 후 결과를 요구사항과 비교하는 평가 단계가 필요하다.'),
 answer(/(?:여러\s*(?:명|사용자)|다수의\s*사용자).*?(?:시간을\s*분할|시간을\s*나누|정해진\s*시간)/,'timeshare','시분할 처리','시분할은 CPU 시간을 여러 작업이나 이용자에게 배정한다.'),
 answer(/(?:두\s*개\s*이상|여러\s*개)의?\s*(?:중앙\s*처리\s*장치|CPU|프로세서).*?(?:동시에|병행)/i,'multiprocessing','다중 처리','둘 이상의 처리 장치에서 여러 작업을 동시에 수행한다.'),
 answer(/(?:확대.*?계단\s*현상.*?(?:않|없)|선이나\s*면으로\s*이미지를\s*표현|수학적\s*(?:공식|수식).*?이미지)/,'vector','벡터 이미지','벡터는 기하학적 도형을 수학적으로 표현하고 확대 시에도 선의 형태를 유지한다.'),
 answer(/(?:작은\s*점들의\s*집합|픽셀의?\s*집합).*?(?:표현|이미지)/,'raster','래스터 이미지','래스터는 개별 픽셀의 배열로 그림을 표현한다.'),
 answer(/(?:중앙\s*(?:컴퓨터|장치).*?중심|중심.*?중앙\s*(?:컴퓨터|장치)).*?(?:노드|단말|연결)/,'star','성형 토폴로지','성형 네트워크는 중앙 장비에 여러 단말을 연결한다.'),
 answer(/(?:공통\s*(?:통신\s*)?회선|하나의\s*통신\s*회선).*?(?:노드|단말).*?(?:접속|연결)/,'bus_topology','버스형 토폴로지','공유하는 전송로에 여러 노드를 연결한다.'),
 answer(/(?:고리\s*모양|고리\s*형태|원형\s*형태).*?(?:연결|접속)/,'ring','링형 토폴로지','노드들은 고리 모양의 전송 경로를 이루도록 연결된다.'),
 answer(/(?:감쇠된\s*신호|약해진\s*신호|신호를\s*재생).*?(?:증폭|재생|장비)/,'repeater','리피터','거리가 길어지면서 약해지는 신호를 재생하여 전송한다.'),
 answer(/(?:동종의?\s*LAN|LAN과\s*LAN).*?(?:연결|상호\s*접속)/i,'bridge','브리지','브리지는 데이터 링크 계층에서 LAN 구간을 연결한다.'),
 answer(/(?:디지털\s*신호.*?아날로그\s*신호|아날로그\s*신호.*?디지털\s*신호).*?(?:변조.*?복조|변환.*?장치)/,'modem','모뎀','모뎀은 전송 매체에 적합하도록 변조와 복조를 수행한다.'),
 answer(/논리적.*?브로드캐스트\s*도메인.*?(?:나누|분할|구분)/i,'vlan','VLAN','물리 배치와 별개로 논리적인 브로드캐스트 영역을 구성한다.'),
 answer(/(?:ip\s*주소|네트워크\s*주소).*?(?:자동\s*할당|동적\s*할당).*?(?:프로토콜|서비스)/i,'dhcp','DHCP','DHCP는 IP 주소와 기타 네트워크 설정을 자동 구성한다.'),
 answer(/(?:전자\s*우편|메일)(?:을|를|의)?\s*(?:보내기|송신|발송)(?:를|에|할|하는|하기|용)?\s*(?:위한|사용하는)?\s*프로토콜/,'smtp','SMTP','SMTP는 메일을 발송하고 메일 서버 간에 전달한다.'),
 answer(/(?:전자\s*우편|메일).*?(?:서버에.*?보관|상태.*?동기화|제목만.*?본문의 내용을 전송).*?프로토콜/,'imap','IMAP','서버에 저장된 사서함 및 폴더 상태를 여러 클라이언트에서 관리한다.'),
 answer(/(?:중대형|중간\s*규모).*?통신망.*?사용/,'b','클래스풀 주소 분류','구 B 클래스는 중규모 유니캐스트 망에 쓰였다.'),
 answer(/(?:소규모|작은\s*규모).*?통신망.*?사용/,'c','클래스풀 주소 분류','구 C 클래스는 소규모 유니캐스트 망에 쓰였다.'),
 answer(/(?:4\s*세대|4g|lte)\s*(?:망|이동\s*통신).*?음성\s*통화/i,'volte','VoLTE','LTE의 IP 패킷망을 이용하는 음성 통화 서비스이다.'),
 answer(/(?:근거리\s*무선\s*통신|가까운\s*거리).*?(?:rfid|태그)|(?:rfid|무선\s*태그).*?근거리\s*통신/i,'nfc','NFC','매우 가까운 거리의 장치 간 데이터 교환 방식이다.'),
 answer(/(?:하나의\s*기기|하나의\s*서비스).*?(?:모든|다양한)\s*정보\s*통신\s*기술.*?(?:융합|묶)/,'convergence','디지털 컨버전스','서로 다른 정보 통신 기술·서비스를 하나로 묶는 융합 개념이다.'),
 answer(/(?:데이터|전송.*?패킷).*?(?:몰래\s*보|몰래\s*읽|몰래\s*엿|도청).*?(?:행위|기법)/,'sniffing','스니핑','통신 데이터를 몰래 읽거나 관찰하여 정보를 얻는 유형이다.'),
 category(/(?:입력\s*장치|입력받는\s*장치)(?:의\s*종류)?(?:로|가|에|에\s*속하|에\s*해당|는|중).*?(?:아닌|않는|않은|먼|틀린|않은|맞는|알맞은|옳은|해당하는)/,'input','입력장치와 출력장치','입력장치는 데이터나 명령을 컴퓨터로 넣고 출력장치는 처리 결과를 밖으로 전달한다.'),
 category(/출력\s*장치(?:의\s*종류)?(?:로|가|에|중).*?(?:아닌|않는|않은|먼|틀린|맞는|알맞은|옳은|해당하는)/,'output','입력장치와 출력장치','입력장치와 출력장치는 컴퓨터와 사용자 사이를 연결하며 모니터와 프린터는 출력이다.'),
 category(/입\s*출력\s*장치.*?(?:아닌|않는|않은|먼|틀린|맞는|알맞은|옳은|해당하는)/,'io','입출력장치','입출력 장치는 외부 데이터 입력이나 결과 출력에 사용된다.'),
 category(/보조\s*기억\s*장치(?:의\s*종류)?(?:로|가|에|중).*?(?:아닌|않는|않은|먼|틀린|맞는|알맞은|옳은|해당하는)/,'secondary','보조기억장치','보조기억장치는 저장 데이터를 장기간 유지한다.'),
 category(/(?:pc|PC)\s*운영\s*체제(?:의\s*종류)?(?:로|가|에|와|중).*?(?:아닌|않는|않은|먼|틀린|맞는|알맞은|옳은|해당하는)/,'pc','PC 운영체제와 모바일 운영체제','Windows, macOS, Linux 등은 개인용 컴퓨터에 쓰이고 Android와 iOS는 주로 모바일에 쓰인다.'),
 category(/모바일\s*운영\s*체제(?:의\s*종류)?(?:로|가|에|와|중).*?(?:아닌|않는|않은|먼|틀린|맞는|알맞은|옳은|해당하는)/,'mobile','PC 운영체제와 모바일 운영체제','Android와 iOS는 대표적인 모바일 운영체제이다.'),
 category(/운영\s*체제의?\s*종류(?:에\s*해당|로|가|중).*?(?:아닌|않는|않은|먼|틀린|맞는|알맞은|옳은|해당하는)/,'os','운영체제의 분류','운영체제는 컴퓨터의 자원을 관리하며 응용 소프트웨어나 기업명과 구별된다.'),
 category(/알고리즘의?\s*표현\s*(?:방법|방식).*?(?:아닌|않는|않은|먼|틀린|맞는|알맞은|옳은|해당하는)/,'algorithmform','알고리즘의 표현','자연어, 의사코드, 순서도는 전통적인 알고리즘 표현 방법이다.'),
 category(/알고리즘.*(?:구성\s*(?:요소|조건)|성립\s*조건).*?(?:아닌|않는|않은|먼|틀린|맞는|알맞은|옳은|해당하는)/,'algcondition','알고리즘의 성립 조건','입력, 출력, 명확성, 유한성, 유효성이 대표 조건이다.'),
 category(/멀티\s*미디어의?\s*특징(?:으로|이|에|중).*?(?:아닌|않는|않은|먼|틀린|맞는|알맞은|옳은|해당하는)/,'multimedia','멀티미디어의 대표 특성','디지털화, 통합성, 상호작용성, 비선형성이 대표 특성이다.'),
 category(/유선\s*(?:전송\s*)?매체(?:가|로|에|중).*?(?:아닌|않는|않은|먼|틀린|맞는|알맞은|옳은|해당하는)/,'wired','유선 전송 매체','꼬임선, 동축케이블, 광섬유는 유선 매체이며 전파 매체와 구분된다.'),
 category(/(?:전자\s*우편|메일)\s*(?:관련|의|을\s*위한)\s*프로토콜.*?(?:아닌|않는|않은|먼|틀린|맞는|알맞은|옳은|해당하는)/,'mail','메일 프로토콜','SMTP는 송신, POP과 IMAP은 수신·관리, MIME은 복합 콘텐츠를 지원한다.'),
 category(/백신\s*프로그램의?\s*종류.*?(?:아닌|않는|않은|먼|틀린|맞는|알맞은|옳은|해당하는)/,'antivirus','백신 프로그램','바이러스와 기타 악성코드를 검사하는 프로그램의 예는 V3, Avast, Avira, McAfee이다.'),
 category(/(?:압축\s*(?:프로그램|유틸리티)|파일\s*압축\s*프로그램).*?(?:아닌|않는|않은|먼|틀린|맞는|알맞은|옳은|해당하는)/,'compression','파일 압축 유틸리티','WinZip, WinRAR, 알집 등의 프로그램은 파일 압축과 해제를 제공한다.'),
 category(/웹\s*브라우저(?:의\s*종류)?(?:로|가|에|중).*?(?:아닌|않는|않은|먼|틀린|맞는|알맞은|옳은|해당하는)/,'browser','웹 브라우저','웹 페이지를 가져와 표시하는 프로그램이 브라우저이다.'),
 category(/지식\s*재산권(?:의\s*(?:종류|분류))?(?:로|이|에|중).*?(?:아닌|않는|않은|먼|틀린|맞는|알맞은|옳은|해당하는)/,'ipright','지식재산권 분류','저작권, 산업재산권과 신지식재산권은 지식재산권에 속한다.'),
 answer(/(?:사용자의\s*선택|다양한\s*방향).*?(?:데이터|정보).*?처리|데이터.*?(?:다양한\s*방향|사용자의\s*선택)/,'nonlinear','멀티미디어 비선형성','사용자의 선택에 따라 정보 접근 경로가 달라지는 것이 비선형성이다.'),
 answer(/정보\s*제공자.*?사용자.*?상호\s*작용/,'interaction','멀티미디어 상호작용성','제공자와 이용자의 상호작용에 따라 정보 전달이 이루어진다.'),
 answer(/텍스트.*?사운드.*?(?:영상|동영상).*?통합/,'integration','멀티미디어 통합성','서로 다른 매체를 한데 결합하는 것이 통합성이다.'),
 answer(/아날로그.*?디지털.*?변환.*?통합/,'digital','멀티미디어 디지털화','정보를 디지털 데이터로 변환해 처리하는 것이 디지털화이다.'),
 answer(/(?:한쪽\s*방향으로만|한\s*방향으로만|일방적으로\s*전송|일방향.*전송)/,'simplex','통신의 단방향 방식','단방향은 한 방향으로만 송신할 수 있다.'),
 answer(/(?:동시(?:에)?\s*(?:양쪽\s*방향으로\s*)?(?:전송|송신|송수신).*?(?:불가능|할\s*수\s*없)|교대로\s*송수신|동시\s*송수신은?\s*불가능)/,'halfduplex','통신의 반이중 방식','반이중은 양쪽 방향으로 교대로 통신한다.'),
 answer(/(?:동시에\s*양쪽\s*방향으로|양쪽\s*방향으로\s*(?:통신의\s*)?동시\s*전송|동시에\s*송수신\s*가능|시간적\s*간격\s*없이\s*양방향|전화기나\s*인터넷이\s*사용)/,'fullduplex','통신의 전이중 방식','전이중은 두 방향으로 동시에 송수신할 수 있다.'),
 answer(/각\s*비트.*?(?:여러\s*개|여러\s*경로).*?동시.*?전송/,'parallel','병렬 전송','여러 비트를 여러 경로를 통해 동시에 보내는 방식이다.'),
 answer(/(?:한\s*비트씩\s*순차|하나의\s*전송\s*매체.*?한\s*비트씩)/,'serial','직렬 전송','비트를 한 전송 경로에서 순차적으로 보낸다.'),
 answer(/(?:cpu|중앙\s*처리\s*장치).*?주\s*기억\s*장치.*?속도\s*차/i,'cache','캐시 메모리','캐시 메모리는 CPU와 주기억장치 사이의 속도 차이를 완화한다.'),
 answer(/(?:cpu|중앙\s*처리\s*장치).*?주\s*기억\s*장치.*?데이터\s*전송.*?통로/i,'bus','시스템 버스','시스템 버스는 컴퓨터 내부 장치 사이의 데이터와 제어 신호를 전달한다.'),
 answer(/(?:자료를\s*일정량|일정량\s*또는\s*일정\s*기간).*?한꺼번에\s*처리/,'batch','일괄 처리 방식','데이터를 모아 한 번에 처리한다.'),
 answer(/(?:여러\s*개의\s*컴퓨터|컴퓨터를\s*통신\s*회선).*?하나의\s*작업.*?처리/,'distributed','분산 처리 방식','연결된 여러 시스템이 작업 처리를 나누어 수행한다.'),
 answer(/(?:서로\s*다른\s*프로토콜|프로토콜\s*구조가\s*전혀\s*다른|프로토콜의\s*변환).*?(?:관문|연결|결합)/,'gateway','게이트웨이','게이트웨이는 서로 다른 통신 체계를 연결하는 관문 역할을 한다.'),
 answer(/(?:적절한|최적의)\s*(?:전송\s*)?경로.*?(?:선택|결정).*?데이터/,'router','라우터','라우터는 패킷 전달 경로를 결정한다.'),
 answer(/(?:약속한|약속한\s*통신|절차나\s*규범|원활하게\s*수행).*?통신\s*규약|통신\s*규약(?:을|은|으로)?\s*(?:무엇|알맞|맞|옳)/,'protocol_generic','통신 규약','프로토콜은 시스템 간의 통신을 위한 규약이다.'),
 answer(/(?:도메인|도메인\s*네임).*?(?:숫자\s*형태의|숫자로\s*된|IP\s*주소).*?(?:변환|해석)/i,'dns','DNS 이름 해석','DNS는 도메인 이름에 관련된 IP 주소 등의 레코드를 조회한다.'),
 answer(/파일\s*(?:송수신|송\s*수신|전송).*?프로토콜(?:로|은|을)?\s*(?:알맞|무엇|옳|맞)/,'ftp','FTP 파일 전송','FTP는 파일 송수신에 사용하는 프로토콜이다.'),
 answer(/(?:하이퍼텍스트|웹\s*문서).*?전송.*?프로토콜/,'http','HTTP 웹 전송','HTTP는 웹 자원을 요청하고 응답하는 프로토콜이다.'),
 answer(/(?:시간|시각).*?동기화.*?프로토콜/,'ntp','NTP 시각 동기화','NTP는 네트워크 장비의 시간을 동기화한다.'),
 answer(/(?:멀티캐스트용|멀티캐스트에\s*사용).*?주소|멀티캐스트.*?클래스/,'d','클래스풀 IPv4 주소','클래스풀 체계에서 D 클래스는 멀티캐스트에 사용된다.'),
 answer(/국가나\s*대형\s*통신망.*?사용/,'a','클래스풀 IPv4 주소','구 A 클래스는 대규모 유니캐스트 네트워크에 사용했다.'),
 answer(/(?:주문형\s*(?:비디오|영상)|원하는\s*시간에\s*제공.*?맞춤영상|원하는\s*시간.*?영화.*?이용)/,'vod','VOD 서비스','VOD는 이용자가 원하는 시간에 주문형으로 영상을 볼 수 있도록 제공한다.'),
 answer(/(?:주민\s*(?:등록)?\s*번호\s*대신).*?(?:본인|신분).*?확인/,'ipin','본인 확인 수단','아이핀은 주민등록번호를 직접 제공하는 대신 이용할 수 있는 본인확인 수단이다.'),
 answer(/(?:대량\s*접속\s*신호|대량의\s*트래픽|서버가\s*마비).*?(?:마비|서버|해킹)/,'dos','서비스 거부 공격','DoS는 서버 등의 정상 사용을 방해한다.'),
 answer(/(?:위장\s*사이트|이메일).*?(?:개인\s*정보를\s*빼내|개인\s*정보 탈취)/,'phishing','피싱','피싱은 가짜 사이트나 메시지 등으로 속여 정보를 얻는다.'),
 answer(/(?:2\s*진수.*?0.*?1|정보의?\s*최소\s*(?:표현|단위))/,'bit','데이터 표현 단위','비트는 0 또는 1을 표현하는 최소 이진 단위이다.'),
 answer(/(?:자료를\s*가공한\s*결과|자료를\s*가공.*?결과|처리된\s*자료.*?의미)/,'info','자료와 정보','정보는 자료를 목적에 맞게 처리해 얻은 유용한 결과이다.'),
 answer(/명령을\s*내린\s*후\s*결과를\s*얻을\s*때까지|수치가\s*낮을\s*수록\s*좋은.*?(?:운영체제|성능)|운영체제.*?수치가\s*낮을\s*수록\s*좋은/,'latency','운영체제 평가 지표','응답시간은 짧을수록 좋으며 처리량, 가용성, 신뢰도는 높을수록 좋다.'),
 answer(/(?:방대한|막대한)\s*(?:양|량).*?정형.*?비정형.*?데이터/,'bigdata','빅데이터','빅데이터는 일반적인 기존 처리 방식만으로 다루기 어려운 방대한 정형·비정형 데이터를 포함한다.')
];

// Full statements are checked only under the corresponding complete prompt.
// Every option must match a separately reasoned exact statement.
const fullStatementRules = [];
function statementRule(prompts, wanted, statements) {
  const options = new Map();
  for (const [truth, reason, aliases] of statements) {
    for (const alias of aliases.split('|')) options.set(clean(alias), { truth, reason });
  }
  for (const prompt of prompts) fullStatementRules.push({ prompt: clean(prompt), wanted, options });
}
statementRule(['다음 중 IPv4에 대한 설명으로 옳지 않은 것은?'], false, [
  [true,'IPv4 주소의 크기는 32비트이다.','32bit 크기이다.|32비트로 구성된다.|총 32비트의 크기를 갖는다.'],
  [true,'점으로 구분하는 IPv4 표기는 8비트씩 네 옥텟이다.','8bit씩 4개의 필드로 구성되어 있다.|4개의 필드로 구성되어 있다.'],
  [true,'점으로 구분한 10진수 표기를 사용한다.','각 필드는 마침표로 구분된다.|각 필드는 점(.)으로 구분한다.|각 필드는 마침표(.)로 구분한다.'],
  [true,'10진수 옥텟 값 범위는 0~255이다.','0부터 255의 숫자로 표시된다.'],
  [false,'각 옥텟에는 0이 포함되며 256은 들어갈 수 없다.','숫자(1~256)로 표시된다.'],
  [false,'16비트씩 여덟 필드는 IPv6의 확장 표기이다.','16비트씩 8개의 필드로 구성된다.'],
  [false,'시험의 일반적인 IPv4 주소 표기는 점으로 구분한 10진수이다.','각 필드는 16진수로 표시한다.'],
  [false,'128비트는 IPv6 주소의 크기이다.','128비트로 구성된다.'],
]);
statementRule(['다음 중 기억장치에 대한 설명으로 올바른 것은?','다음 중 주기억장치에 대한 설명으로 옳지 않은 것은?'], true, [
  [true,'주기억장치는 CPU가 직접 주소를 지정하고 접근할 수 있는 기억장치이다.','주기억장치 : CPU가 직접 접근하여 처리|주기억장치는 CPU가 직접 접근하여 처리할 수 있다.|CPU가 직접 접근하여 처리할 수 있다.'],
  [true,'주기억장치는 실행 중인 프로그램과 데이터가 보관되는 공간이다.','현재 수행 중인 프로그램 및 데이터를 임시로 저장하는 기억장치이다.|현재 수행중인 프로그램 및 데이터를 임시로 저장하는 기억장치이다.'],
  [true,'일반적인 주기억장치는 보조기억장치보다 접근 속도가 빠르며 용량이 작고 단위 용량당 가격이 높다.','주기억장치는 보조기억장치에 비해 속도가 빠르다.|보조기억장치에 비해 속도가 빠르다.|보조기억장치에 비해 속도는 빠르나 상대적으로 가격이 비싸다.|보조기억장치에 비해 속도가 빠르지만 저장 용량이 작다.'],
  [true,'RAM과 ROM은 전통적인 교재의 주기억장치 분류에 속한다.','RAM, ROM이 대표적이다.'],
  [true,'일반 RAM의 데이터는 전원 차단 시 소실된다.','RAM은 전원이 차단되면 기억된 내용이 지워지는 휘발성 기억장치이다.'],
  [false,'일반 RAM은 휘발성이며 정전 시 보존되지 않는다.','RAM : 전원이 차단되어도 저장된 내용이 지워지지 않는 비휘발성 기억장치|RAM은 전원이 차단되어도 저장된 내용이 지워지지 않는 비휘발성 기억장치이다.'],
  [false,'ROM은 일반 RAM과 달리 비휘발성 기억장치이다.','ROM : 전원이 차단되면 기억된 내용이 지워지는 휘발성 기억장치|ROM은 전원이 차단되면 기억된 내용이 지워지는 휘발성 기억장치이다.'],
  [false,'대용량 자료의 지속적 보관은 보조기억장치의 기능이다.','주기억장치 : 대량의 자료를 반영구적으로 저장할 수 있는 기억장치|주기억장치는 대량의 자료를 반영구적으로 저장 할 수 있는 기억장치이다.|대량의 자료를 반영구적으로 저장할 수 있는 기억장치이다.'],
  [false,'실행 중인 프로그램의 임시 보관은 주기억장치의 일반적 역할이다.','보조기억장치는 현재 수행 중인 프로그램 및 데이터를 임시로 저장한다.'],
  [false,'RAM은 일반적으로 읽고 쓸 수 있는 기억장치이다.','RAM은 저장된 내용을 읽을 수만 있는 읽기 전용 기억장치이다.'],
  [false,'일반적으로 주기억장치는 보조기억장치보다 용량이 작다.','보조기억장치에 비해 저장 용량이 크다.|보조기억장치에 비해 속도가 빠르고 저장용량도 크다.'],
  [false,'ROM은 일반 RAM과 같은 자유로운 쓰기를 전제로 하지 않는 기억장치이다.','ROM은 읽고 쓰는 것이 자유로운 기억장치 이다.'],
]);
fullStatementRules.find(rule => rule.prompt===clean('다음 중 주기억장치에 대한 설명으로 옳지 않은 것은?')).wanted = false;
statementRule(['다음 중 인터넷의 순기능으로 올바르지 않은 것은?'], false, [
  [true,'인터넷을 통한 학습은 교육 접근성을 높인다.','온라인 학습|온라인 교육|인터넷 교육'],
  [true,'인터넷 정보 검색은 필요한 정보에 접근하게 한다.','정보 검색'],
  [true,'인터넷 상담은 상담 서비스에 접근하게 한다.','사이버 상담'],
  [true,'온라인 쇼핑은 원격 상품 구매를 가능하게 한다.','인터넷 쇼핑'],
  [false,'도박 사이트 이용은 인터넷의 사회적 위험에 해당한다.','도박 사이트|사이버 도박'],
  [false,'과도한 인터넷 사용으로 일상 기능이 손상되는 것은 역기능이다.','인터넷 중독'],
]);
statementRule(['다음 중 인터넷의 역기능으로 올바르지 않은 것은?'], false, [
  [true,'사적인 정보의 무단 노출은 개인정보·사생활 침해이다.','프라이버시 침해'],
  [true,'컴퓨터 및 인터넷을 통한 범죄는 정보 사회의 역기능이다.','컴퓨터를 이용한 범죄|도박 사이트'],
  [true,'온라인에 치우쳐 대인 관계가 약해지는 것은 사회적 역기능이다.','인간 소외 현상'],
  [true,'인터넷 사용의 조절 실패는 일상생활을 방해할 수 있다.','인터넷 중독'],
  [true,'저작물의 무단 이용 또는 청소년에게 유해한 콘텐츠의 유통은 부정적 영향이다.','저작권 침해|청소년 유해 사이트'],
  [false,'자동화는 정보기술을 활용해 업무 편의와 생산성을 높인다.','가정과 사무실의 자동화'],
  [false,'인터넷으로 금융 업무 또는 교육 서비스에 접근하는 것은 순기능이다.','인터넷 뱅킹|온라인 학습'],
]);
// The preceding group records whether the example is an adverse function.
statementRule(['다음 중 전자 메일 주소 형식으로 옳은 것은?'], true, [
  [true,'메일 주소는 local-part@domain 순으로 작성한다.','ID@Domain'],
  [false,'도메인이 @ 뒤에 위치해야 하므로 순서가 역전되었다.','Domain@ID'],
  [false,'비밀번호는 이메일 주소의 도메인 또는 로컬 부분을 나타내지 않는다.','ID@Password|Password@ID|ID.Domain@Password|Domain.Password@ID'],
]);
statementRule(['LAN의 특징에 대한 설명으로 가장 거리가 먼 것은?'], false, [
  [true,'LAN에 연결된 기기들은 통신할 수 있다.','네트워크 내의 정보기기와 통신이 가능하다.'],
  [true,'LAN을 구성하는 여러 시스템은 연결된 자원을 공유할 수 있다.','망에 포함된 자원을 공유한다.'],
  [true,'적절하게 설계된 LAN은 장비 추가와 배치 변경을 지원한다.','확장성과 재배치성이 좋다.|확장성과 재비치성이 좋다.'],
  [false,'LAN에는 고속 데이터 통신이 가능한 유·무선 전송 기술이 있다.','광대역 전송 매체 사용으로 고속 통신은 불가능하다.'],
]);

// Only a complete set of four independently recognized choices is accepted.
// Ambiguous groupings are reported separately and never used as confirmation.
export function ruleReview(question) {
  if (question.images?.length || question.choices.some(c => c.images?.length)) return null;
  for (const rule of fullStatementRules) {
    if (clean(question.text) !== rule.prompt) continue;
    const statements = question.choices.map(choice => rule.options.get(clean(choice.text)));
    if (statements.length !== 4 || statements.some(statement => !statement)) continue;
    const matches = statements.map(statement => statement.truth === rule.wanted);
    const selected = matches.flatMap((match, index) => match ? [question.choices[index].number] : []);
    if (selected.length !== 1) continue;
    return { expected: selected[0], options: statements.map((statement, index) => ({
      number: question.choices[index].number, matchesRequested: matches[index], reason: statement.reason
    })), method: 'strict-statement-rule' };
  }
  const options = question.choices.map(c => lookup(c.text));
  if (options.some(x => !x) || options.length !== 4) return null;
  for (const rule of rules) {
    if (!rule.pattern.test(question.text)) continue;
    if (rule.ambiguousGroup && options.some(option=>option.groups.has(rule.ambiguousGroup))) continue;
    const values = options.map(option => option.groups.has(rule.group));
    const wanted = rule.kind === 'category' ? !negative.test(question.text) : true;
    if (rule.kind === 'target' && negative.test(question.text)) continue;
    const selected = values.flatMap((value,index) => value === wanted ? [question.choices[index].number] : []);
    if (selected.length !== 1) continue;
    return { expected: selected[0], topic: rule.topic, body: rule.statement, options: options.map((option,index) => ({ number: question.choices[index].number, matchesRequested: values[index] === wanted, reason: option.meaning })), method: 'strict-rule' };
  }
  return null;
}
