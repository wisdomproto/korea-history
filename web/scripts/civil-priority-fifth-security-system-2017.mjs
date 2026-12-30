export default function(review){
const s='9급-국가직-공무원-정보시스템보안',p='cs20170408';
const r=(n,a,t,f,k='',o='',q='')=>review(s,p,n,a,t,f.split('|'),k,o,q);
r(1,2,'세션 관리','계정·비밀번호 관리는 자격증명 관리다.|세션관리는 활성 접속의 생성·유지·종료·만료 제어다.|파일 관리는 자원 관리다.|로그 관리는 활동 기록 및 감사다');
r(2,3,'HTTP 쿠키','사이트별 쿠키 목적·값 다를 수 있다.|장바구니 상태 추적에 이용 가능하다.|쿠키 자체는 실행 프로그램이 아니며 바이러스 스스로 전파하지 않는다.|세션·방문 추적에 사용될 수 있다');
r(3,1,'웹 취약점과 물리적 도청','숄더서핑은 사람의 화면·입력 훔쳐보기다.|XSS는 웹 스크립트 실행 취약점이다.|SQL Injection 웹 질의 입력 취약점이다.|CSRF 웹 요청 위조 취약점이다');
r(4,1,'FTP Bounce','FTP Bounce는 제3자 목적지 데이터 연결을 허용하는 설계 위험이다.|LAND는 동일 출발지 목적지 IP 관련이다.|TFTP 별도 파일전송 프로토콜이다.|Smurf ICMP 반사 서비스거부이다');
r(5,2,'경로 추적 방어','$는 셸 변수 등 메타문자다.|/ 경로구분자를 이용한 경로 조작 위험에 대해 정규화와 허용목록 검증 필요하다.|--는 SQL 주석 등과 관련한다.|>는 HTML 또는 셸 리다이렉션에 관련한다');
r(6,4,'Linux shadow 기록','ㄱ 패스워드 해시 필드다.|ㄴ 마지막 변경일이다.|ㄷ 최대 사용일수다.|ㄹ 7은 만료 후 유예기간이고 그 앞의 5가 경고일수다');
r(7,1,'Unix 계정 사용 기록','last는 wtmp 로그인/로그아웃 등 표시한다.|lastcomm은 프로세스 회계 실행 명령 이력 표시한다.|acctcom도 회계 파일 조회한다.|chown 소유자 변경한다');
r(8,2,'Race Condition 공격','Fingerprinting은 장비·OS 정보 추정이다.|임시자원 접근 시점 경쟁에 따른 비의도 동작이 Race Condition이다.|세션 하이재킹은 연결 탈취다.|Heartbleed는 TLS heartbeat 길이 검증 문제다');
r(9,4,'iptables 규칙 필드','목적지 IP 옵션은 -d이다.|프로토콜은 -p이다.|-proc는 정규 프로토콜 옵션 아니다.|-d,-p,--dport 순으로 목적지 주소·프로토콜·목적지 포트 지정한다(원문 주소 불일치는 옵션 정답에 영향 없음).');
r(10,4,'Unix 로그파일','프로세스 실행 기록은 pacct이다.|로그인/로그아웃 이력은 wtmp이다.|FTP 전송 기록는 xferlog이다.|pacct,wtmp,xferlog 연결 맞다');
r(11,3,'포맷 스트링 취약점','Reverse Telnet 역방향 연결 위험이다.|Hypervisor 가상머신 제어 계층이다.|Format String은 신뢰할 수 없는 형식 문자열로 인한 메모리 처리 취약점이다.|Rootkit은 악성 활동 은폐다');
r(12,3,'Linux 디렉터리','/etc는 설정 파일이다.|/bin은 기본 실행 파일 디렉터리다.|/etc,/bin,/home 순 맞다.|/home은 사용자 홈디렉터리 위치이다');
r(13,2,'서버 포트 해석','TCP21 FTP 제어 포트가 LISTENING이다.|Telnet TCP23 정보 없다.|SMTP TCP25 표시되어 있다.|HTTP TCP80 표시된다');
r(14,4,'OWASP Mobile Top10','2013 mobile Improper Session Handling 항목이다.|Poor Authorization and Authentication 항목이다.|Insecure Data Storage 항목이다.|Server Side Injection은 당시 목록의 별도 명칭 아니다. 과거 버전이므로 현대 보안은 최신 분류 참고한다');
r(15,3,'umask 권한 계산','200 마스크는 소유자 쓰기 제거한다.|260은 사용자 쓰기 제거·그룹 rw 제거한다.|026은 666에서 그룹 w 및 기타 rw 제거해 640이다.|620은 사용자 rw 제거한다');
r(16,4,'Windows 기본 프로세스','인증은 lsass.exe이다.|세션 초기화는 smss.exe이다.|스케줄러는 과거 mstask.exe 프로세스이다.|lsass,smss,mstask 순서 맞다');
r(17,2,'실행 불가 메모리','StackGuard는 Canary 탐지 기법이다.|Non-Executable Stack 실행권한을 제거한다.|StackShield는 반환주소 보호 계열이다.|ASLR 주소 무작위화이다');
r(18,4,'인터넷 메일 계층','SMTP 메일 서버 중계한다.|MIME 비텍스트 데이터 첨부 형식을 제공한다.|S/MIME 서명과 암호화로 보안 제공한다.|IMAP은 서버 메일 원본·폴더 관리, 송신 SMTP와 독립 조회하며 원본 자동 전부 삭제 아님');
r(19,3,'디지털 포렌식 CAATs','스니퍼는 네트워크 트래픽 수집이다.|MRTG 트래픽 시각화 도구이다.|CAATs는 컴퓨터 지원 감사 분석 기법으로 대량 데이터 검증한다.|네트워크 로그 분석은 통신 이력 등 확인한다');
r(20,1,'XSS 유형','Reflash XSS는 표준 XSS 유형명 아님.|Reflected XSS는 요청값 반사형이다.|DOM XSS는 브라우저 DOM 처리 과정 취약점이다.|Stored XSS는 서버 저장 콘텐츠에 악성 스크립트 포함되는 유형이다');
}
