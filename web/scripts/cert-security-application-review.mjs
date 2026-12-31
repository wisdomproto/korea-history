/** Application security, 2013–2023. Individually mapped historical questions.
 * Defensive references: OWASP Cheat Sheet Series; RFC 4033, 8446/9846, 9580,
 * 5321/4954 and Apache SpamAssassin manual.
 */
export const securityApplicationFigures=new Set();
export const securityApplicationReviewedImages=new Set();
export const securityApplicationInvalid=new Set();
const concepts=new Map(),mapping=new Map(),specific=new Map();
export const securityApplicationConcepts=concepts;
function bank(text) {
 for(const line of text.trim().split('\n')){
  const [id,topic,pattern,body,prompt,answer,other]=line.split('~');
  if(concepts.has(id))throw Error('Duplicate topic '+id);
  concepts.set(id,{topic,pattern:new RegExp(pattern,'iu'),body,prompt,answer,other});
 }
}
bank(String.raw`
listing~웹 설정 취약점·디렉터리 목록~디렉터리 (인덱싱|리스트|리스팅|목록)|directory (index|list)~웹 서버의 디렉터리 인덱싱은 파일 목록을 노출하는 설정 문제이다. 목록 표시를 끄고 민감 파일의 직접 접근도 차단한다. 정보 누출은 공격 결과이고 XSS는 브라우저 코드 실행 문제이다.~웹 서버의 파일 목록 노출 취약점은 ___이다.~디렉터리 인덱싱~SQL 인젝션
wap~무선 응용 보안·WAP 계층~\bWAP\b|\bWTLS\b|\bWSP\b|\bWTP\b|WDP~초기 WAP에서 WSP는 세션 관리와 중단·재개, WTP는 경량 트랜잭션, WTLS는 암호화와 인증, WDP는 데이터그램 전송을 담당한다. WAP 전체 규격과 WLAN 암호화 규격은 다르다.~구 WAP에서 세션을 관리하는 계층은 ___이다.~WSP~WTP
pgp~전자우편 보안·OpenPGP~\bPGP\b|Pretty Good Privacy|OpenPGP~PGP는 Phil Zimmermann이 개발한 메시지 보안 방식이다. 본문은 일회성 대칭 세션 키로 보호하고 수신자 공개키로 세션 키를 보호한다. 전자서명·압축·문자 인코딩·분할을 지원하나 수신 확인·수신 부인방지는 기본 기능이 아니다. 초기에 IDEA·RSA를 사용했으나 현행 OpenPGP는 AES 등을 지원한다(RFC 9580).~PGP에서 본문을 보호하는 일회성 대칭 키는 ___이다.~세션 키~서명 공개키
ftpusers~FTP 접근 통제·익명 서비스~ftpusers|익명\s*FTP|Anonymous FTP|root 계정.*ftp~ftpusers는 통상 접속을 금지할 사용자 목록이다. 익명 접근이 불필요하면 비활성화하고 중요 파일과 업로드 위치를 격리한다. 일반 FTP는 평문이며 안전한 전송에는 SFTP 또는 FTPS를 검토한다. TFTP는 인증이 없어 보안 대체 방식이 아니다.~FTP 서비스의 계정 접속 거부 목록 파일은 ___이다.~ftpusers~hosts
iot~IoT 보안~\bIoT\b|홀·가전|홈·가전|Internet of Things~IoT는 기본·약한 암호, 불충분한 인증, 물리적 접근, 오래된 펌웨어 및 불안전한 업데이트에 취약하다. 고유 자격증명, 안전한 업데이트, 불필요 서비스 제거, 망 분리를 적용한다. DBMS 취약성은 해당 장비가 DBMS를 사용할 때 발생할 수 있다.~출고 시 공통 비밀번호는 장비별 ___로 바꾼다.~고유 비밀번호~공통 비밀번호
sql~SQL 삽입 취약점·방어~SQL.{0,12}(인젝션|삽입|Injection|Ingection)|ODBC|prepared statement|Blind SQL|SQL문~SQL 삽입은 외부 입력이 쿼리 명령과 섞여 인증 우회·정보 노출·변경 등을 야기하는 문제이다. 핵심 방어는 매개변수화 쿼리 및 안전한 저장 프로시저, 허용 목록 검증, 최소 DB 권한, 일반화된 오류 응답이다. 블랙리스트·브라우저 변경·과도한 DB 권한은 해결책이 아니다. WAF는 보조 통제이다.~SQL 명령과 외부 데이터를 구조적으로 분리하는 방식은 ___이다.~매개변수화 쿼리~문자열 결합
buffer~메모리 경계 검증과 버퍼 오버플로우~버퍼\s*오버플로우|Buffer\s*Overflow|strncat|strncpy|fgets|gets\s*\(|strcpy|sprintf|sscanf|snprintf~버퍼 오버플로우는 할당 영역을 넘는 접근으로 데이터가 훼손되는 취약점이다. 길이 제한·올바른 버퍼 계산·경계 검사·스택 보호·DEP/NX·ASLR 및 패치를 적용한다. gets·strcpy·strcat·sprintf는 경계 미검증 함수이다. fgets·snprintf도 길이와 오류 처리가 필요하며 strncpy에는 널 종료 여부 검사가 필요하다.~메모리 범위 초과를 막기 위해 직접 수행할 검사는 ___이다.~경계 검사~접근 로그 검사
dual~SET 이중서명·주문 및 결제정보~이중\s*서명|Dual Signature|주문정보와 지불정보|주문 정보와 지불 정보~SET의 이중서명은 주문정보와 결제정보 각각의 해시를 연결한 값에 고객 서명을 적용해 같은 거래임을 증명한다. 상점은 주문정보, 결제기관은 결제정보만 읽도록 한다. 은닉서명은 서명자가 원문을 보지 않는 방식이다.~주문·결제정보를 연계하고 수신자별로 분리하는 SET 방식은 ___이다.~이중서명~은닉서명
sinkhole~DNS 싱크홀·봇넷 대응~DNS\s*싱크홀|DNS Sinkhole|악성봇~DNS 싱크홀은 악성 도메인 연결을 방어자가 통제한 목적지로 유도해 감염 단말의 악성 통신을 제한한다. C2 통신 제한과 격리·복구를 함께 수행한다. DNS 스푸핑은 공격자의 응답 위조이다.~악성 도메인 연결을 방어용 목적지로 전환하는 방법은 ___이다.~DNS 싱크홀~DNS 스푸핑
android~Android 앱 구성·권한~AndroidManifest|MainActivity|activity_main|build\.gradle|안드로이드.*권한|CHANGE_COMPONENT_ENABLED_STATE|ACCESS_CHECKIN_PROPERTIES~AndroidManifest.xml은 구성요소·권한·메타데이터를 선언한다. Activity는 화면 동작, 레이아웃 XML은 UI 배치, build.gradle은 빌드 설정을 담당한다. CHANGE_COMPONENT_ENABLED_STATE는 구성요소 활성 상태 변경 관련 권한이다. 불필요 권한과 공개 구성요소를 줄인다.~Android 구성요소와 권한을 선언하는 파일은 ___이다.~AndroidManifest.xml~build.gradle
smtp~SMTP·메일 송신 절차~\bSMTP\b|\bEHLO\b|\bHELO\b|\bRCPT\b|MAIL FROM|\bAUTH\b|SBMP~SMTP는 메일 전달 규약이며 TCP 25번과 제출용 587번 등이 사용된다. 서버 인사→EHLO/HELO→필요시 AUTH→MAIL FROM→RCPT TO→DATA→QUIT가 일반 송신 흐름이다. AUTH는 확장 기능이다. POP3와 IMAP은 수신용이다.~SMTP 확장 중 사용자 인증 명령은 ___이다.~AUTH~RCPT
xss~크로스사이트 스크립팅(XSS)~\bXSS\b|크로스.?사이트 스크립|Cross.?Site Scripting|<c:out~XSS는 신뢰하지 않은 입력이 브라우저에서 코드로 평가되는 취약점이다. 저장형은 서버에 저장된 내용, 반사형은 즉시 응답, DOM 기반형은 클라이언트 데이터 처리에서 발생한다. 출력 맥락별 이스케이프·안전한 DOM API·HTML 정제·CSP를 적용한다.~게시글에 저장되어 후속 방문자 브라우저에서 발생하는 XSS는 ___이다.~저장형 XSS~반사형 XSS
robots~크롤러 제어·관리 페이지 보호~robots\.txt|crawler|크롤러|관리자 페이지|관리자페이지~robots.txt는 규칙을 준수하는 크롤러에 크롤링 정책을 알리며 접근 차단이나 비밀 보호 수단은 아니다. 관리자 페이지는 URL 은닉에 의존하지 않으며 인증·인가·네트워크 제한을 적용한다. 직접 하위 URL도 권한을 확인한다.~크롤링 규칙을 안내하는 파일은 ___이다.~robots.txt~httpd.conf
obfuscation~앱 무결성·난독화~난독화|디컴파일|안티 디버깅|루팅|탈옥|tamper|안티탬퍼링~난독화는 코드 분석을 어렵게 한다. 무결성 검사는 변조 탐지, 안티 디버깅은 디버깅 제한, 루팅·탈옥은 단말 권한 제한 우회 상태이다. 앱 서명·안전한 키 저장·서버측 검증을 병행한다.~코드 의미를 유지하며 분석 난도를 높이는 기술은 ___이다.~난독화~루팅
amplification~DNS 증폭·서비스 거부 공격~증폭\s*공격|DNS.*Amplification|Open DNS Resolver|DNS Query Flooding|\bANY\b|DRDoS|Smurf|ICMP Flooding|SYN Flooding|ACK Flooding|GET Flooding~DNS 증폭은 질의보다 큰 응답을 보내는 서버에 의한 반사 트래픽이 피해자에게 집중되는 유형이다. 공개 재귀 리졸버 제한, 출발지 위조 차단, 응답률 제한을 적용한다. 구 시험의 ANY 질의는 현대 구현에서 제한된다. SYN Flood는 연결 상태 자원, Smurf는 ICMP 브로드캐스트 반사를 악용한다.~DNS 증폭 방어에서는 공개 재귀 질의를 ___한다.~제한~무제한 허용
view~DB 뷰와 접근 통제~\bView\b|가상\s*테이블|데이터베이스.*보안 유형|허가 규칙|\bDDL\b|\bDCL\b~뷰는 지정한 행·열만 제공하는 가상 테이블로 권한을 세분화할 수 있다. 접근제어와 허가 규칙·암호화는 보호 방법이다. 집계는 연산이므로 그 자체가 보호 통제는 아니다. DDL은 스키마 정의, DCL은 권한 제어, SQL은 질의 언어이다.~선택한 행이나 열을 제공하는 가상 테이블은 ___이다.~뷰(View)~집계(Aggregation)
trace~프로그램 진단·분석 도구~ltrace|Itrace|gdb|objdump|windbg|tcpdump|Tripwire|Nessus|SATAN|COPS|JDBC~ltrace는 공유 라이브러리 호출 추적, strace는 시스템 호출 추적, gdbㆍWinDbg는 디버거, objdump는 목적 파일 분석, tcpdump는 패킷 캡처, Nessus 등은 취약점 검사, Tripwire는 파일 변경 탐지 도구이다. JDBC는 Java DB 접근 API이다.~리눅스 공유 라이브러리 호출 추적 도구는 ___이다.~ltrace~tcpdump
ebxml~전자거래 문서·ebXML~ebXML|UN/CEFACT|OASIS|XML/EDI|\bEDI\b|Core Component|\bCPP\b|핵심컴포넌트|등록저장소~ebXML은 UN/CEFACT와 OASIS가 추진한 전자 비즈니스 상호운용 표준이다. 비즈니스 프로세스·등록저장소·재사용 핵심 컴포넌트·거래 당사자 프로필(CPP) 및 계약(CPA)·메시지 교환으로 구성된다. EDI는 기업간 구조화 문서 교환, XML은 마크업 언어이다.~ebXML에서 재사용 가능 문서 항목 정의는 ___이다.~핵심 컴포넌트~인증서 폐지 목록
tftp~TFTP·단순 파일전송~\bTFTP\b|Trivial File Transfer|\bRRQ\b|\bWRQ\b~TFTP는 UDP 기반 단순 파일전송이며 초기 요청 포트는 69번이다. RRQ/WRQ는 읽기·쓰기 요청, DATA는 블록, ACK는 확인 응답이다. 계정 인증이나 FTP 디렉터리 목록 기능을 제공하지 않으므로 노출을 제한한다.~TFTP의 UDP 초기 요청 포트는 ___이다.~69~21
`);
bank(String.raw`
otp~OTP·일회용 비밀번호~\bOTP\b|일회용\s*패스워드|일회용\s*비밀번호|S/KEY|이벤트\s*동기화|시간\s*동기화|질의.응답 방식~OTP는 유효 시간이나 사용 횟수가 제한된 동적 인증값이다. HOTP는 동기화 카운터, TOTP는 시간, 질의·응답은 도전값을 이용한다. 토큰 직접 생성과 SMS 전달은 별개 구현이다. 유효 범위·횟수 제한과 일회 사용을 적용하되 실시간 피싱 위험도 고려한다. One-Time Pad는 암호 방식이다.~공유 시간 정보에 기반한 OTP 방식은 ___이다.~TOTP~HOTP
session~쿠키·세션 관리~쿠키|\bCookie\b|Set-Cookie|세션.{0,8}(관리|위조|탈취|하이재킹)|session.{0,9}(management|hijack)|server side session~HTTP는 무상태이며 서버 세션과 쿠키로 상태를 연결한다. 서버는 Set-Cookie로 저장을 지시하고 클라이언트는 Cookie 헤더로 전송한다. 고유 세션 ID·TLS·Secure/HttpOnly/SameSite·로그인 ID 교체·만료·철회를 적용한다. 쿠키에 민감정보를 평문으로 두거나 쿠키값만으로 인가를 판단하지 않는다.~서버가 쿠키 저장을 지시하는 응답 헤더는 ___이다.~Set-Cookie~Cookie
bounce~FTP 바운스 공격·방어~FTP.{0,15}(Bounce|바운스)|Bounce\s*공격|PORT command|포트 스캐닝~FTP 바운스는 서버가 데이터 연결 목적지를 제대로 검증하지 않아 제3자 연결에 악용되는 취약점이다. 제어연결 상대와 데이터 연결 상대를 일치시키고 위험한 외부 연결을 제한한다. 평문 자격증명 노출은 스니핑, 계정 추측은 무차별 대입이다.~FTP 서버를 경유하는 제3자 연결 악용은 ___이다.~바운스 공격~무차별 대입
injection~서버 측 명령·XML 삽입 취약점~OS command injection|운영체제 명령어 삽입|CMD 삽입|SSI 인젝션|LDAP 인젝션|XPath 삽입|XPATH 인젝션|XML injection|삽입공격|HTTP header injection~외부 입력이 실행 문장으로 해석되는 삽입 취약점은 해석기에 따라 OS 명령·SQL·LDAP·XPath 및 XQuery·SSI·헤더 삽입으로 구분된다. 외부 입력과 명령을 분리하고 안전한 API·허용 목록 검증·최소권한을 적용한다.~명령 처리기에 외부 입력을 전달할 때 가장 중요한 원칙은 ___이다.~명령과 데이터 분리~URL 은닉
darkweb~딥웹과 다크웹~다크웹|Dark Web|딥웹|Deep web|오버레이 네트워크|\bTOR\b~딥웹은 일반 검색엔진에 색인되지 않는 콘텐츠 전체이며 로그인 후 서비스도 포함한다. 다크웹은 특수한 오버레이를 사용하는 딥웹의 일부이다. Tor는 익명성 보조 네트워크이며 다크웹과 동일하지 않다.~검색엔진 비색인 콘텐츠의 넓은 분류는 ___이다.~딥웹~다크웹
set~전자결제 SET 프로토콜~\bSET\b|Secure Electronic Transaction|SCT 프로토콜|전자결제과정 표준|지불게이트웨이~SET은 Visa·Mastercard가 개발한 과거 카드결제 규격이다. 카드회원·상점·매입사·발급사·결제 게이트웨이 및 인증기관이 참여하며 인증서·전자서명·혼합암호를 사용한다. 복잡한 인증과 소프트웨어 및 인프라 부담으로 구현이 어려웠다. TLS는 채널 보호로 거래정보 분리와 차이가 있다.~구 카드결제에서 주문정보와 결제정보를 분리하는 프로토콜은 ___이다.~SET~S/MIME
dnsattack~DNS 캐시 오염·파밍·하이재킹~캐시\s*(포이즈닝|포이즈)|DNS.*(Poisoning|하이재킹|스푸핑|Hijack|Spoofing|zone transfer)|파밍|DNS 터널링|NXDOMAIN~캐시 포이즈닝은 DNS 캐시에 거짓 주소가 저장되는 공격, 파밍은 정확한 주소를 입력해도 위조 사이트로 유도되는 현상이다. 하이재킹은 DNS 설정·서비스 장악, 스푸핑은 위조 응답을 뜻한다. DNSSEC 검증·권한 관리·TLS 인증을 적용하고 영역전송을 제한한다.~DNS 캐시에 저장된 주소 정보의 위조는 ___이다.~캐시 포이즈닝~DNSSEC
activepassive~능동·수동 공격~소극적|적극적|수동적 공격|능동적 공격|트래픽 분석|메시지 변조|재생공격|재생 공격|삭제공격~수동 공격은 데이터 변경 없이 도청·트래픽 분석을 수행하고 능동 공격은 변조·삽입·삭제·재생·서비스 거부 등 정상 동작을 바꾼다. 암호화·무결성·출처 인증·재생 방지를 적용한다.~전송 내용을 변경하지 않는 트래픽 분석은 ___ 공격이다.~수동적~능동적
ransom~악성코드·랜섬웨어~랜섬웨어|R[an]{2,4}somware|Cryptolocker|Browlock|GandCrab|CLOP|Rnasomware|갠드크랩|클롭~랜섬웨어는 데이터·기기 접근을 제한하고 대가를 요구하며 파일 암호화형·화면 잠금형·유출 동반 이중 갈취형이 있다. 피싱·워터링홀·스팸은 독립된 유도 및 전달 유형이다. 격리·오프라인 백업·복구 테스트·패치·최소권한으로 대응한다.~파일 접근을 제한하고 복구 대가를 요구하는 악성코드는 ___이다.~랜섬웨어~스니퍼
dbauth~SQL Server 인증과 계정 관리~MS\s*SQL|SQL Server|윈도우즈? 인증|혼합 인증|트러스트되지 않은|Guest 계정|관리자.*최소화|디폴트.{0,8}패스워드~SQL Server Windows 인증은 OS 인증을 이용하며 혼합 모드는 Windows 인증과 SQL Server 자체 계정 인증을 함께 허용한다. Windows 계정은 SID로 식별한다. 관리 권한·앱 권한을 분리하고 기본·Guest 계정과 불필요 서비스는 제한하며 백업과 DB 접근 경로를 관리한다.~Windows와 SQL Server 자체 인증을 함께 허용하는 방식은 ___이다.~혼합 인증 모드~Windows 인증 전용 모드
sso~통합인증·SSO~\bSSO\b|싱글사인온|Single Sign On|Delegation|Propagation|SPNEGO|SESAME~SSO는 한 번 인증한 사용자가 신뢰하는 여러 서비스에 접근하는 방식이다. ID와 인증정책 중앙 관리와 편의성에 이점이 있지만 서비스별 인가를 별도 확인하고 중앙 인증 실패·계정 탈취에 대비한다. Kerberos·SPNEGO 등과 연동할 수 있으며 동일 비밀번호를 여러 서비스에 저장하는 방식은 아니다.~한 번 인증하여 여러 서비스에 접근하는 기술은 ___이다.~SSO~DRM
smime~보안 전자우편·S/MIME·PEM~S/MIME|\bPEM\b|MIME\(|봉인된 데이터|Signed data|Clear-signed~S/MIME은 MIME 메시지에 CMS 기반 암호화·전자서명을 적용하고 X.509 인증서를 이용한다. 명문 서명·서명 데이터·봉인 데이터·서명과 봉인 결합을 지원한다. 악성 메일 차단·가용성을 보장하지는 않는다. PEM은 역사적 중앙집중형 인증서 기반 방식이다.~X.509 인증서를 바탕으로 전자우편 메시지를 보호하는 규격은 ___이다.~S/MIME~SMTP
dnssec~DNSSEC·DNS 응답 검증~DNSSEC|DNSKEY|RRSIG|NSEC|DNSCA|DNS 확장 표준~DNSSEC은 DNS 레코드 출처 인증·무결성·부재 인증을 지원한다. DNSKEY는 공개키, RRSIG는 RRset 서명, DS는 상하위 신뢰 연결, NSEC/NSEC3는 부재 인증에 사용한다. 기밀성과 DDoS·피싱·단말 hosts 파일 변조에 대한 포괄적 방어는 아니다. DNS 전송 기밀성은 DoT/DoH 등으로 보완한다.~DNS 레코드 집합의 서명을 저장하는 DNSSEC 레코드는 ___이다.~RRSIG~MX
blind~전자서명·은닉서명~은닉\s*서명|블라인드 서명|다중서명|그룹서명|전자서명|Digital Signature|검증자 지정서명~전자서명은 서명자 개인키와 검증용 공개키를 이용하여 출처 인증·무결성·부인방지에 기여하며 자체로 기밀성을 제공하지 않는다. 은닉서명은 서명자가 원문을 알지 못한 채 서명하는 방식, 다중서명은 여러 서명자, 그룹서명은 그룹 구성원임을 증명하는 방식이다.~서명자가 원문을 보지 않고 서명하는 유형은 ___이다.~은닉서명~이중서명
tls~SSL/TLS의 역할과 계층~\bSSL\b|\bTLS\b|\bHTTPS\b|Secure Socket Layer|Transport Layer Security|SHTTP|S-HTTP~SSL은 Netscape에서 시작했고 TLS가 이를 계승했다. HTTPS는 HTTP를 TLS로 보호하며 일반적으로 TCP 443번을 사용한다. TLS는 채널 암호화·무결성·서버 인증 및 필요시 클라이언트 인증을 제공하지만 거래 법적 부인방지까지 자동 보장하지 않는다. IPsec은 네트워크 계층, SSH는 원격 접속, PGP와 S/MIME은 메일 메시지 보호이다. SSL 2/3과 TLS 1.0/1.1은 현대 환경에서 사용하지 않는다.~웹 전송 채널 보호의 현대 규격은 ___이다.~TLS~SMTP
dnsrecord~DNS 레코드·리졸버~\bDNS\b|리졸버|네임서버|MX 레코드|리버스도메인|역질의|in-addr\.arpa|\bSOA\b|\bPTR\b|CNAME~DNS는 보통 53번 UDP 또는 TCP를 이용한다. A는 IPv4, AAAA는 IPv6, MX는 메일 교환 서버, NS는 권한 네임서버, SOA는 영역 관리 정보, PTR은 주소의 역방향 이름, TXT는 텍스트 정책, CNAME은 별칭이다. IPv4 역질의는 in-addr.arpa를 이용한다. MX에 SMTP 포트를 지정하지 않는다.~IPv4 주소에서 이름을 조회하는 역방향 레코드는 ___이다.~PTR~A
drm~디지털 저작권 권리 관리~\bDRM\b|Digital Rights? Management|클리어링 하우스|패키저|패키져|시큐어 컨테이너|패키징|라이선스 생성~DRM은 콘텐츠 이용·유통 정책을 적용한다. 패키저가 콘텐츠를 메타데이터와 함께 암호화·컨테이너화하고 클리어링 하우스가 사용권·라이선스를 관리한다. DRM 제어기는 이용 시 권한을 확인하며 변조저항 기술은 클라이언트 변조를 줄인다. MAC 기반 접근통제는 NAC의 예이다.~DRM에서 라이선스 발급·관리를 담당하는 요소는 ___이다.~클리어링 하우스~패키저
spam~스팸 탐지·메일 보안 도구~Spam.?Assassin|Spam.Assain|스팸|\bSPF\b|Sender Policy Framework|URLBL|procmail|Sanitizer|베이시언 필터링~메일 필터는 헤더·본문·송신 출처·URL 등 여러 신호를 이용하며 설정에 따라 첨부파일도 검사한다. SpamAssassin은 규칙 기반 검사와 Bayesian 학습을 지원하므로 미지원이라는 옛 기출 정답에 유의한다. SPF는 발송 허용 서버의 DNS 정책, DKIM은 메시지 서명, DMARC는 정책 및 정렬 검증을 활용한다. procmail은 메일 처리·배달 도구이다.~발송 허용 서버를 DNS 정책으로 확인하는 규약은 ___이다.~SPF~S/MIME
forensic~디지털 포렌식 증거 관리~포렌식|디지털 증거|연계보관성|관리 연속성|정당성의 원칙|재현의 원칙|신속성의 원칙~디지털 증거는 변조·삭제·소실 가능성이 있어 원본 보존과 검증된 사본 분석이 중요하다. 해시 등으로 무결성을 확인하고 획득·이송·분석·보관·제출의 담당자와 이력을 기록한다. 연계보관성은 추적 이력, 정당성은 적법 절차, 재현성은 동일 조건 결과, 신속성은 변동 가능 정보의 조속한 확보이다.~증거 획득부터 제출까지 책임자·이력을 기록하는 원칙은 ___이다.~연계보관성~가용성
cryptoimpl~안전한 암호 및 비밀번호 구현~암호화 구현|\bDES\b|\bAES\b|Salt|대칭키 알고리즘|대칭키.{0,7}공개키|해쉬함수~안전한 구현은 검증된 암호 라이브러리와 충분한 키 강도를 사용한다. AES-128 이상은 일반 대칭암호 선택이고 단일 DES는 짧은 키로 불충분하다. 공개키 길이는 알고리즘별로 다르다. 비밀번호는 고유 salt와 비용 조절 가능 비밀번호 해시로 보호한다.~단일 DES 대신 사용하는 현대 대칭 블록 암호는 ___이다.~AES~CRC32
smuggling~HTTP 요청 경계 취약점~HTTP Smuggling|HTTP Request Smuggling|Content-Length|Transfer-Encoding~HTTP 요청 스머글링은 프록시와 백엔드 요청 경계 해석 불일치로 후속 요청 처리에 문제가 생기는 취약점이다. 모호한 프레이밍을 거부하고 중간 장비와 서버의 구현을 갱신하며 파서를 일관되게 설정한다. SSRF는 서버 요청 권한, CSRF는 사용자 인증 상태, XSS는 브라우저 코드 실행 문제이다.~프록시와 백엔드의 요청 경계 해석 불일치 취약점은 ___이다.~HTTP 요청 스머글링~XSS
dbsolution~DB 암호화·접근제어 솔루션~데이터베이스 보안 솔루션|데이터베이스 (백업|감사|암호화|접근 제어) 솔루션|DB 암호화|\bTDE\b|Plug-In 유형~DB 보안에는 접근제어·감사·암호화·백업이 있다. 게이트웨이 접근제어는 정책·로그를 중앙 관리하지만 우회 경로도 막는다. TDE는 저장 매체 투명 암호화로 앱 변경을 줄인다. API 암호화는 통상 앱 변경이 필요할 수 있고 플러그인 방식은 구현에 따른다. 저장 암호화는 정상 권한 조회를 막지 않는다.~DB 저장 매체의 투명 암호화 방식은 ___이다.~TDE~SQL 삽입
auction~전자입찰의 안전성~전자\s*입찰|입찰서버|전자입찰|입찰자|공평성~전자입찰에는 입찰자·공고자·시스템이 참여한다. 제출 정보의 마감 전 기밀성·무결성·독립성·공평성과 정당한 절차가 중요하며 서버와 참여자의 공모를 방지해야 한다. 마감도 공정하게 관리한다.~입찰 참여자에게 동등 조건을 보장하는 요구사항은 ___이다.~공평성~공개성
fds~이상 금융거래 탐지~FDS|Fraud Detection System|이상행위 탐지시스템|이상 금융거래|부정 거래~FDS는 거래 이력·단말·접속정보·거래 패턴으로 금융 이상행위를 탐지하여 추가 인증·검토·차단에 연계한다. IDS는 네트워크 및 시스템 침입 탐지, IPS는 침입 방지, SET은 구 결제 규격이다. 오탐과 개인정보보호를 고려한다.~비정상 금융거래 패턴을 찾는 시스템은 ___이다.~FDS~IDS
`);
bank(String.raw`
webcrypto~브라우저 암호 API와 웹 표준~WebCrypto API|Web Crypto|REST API|SOAP API|Indexing API|UDDI|WSDL|\bSOAP\b|WSOL~Web Crypto API는 브라우저 암호키 생성·파생·서명·검증·해시 및 암복호를 지원한다. 키 비추출 속성을 이용할 수 있으나 브라우저 내 악성 스크립트 위험도 관리해야 한다. SOAP은 XML 메시지 규격, WSDL은 인터페이스 설명, UDDI는 서비스 등록·검색, REST는 아키텍처 스타일이다.~브라우저에서 암호연산을 제공하는 표준 API는 ___이다.~Web Crypto API~WSDL
captcha~CAPTCHA·자동화 요청 검증~CAPTCHA|\bHIP\b|튜링 테스트|Turing Test|자동가입방지|캡차~CAPTCHA는 사람과 자동 프로그램의 차이를 이용해 자동가입·스팸 활동을 줄이는 HIP 방식이다. 역튜링 테스트 개념을 응용하며 일반 튜링 테스트나 사용자 신원 인증과는 다르다.~사람과 자동 프로그램의 활동을 구분하는 보조 검증은 ___이다.~CAPTCHA~OTP
xmlsec~XML 보안·연합 인증과 권한~XML Signature|XML Encryption|XKMS|SAML|XACML|XML 기반의 보안|XPKI~XML Signature는 XML 등의 무결성과 서명을, XML Encryption은 암호화를 지원한다. XKMS는 공개키 관리 서비스, SAML은 인증·속성 등의 보안 주장 교환, XACML은 접근제어 정책 표현 및 평가를 담당한다.~XML 기반 접근제어 정책을 표현하는 표준은 ___이다.~XACML~SAML
wpki~무선 PKI·스마트카드~WPKI|\bWIM\b|USIM|무선 인터넷 공개키|WTLS 인증서~WPKI는 제한된 무선 환경에 공개키 기반 보안을 적용하는 과거 기술이다. CA는 인증서 발급·폐지, RA는 신청자 신원 확인·등록, 디렉터리는 인증서 정보를 제공한다. WIM은 무선 환경의 인증·서명 정보 저장 모듈, USIM은 이동통신 가입자 인증 모듈이다.~무선 인터넷 공개키 기반 구조의 약어는 ___이다.~WPKI~WSP
mailroles~메일 전달 구성요소·수신 규약~\bMUA\b|\bMTA\b|\bMDA\b|\bMSA\b|\bMRA\b|IMAP|POP3|Post Office Protocol|메일 서버의 구성요소|메일과 관련이 없는 서비스 포트|\bMDM\b~MUA는 사용자 메일 프로그램, MSA는 제출 수신, MTA는 전송·중계, MDA는 최종 사서함 전달, MRA는 메일 가져오기이다. POP3는 수신 다운로드, IMAP은 서버 사서함 동기화, SMTP는 전송용이다. 기본 포트 SMTP 25, POP3 110, IMAP 143, TLS 보호 POP3 995 및 IMAP 993이다. 웹메일은 HTTP(S)를 사용할 수 있다.~메일을 목적지까지 중계하는 에이전트는 ___이다.~MTA~MDA
http~HTTP 요청 메소드·URL 헤더~\bGET\b|\bPOST\b|\bHEAD\b|OPTIONS|TRACE|CONNECT|\bPUT\b|PUSH|Cache-Control|User-Agent|HTTP.*메소드|URL.*메타문자|HTTP 프로토콜~HTTP는 요청·응답 규격이다. GET은 조회, HEAD는 본문 없는 조회 응답, POST는 데이터 처리, PUT은 자원 생성·교체, OPTIONS는 지원 옵션 질의, TRACE는 요청 반향, CONNECT는 터널 설정이다. PUSH는 일반 요청 메소드가 아니다. Cache-Control은 캐시 정책이다. URL의 ?는 쿼리 시작, &는 변수 구분, =는 값 배정, %는 인코딩, +는 폼 인코딩의 공백에 쓰인다. POST도 TLS 없이 안전하지 않다.~HTTP에서 응답 본문 없이 메타데이터를 받는 메소드는 ___이다.~HEAD~GET
ftpmod~FTP 데이터 연결·전송 모드~FTP.{0,8}(Passive|Active|전송모드|전송 모드|패시브|액티브)|PASV|vsftpd|데이터 포트|PORT 명령|Command 포트~FTP는 TCP 21번 제어 및 별도 데이터 연결을 사용한다. Active는 서버가 클라이언트 데이터 포트로 접속하며 전통적 서버 포트는 20번이다. Passive는 서버가 포트를 알리고 클라이언트가 데이터 연결을 시작한다. 수동 포트 범위를 제한한다. vsftpd 설정에서 port_enable은 능동, pasv_enable은 수동, anonymous_enable은 익명, local_enable은 로컬 계정, xferlog_enable은 전송 로그 활성화이다.~Passive FTP의 데이터 연결을 시작하는 쪽은 ___이다.~클라이언트~서버
testtype~보안 테스트·화이트박스·정적 분석~White Box|Black Box|화이트박스|블랙박스|정적 분석|Penetration Test|stress test|코드 리뷰|소스 코드.*취약점|Green Box|Brown Box~화이트박스는 내부 구조 및 코드·경로·분기를 검증한다. 블랙박스는 내부 구현을 모르는 상태에서 입력·출력을 검증한다. 정적 분석은 실행하지 않고 소스·바이너리 등을 점검하며 동적 분석은 실행 중 동작을 확인한다.~내부 소스와 제어 흐름을 고려하는 테스트는 ___이다.~화이트박스~블랙박스
chain~블록체인·합의와 채굴~블록체인|BlockChain|작업증명|지분증명|채굴|라이트닝 네트워크|Merkle tree~블록체인은 이전 블록 해시 연결로 변경을 검증할 수 있는 분산원장이다. 비트코인의 작업증명(PoW)은 계산 비용을 활용하고 블록 및 보상을 얻는 활동을 채굴이라 한다. 지분증명(PoS)은 지분과 검증 절차를 이용한다. 모든 블록체인이 채굴하는 것은 아니다.~비트코인의 계산 기반 합의 방식은 ___이다.~작업증명~지분증명
csurf~CSRF·요청 위조 방어~\bCSRF\b|\bCRSF\b|크로스.?사이트 요청|Cross.?site request forgery~CSRF는 로그인된 피해자의 쿠키 등 자동 전송되는 인증 상태를 악용해 의도하지 않은 행위를 서버가 수락하도록 하는 취약점이다. 상태 변경 요청에서 CSRF 토큰·SameSite·Origin 검증·민감 행위 재인증을 적용한다. POST만 사용한다고 안전해지지는 않는다.~피해자의 로그인 상태로 서버에 의도하지 않은 요청을 유도하는 공격은 ___이다.~CSRF~XSS
envelope~혼합 암호·전자봉투~전자\s*봉투|혼합 암호|SET.{0,20}송신측|대칭키.{0,12}공개키|비밀키.{0,8}공개키~전자봉투는 메시지를 대칭 세션 키로 보호하고 그 키를 수신자 공개키로 보호해 전달한다. 수신자는 자신의 개인키로 키를 복원한다. 메시지 서명은 송신자 개인키, 서명 검증은 송신자 공개키를 사용한다.~전자봉투에서 세션 키를 보호하는 키는 수신자의 ___이다.~공개키~개인키
soar~보안 운영 자동화·SOAR~SOAR|SIEM|UEBA|Security Orchestration|TIP|SIRP|보안 운영~SOAR는 보안 운영 오케스트레이션·자동 사고 대응을 지원한다. SIEM은 로그·이벤트 수집과 상관분석, UEBA는 사용자·개체 행동 분석, TIP는 위협정보 관리에 초점이 있다. 자동 대응 시 승인·감사를 관리한다.~표준화된 대응 흐름을 자동화하고 도구를 연계하는 플랫폼은 ___이다.~SOAR~SIEM
watermark~워터마크·핑거프린팅·DOI~워터마|핑거.?프린|스테가노|Steganography|\bDOI\b|Digital Object Identifier|공모공격|포렌식 마킹~워터마크는 저작권 식별이나 무결성 등의 표시를 콘텐츠에 삽입한다. 동일 원본에 구매자별 식별을 다르게 삽입하면 핑거프린팅이며 여러 사본 비교에 의한 공모 공격을 고려해야 한다. 스테가노그래피는 정보의 존재 자체를 숨기고 DOI는 디지털 객체에 지속적 식별자를 부여한다. 암호화와 저작권 표시는 목적이 다르다.~구매자별 추적 식별자를 콘텐츠에 삽입하는 기술은 ___이다.~핑거프린팅~DOI
webshell~파일 업로드·웹셸·포함 취약점~웹셸|웹쉘|WebShell|업로드 취약점|파일 업로드|RFI|원격 파일 포함|역직렬화|allow_url_fopen|allow_url_include~웹셸은 서버에 존재하는 스크립트를 통해 비인가 원격 제어가 가능해지는 악성 기능이다. 업로드 파일은 서버에서 형식·내용·용량을 검사하고 실행 경로 밖에 저장하며 실행권한을 제한한다. 원격 파일 포함은 신뢰하지 않은 파일 위치를 해석하여 발생한다. PHP 원격 포함 설정을 제한하고 경로를 안전하게 고정한다. 안전하지 않은 역직렬화도 별도 입력 처리 취약점이다.~업로드 파일의 실행을 막기 위해 파일은 ___에 저장한다.~실행 경로 밖~스크립트 실행 경로
signature~전자서명·인증서 관리~\bPKI\b|\bCRL\b|\bOCSP\b|\bX.509\b|인증서 폐지|인증서 폐지 목록|VA\b|LRA\b|인증 경로~PKI는 인증기관·인증서·등록기관·검증 체계를 포함한다. X.509는 인증서 형식, CRL은 폐지 인증서 목록, OCSP는 개별 인증서 상태 조회를 지원한다. CA가 폐지 목록을 생성하고 RA는 신청자 신원을 확인한다. 계층형 구조는 경로가 단순하고 메쉬형 구조는 서로 다른 신뢰 도메인 연결에 유연하다.~인증서 폐지 여부를 실시간 조회하는 프로토콜은 ___이다.~OCSP~CRL
waf~웹 애플리케이션 방화벽~웹.*방화벽|Mod.?Security|WebKnight|Audit Logging|Anti-evasion|Request Filtering|HTTPS Filtering|IP 주소와 포트 기반~WAF는 HTTP 요청·응답, 업로드·콘텐츠 등 애플리케이션 계층을 분석하여 공격 패턴을 제한한다. 일반 네트워크 방화벽은 주로 IP·포트 기반이다. ModSecurity는 요청 필터·정규화·감사 로그를 제공하며 복호화 지점에 통합하면 HTTPS 내용을 검사할 수 있다. WebKnight는 역사적으로 IIS와 관련된 웹 방화벽이다. WAF는 안전한 코드의 보조 통제이다.~HTTP 내용 기반 공격 탐지·차단에 특화된 방화벽은 ___이다.~WAF~포트 기반 방화벽
factors~사용자 인증 요소·생체인증~지식 기반|소지 기반|생체 기반|생체인식|생체 인증|FAR|홍채|인증방법과|인증도구|인식률~지식 요소는 비밀번호 등 알고 있는 정보, 소지 요소는 OTP 토큰·보안키 등 소유한 물품, 생체 요소는 홍채·지문 등 신체 특성이다. 생체 인증에는 유일성·지속성·측정 가능성 및 FAR/FRR 조절이 중요하다. FAR은 타인을 수락하는 비율, FRR은 정당 사용자를 거절하는 비율이다. 안전한 저장과 실패횟수 제한을 적용하며 수치 기준은 시험 시점과 서비스에 따라 다르다.~타인을 정당한 사용자로 오인 수락하는 비율은 ___이다.~FAR~FRR
tlsrecord~TLS 핸드셰이크와 레코드~Handshake|Record Protocol|Record Layer|Record layer|Alert 프로토콜|Change Cipher Spec|암호명세 변경|Client Hello|Server Hello|핸드쉐이킹|핸드셰이크|Abbreviated Handshake|Certification Request|Certificate Request~고전 TLS의 핸드셰이크는 버전·암호·키 및 인증을 협상한다. Record는 메시지 분할·보호, Alert는 오류·종료 신호, Change Cipher Spec은 과거 버전의 보호 매개변수 전환에 관여했다. ClientHello→ServerHello와 인증·키교환→Finished의 흐름이며 서버가 필요시 클라이언트 인증서를 요청한다. TLS 1.3에서는 기록에 AEAD를 적용하며 일반 데이터 압축이나 별도 MAC을 구식 절차와 동일하게 쓰지 않는다.~TLS에서 전송되는 애플리케이션 데이터를 암호학적으로 보호하는 계층은 ___이다.~Record~Handshake
tlsvuln~TLS 취약점과 버전별 대응~Heartbleed|FREAK|Logjam|BEAST|POODLE|Poodle|Spectre|Ghost|Shellshock|Null cipher suites~Heartbleed는 OpenSSL의 길이 검증 오류에 의한 메모리 노출, FREAK와 Logjam은 구식 약한 수출용 암호 협상 관련, BEAST는 과거 CBC 구현, POODLE은 SSL 3.0의 패딩 문제와 관련된다. Spectre는 CPU 추측 실행에 의한 부채널 문제이다. 구식 프로토콜·약한 암호를 끄고 라이브러리를 갱신한다. TLS 1.3에서는 구식 CBC 암호군을 사용하지 않는다.~OpenSSL 길이 검증 취약점으로 메모리 정보가 노출되는 사건명은 ___이다.~Heartbleed~Spectre
dpl~DLP·NAC·MDM 보안 솔루션~\bDLP\b|\bNAC\b|BYOD|MDM|MAM|ESM|MLS|Data Loss Prevention|Network Access Control~DLP는 민감정보의 사용·이동·저장 과정에서 유출 가능성을 탐지·차단한다. NAC는 단말·사용자와 준수 상태에 따라 네트워크 접속을 통제한다. MDM은 모바일 기기 관리, MAM은 모바일 앱 관리, ESM은 여러 보안 시스템 통합 관리이다.~민감 데이터의 외부 유출을 탐지·차단하는 시스템은 ___이다.~DLP~NAC
supply~공급망 공격과 보안 개발~공급망|Supply Chain|supply chain|developer chain attack|PlugX|개발환경 침투|업데이트 서버 침투~공급망 공격은 개발 환경·빌드·배포·업데이트·부품 공급 등의 신뢰 사슬을 악용하여 최종 이용자에게 영향을 준다. 개발과 배포 권한을 분리하고 의존성 점검·서명 검증·빌드 무결성·격리 및 변경 감사를 실시한다. 표적 지속 공격(APT)은 공격의 장기적 성격을 나타내며 공급망 공격과 배타적이지 않다.~제품 제작·배포의 신뢰 사슬을 악용하는 공격은 ___이다.~공급망 공격~단순 스니핑
hsm~하드웨어 기반 키 보호~\bHSM\b|\bTPM\b|보안 토큰|암호 키 보호|하드웨어 저장소|보안토큰~HSM은 암호키의 안전한 생성·저장과 기기 내부 서명·암복호를 지원한다. TPM은 플랫폼 무결성 측정과 키 보호를 지원하고 스마트카드는 제한된 환경에서 자격증명과 키를 보호한다. SIM도 가입자 인증키를 저장하므로 관련성이 없다고 단정해서는 안 된다.~암호키를 기기 내부에 안전하게 보관하고 서명 등을 수행하는 장치는 ___이다.~HSM~SSO
inference~DB 추론·흐름 제어·무결성~추론|흐름통제|흐름 제어|흐름제어|데이터 무결성|DB 보안 요구|Aggregation|데이터 집계|집성|다중 인스턴스화~DB 무결성은 부당한 갱신·조작으로부터 데이터 정확성을 유지하는 요구이다. 추론 통제는 공개된 통계 또는 조합된 결과에서 민감한 개별 정보를 추정하지 못하도록 한다. 접근 통제는 허가되지 않은 접근을 막고 흐름 통제는 정보 이동을 제한한다. 다중 인스턴스화는 다단계 보안에서 낮은 등급 사용자가 높은 등급 레코드의 존재를 추측하는 문제를 줄일 수 있다. 일반 통계 추론에는 출력 제한·집계 크기 제한 등도 고려한다.~비기밀 데이터의 조합으로 기밀정보가 노출되지 않도록 하는 요구는 ___이다.~추론 통제~접근 통제
status~HTTP 상태 코드 및 로그~상태코드|상태 코드|Bad Request|Not Found|Forbidden|Internal Server Error|Bad Gateway|Not Modified|Gateway Timeout|Response.{0,9}코드~HTTP 상태 코드는 1xx 정보, 2xx 성공, 3xx 리다이렉션, 4xx 클라이언트 오류, 5xx 서버 오류이다. 200 OK, 304 Not Modified, 400 Bad Request, 401 인증 필요, 403 Forbidden, 404 Not Found, 405 Method Not Allowed, 500 서버 내부 오류, 502 Bad Gateway, 504 Gateway Timeout을 나타낸다.~서버 내부 오류를 뜻하는 대표 HTTP 코드는 ___이다.~500~400
log~웹·FTP·메일 로그 분석~웹로그|웹 로그|아파치 로그|Apache|error_log|xferlog|로그파일|로그 파일|Received|Message-ID|index.dat|에러 로그~웹 로그에는 구현에 따라 IP·시간·메소드·URL·상태·응답 크기·사용자 에이전트 등을 기록한다. 보안상 민감 요청 본문이나 자격증명은 기록하지 않도록 한다. FTP xferlog는 전송 시간·호스트·크기·파일명·전송 유형·방향 등, 메일 Received 헤더는 각 중계 서버가 기록한 경로 정보이다. From은 위조될 수 있다. 로그를 일관되게 보존·분석하고 무결성과 접근 권한을 지킨다. 구 IE 기록의 index.dat는 역사적 방식이다.~전자우편 중계 경로를 분석할 때 주로 확인하는 헤더는 ___이다.~Received~Content-Type
`);
bank(String.raw`
format~포맷 문자열 취약점·메모리 안전~포맷\s*스트링|Format String|포맷 문자열|Stack 영역|Heap 영역|반환 주소|Race Condition|경쟁 조건|Heap Spraying~포맷 스트링 취약점은 외부 입력이 출력 형식으로 직접 해석되어 프로세스 메모리의 노출·변조 또는 비정상 동작을 일으키는 문제이다. 고정된 형식과 데이터 인자를 분리한다. 스택에는 일반적으로 호출 프레임·지역변수, 힙에는 동적 할당 데이터, 텍스트에는 프로그램 코드, 데이터 영역에는 전역·정적 변수가 위치한다. 경쟁 조건은 공유 자원 접근 시 순서 의존 오류이다.~출력 API에서 외부 입력은 형식 문자열과 ___해야 한다.~분리~결합
fid~DNS 캐시·이름 확인~ipconfig\s*/\s*displaydns|ipconfig\s*/\s*flushdns|DNS Cache|DNS 캐시|Hosts 파일|TTL\(Time To Live\)|whois~윈도우에서 DNS 캐시 확인은 ipconfig /displaydns, 비우기는 /flushdns를 이용한다. 이름 조회는 OS와 설정에 따라 달라지며 구 기출의 대표 순서는 캐시·hosts·로컬 DNS이다. TTL은 캐시 유효시간, WHOIS는 도메인 등록 정보 조회 서비스이다.~윈도우 DNS 캐시 내용을 표시하는 명령은 ___이다.~ipconfig /displaydns~ipconfig /flushdns
ssh~SSH 원격접속과 안전한 전송~\bSSH\b|Secure Shell|\bIPSec\b|파일 전송 보호|패킷 필터링|전송계층.*응용~SSH는 서버 인증과 사용자 인증, 암호화된 원격접속 및 파일 전송을 지원한다. SFTP는 SSH 기반 파일전송이고 FTPS는 FTP를 TLS로 보호한다. 패킷 필터링은 네트워크 방화벽 기능이며 IPsec은 네트워크 계층에서 IP 패킷을 보호한다.~SSH 위에서 제공하는 파일 전송 규격은 ___이다.~SFTP~TFTP
commerce~전자화폐·전자결제 구조~전자\s*화폐|전자지불|전자 지불|전자 지급|전자지급|Payment Gateway|\bPG\b|에스크로|Escrow|Mondex|Ecash|E-Cash|Netcash|Payme|ChipKnip|Proton|Milicent|K-Cash|Visa Cash|전자지갑|지불브로커|\bEBPP\b|\bCVC\b|\bCVV\b~전자지불은 인증·기밀성·무결성·부인방지와 이중사용 방지가 중요하다. 전자화폐의 전통적 모델은 인출(은행→사용자), 지불(사용자→상점), 예치(상점→금융기관)이다. E-Cash·NetCash·Payme는 역사적 네트워크형, Mondex·Visa Cash·K-Cash·ChipKnip·Proton은 저장형으로 분류된다. 결제 게이트웨이는 가맹점 결제를 금융기관에 중계하고 에스크로는 상품 인도까지 대금을 보관한다. CVC/CVV/CID는 카드 보안코드 명칭이며 CSS는 문서 표현 규격이다. 익명성·추적성 및 분할성과 이중지불 방지는 서로 다른 설계 요구이다.~상품 인도까지 제3자가 대금을 보관하는 서비스는 ___이다.~에스크로~PG
vote~전자투표 방식과 보안 요구사항~전자\s*투표|PSEV|키오스크|\bREV\b|\bLKR\b|투표기~전자투표는 적격성·비밀성·단일성·완전성 또는 정확성·검증 가능성이 중요하며 매표와 강압 위험을 고려한다. 지정 투표소의 전자투표(PSEV), 공공 장소의 키오스크 투표, 원격전자투표(REV)는 물리적 통제와 투표 위치가 다르다. 독립성은 전자입찰에서 주로 제시되는 요구사항이다.~선거인단이 관리하는 지정 투표소 전자투표 방식은 ___이다.~PSEV~REV
wifi~무선 랜 보안·WPA2~WPA2|\bWPA\b|\bWEP\b|WLAN|802\.11i|SSID|무선랜|무선 랜~WEP는 안전하지 않은 구 무선랜 방식, WPA는 과도기적 보완, WPA2는 IEEE 802.11i 기반으로 AES-CCMP 등을 활용한다. Enterprise는 802.1X/EAP 인증 체계를 이용한다. 최신 지원 환경에서는 WPA3를 고려하며 SSID 숨기기만으로 접근을 차단할 수 없다. 설정·AP 인증·물리보안·패치를 관리한다.~IEEE 802.11i에 기반하여 널리 쓰인 무선랜 보안 규격은 ___이다.~WPA2~WEP
phishing~피싱·도메인 악용~피싱|스미싱|큐싱|워터링 홀|Domain Shadowing|Fast Flux|도메인 탈취~피싱은 거짓 사이트나 메시지로 정보를 요구하는 사회공학, 스피어 피싱은 특정 표적형, 스미싱은 문자메시지, 큐싱은 QR코드 악용, 워터링홀은 표적의 평소 방문 사이트 악용이다. Domain Shadowing은 탈취된 도메인 관리 권한으로 하위 도메인을 악용하고 Fast Flux는 연결 IP를 빈번하게 교체하는 유형이다. 도메인 계정 보호·TLS·위협정보·웹 접근 통제를 실시한다.~특정 개인이나 기관에 맞춘 표적형 피싱은 ___이다.~스피어 피싱~무차별 스팸
malcode~악성코드와 코드 취약점 분류~악성코드|트로이목마|Trojan|Exploit|Worm|스니퍼|Active Contents|Mail Bomb|Backdoor|\bAPT\b~Trojan은 정상 프로그램처럼 가장한 악성코드, Worm은 감염을 스스로 전파할 수 있는 악성코드, Exploit은 취약점을 악용하는 코드 또는 기법, Backdoor는 정상 접근통제를 우회하는 숨겨진 접근 기능이다. 메일의 Active Contents는 HTML·스크립트 렌더링, Mail Bomb은 대량 메시지에 의한 자원 소모가 핵심이다. 안전한 메시지 렌더링·첨부파일 검사·패치·권한 제한을 적용한다.~정상 소프트웨어처럼 위장한 악성코드는 ___이다.~트로이목마~웜
path~파일 다운로드·경로 조작~파일다운로드|파일 다운로드|File Download|Path Traversal|경로 조작|직접 객체 참조|부적절한 인가|파라미터 변조~파일 다운로드 취약점은 요청된 파일 식별자와 호출자 권한을 검증하지 않아 허용 범위 밖의 파일을 읽을 수 있는 문제이다. 서버에서 권한을 확인하고 안전한 식별자와 고정된 저장 경로를 사용하며 정규화 후 허용 범위를 점검한다. 단순 확장자 필터·URL 은닉은 충분하지 않다. 직접 객체 참조는 객체별 인가 누락이 핵심이다.~다운로드 경로 검사는 파일 위치뿐 아니라 사용자의 ___도 확인해야 한다.~접근 권한~브라우저 색상
owasp~OWASP Top 10과 안전한 개발~OWASP|취약점 분석 평가|알려진 취약점 컴포넌트|민감한 데이터 노출|인증 및 세션관리|XXE|XML 외부 개체|프로토타이핑|수명주기~OWASP Top 10은 발표 연도별 구성이 다르다. 2013년에는 인젝션·XSS·CSRF 등이, 2017년에는 XXE와 불충분한 로깅·모니터링 등도 포함되었다. XXE는 XML 외부 엔티티 처리 문제로 불필요 외부 리소스 처리를 제한한다. 프로토타이핑은 요구사항을 시제품으로 검증하고 안전한 개발에는 설계·코딩·검증·배포 전 과정 통제가 필요하다.~외부 엔티티를 처리하는 XML 파서의 보안 약점은 ___이다.~XXE~CSRF
suid~유닉스 권한·웹 서버 파일 관리~suid|setuid|파일 기술자|자식 프로세스|환경변수|httpd\.conf|권한.*root|모니터링.*파일~유닉스의 setuid 실행 파일은 소유자 권한으로 동작할 수 있어 특권 프로그램과 권한 변경을 주기적으로 점검한다. 실행 경로와 환경 변수·파일 기술자를 안전하게 관리하고 설정 파일의 소유자와 쓰기 권한을 최소화한다. 파일 권한 755는 소유자 읽기·쓰기·실행, 다른 사용자 읽기·실행이며 640은 소유자 읽기·쓰기, 그룹 읽기이다. 웹 설정 권한은 배포와 사용자 모델에 따라 달라진다.~일반 파일에 소유자의 읽기·쓰기와 그룹의 읽기만 부여하는 권한은 ___이다.~640~777
volatile~포렌식 수집·휘발성~휘발성|Routing Table|ARP Cache|Register|Temporary File System~휘발성 정보는 전원·프로세스 종료로 사라질 수 있으므로 수집 순서를 고려한다. 전형적으로 CPU 레지스터·캐시, 라우팅·ARP 캐시·프로세스·메모리 등, 임시 파일, 디스크 순으로 변동 가능성이 줄어든다. 실제 수집은 영향과 절차에 따라 결정하고 이력을 기록한다.~나열된 항목 중 일반적으로 휘발성이 높은 정보는 ___이다.~레지스터·캐시~디스크
kerberos~Kerberos·통합 접근 관리~Kerberos|커버로스|타임스템프|TGS|KDC|EAM|Extranet Access Management|ERP|RADIUS~Kerberos는 KDC의 인증 및 티켓 부여 기능을 통해 서비스에 제시할 제한된 수명 티켓을 발급한다. 대칭키와 타임스탬프를 활용해 인증 및 재생 제한을 지원하고 시간 동기화가 중요하다. RADIUS는 네트워크 인증·인가·계정관리, EAM은 통합 인증·권한·접근관리, ERP는 기업 자원관리이다.~Kerberos에서 재생 공격 완화에 이용하는 시간 정보는 ___이다.~타임스탬프~MAC 주소
proxy~프록시·요청 중계~Transparent Proxy|Distortion Proxy|프락시 서버|프록시 서버|HTTP_X_FORWARDED_FOR|HTTP_VIA~프록시는 클라이언트와 서버 사이 요청을 중계한다. 투명 프록시는 원래 클라이언트 주소를 전달할 수 있고 익명·왜곡 프록시는 숨기거나 다른 주소를 전달하는 경우가 있다. X-Forwarded-For는 신뢰한 프록시가 기록·검증한 값만 신뢰하며 외부 임의 헤더를 접근통제의 유일한 근거로 삼지 않는다.~원 클라이언트 IP 전달이 가능한 프록시의 구 분류는 ___이다.~투명 프록시~왜곡 프록시
recovery~데이터베이스 복구·체크포인트~체크포인트|checkpoint|데이터베이스 복구|트랜잭션 기록~체크포인트는 DB 상태 및 회복 기준점을 기록하여 장애 후 로그 탐색과 회복 범위를 줄인다. 미완료 트랜잭션의 취소(UNDO)와 완료된 변경의 재적용(REDO)은 로그·회복 방식에 따라 처리한다. 백업은 별도 재해 대응에 필요하다.~DB 장애 회복 시 로그 탐색 범위를 줄이는 기준 기록은 ___이다.~체크포인트~캐시 포이즈닝
`);
function assign(exam,topics){
 const ids=topics.trim().split(/\s+/);
 if(ids.length!==20)throw new Error(exam+' '+ids.length);
 ids.forEach((id,i)=>{
  const keys=id.split(',');
  for(const key of keys)if(!concepts.has(key))throw new Error(exam+' missing '+key);
  mapping.set(exam+':'+(41+i),keys);
 });
}
assign('ccw20230311','listing wap pgp,cryptoimpl ftpusers iot sql buffer dual sinkhole android smtp android xss robots obfuscation amplification view trace ebxml tftp');
assign('ccw20220625','pgp,blind otp session,path bounce injection,csurf darkweb set dnsattack amplification activepassive ransom dbauth sso dbauth,view xss buffer sso,hsm smime dnssec,dnsrecord blind,commerce');
assign('ccw20220313','tls ebxml dnsrecord tls drm,watermark spam forensic cryptoimpl smuggling dbsolution ftpusers sql robots auction fds bounce spam amplification ransom xss');
assign('ccw20210904','webcrypto dbsolution captcha xmlsec wpki obfuscation mailroles http ftpmod dnssec testtype mailroles chain drm sso forensic csurf fds envelope soar');
assign('ccw20210327','watermark webshell dnsrecord http bounce session blind dual tftp pgp ftpmod mailroles waf forensic csurf otp factors dnsattack http envelope');
assign('ccw20200905','sso dnssec buffer tlsrecord dbauth session drm buffer forensic log view fds dpl bounce wpki injection tlsvuln tls log otp');
assign('ccw20200530','ssh inference hsm dnsrecord injection xss,csurf,format tlsrecord,ssh tlsrecord sql forensic status tls xss tlsvuln supply csurf watermark fid amplification sql');
assign('ccw20190907','inference forensic commerce log bounce dbauth factors drm webcrypto,webshell owasp volatile bounce tls commerce xss buffer sql session,csurf csurf suid');
assign('ccw20190323','bounce forensic phishing malcode ftpusers format xss fid dual tlsvuln sql sql phishing wpki tlsrecord sso,kerberos tls testtype mailroles status');
assign('ccw20180908','webcrypto,signature auction robots buffer obfuscation commerce wifi drm http watermark fid ftpmod watermark tlsrecord ebxml tlsvuln suid tlsrecord pgp view');
assign('ccw20180331','format xss sql ftpmod webshell bounce activepassive spam pgp smime ftpusers tls,ssh,otp chain dpl dnssec tls owasp dpl supply csurf');
assign('ccw20170909','owasp http commerce view suid hsm ftpmod log tls,set sso pgp status session http drm malcode,spam trace spam malcode signature');
assign('ccw20170325','http malcode log status http bounce otp fid smime http tlsrecord drm sso buffer log mailroles testtype sql wifi set,dual');
assign('ccw20160924','mailroles cryptoimpl webshell otp tls smime xss ftpmod injection,format kerberos malcode format pgp smime trace status sso csurf smime owasp');
assign('ccw20160402','amplification,malcode,csurf csurf fid,sql,xss tftp buffer pgp recovery view inference inference xss sql tlsrecord otp tlsrecord factors buffer xss watermark commerce');
assign('ccw20150919','webcrypto dual commerce tlsrecord commerce tlsrecord vote ftpusers,ftpmod commerce otp bounce mailroles spam smime smime xss webshell,session,sql waf waf dnssec');
assign('ccw20150328','dnssec,phishing watermark tls inference set dual tlsrecord vote blind webshell pgp xss commerce auction set drm log mailroles auction commerce');
assign('ccw20140927','bounce spam ftpmod vote smtp inference tls pgp dual commerce signature commerce tlsrecord vote path sql smime xmlsec commerce auction');
assign('ccw20140405','ftpmod ftpmod dual vote,commerce smime vote commerce otp inference mailroles owasp csurf owasp,cryptoimpl set tls commerce auction xmlsec,ebxml waf dnsattack');
assign('ccw20131026','log bounce injection pgp bounce spam,smtp ebxml tlsrecord commerce ftpmod dnsrecord wifi session,waf,sql,xss blind,commerce signature smtp waf signature auction set');
assign('ccw20130706','ftpmod ftpmod ftpusers tftp ftpmod malcode spam session xss sql buffer inference dbauth set tlsrecord wpki proxy ebxml kerberos sql');
const errors=new Set((
 'ccw20230311:43 ccw20230311:46 ccw20230311:51 ccw20230311:56 ccw20220625:41 ccw20220625:49 '+
 'ccw20220313:46 ccw20220313:56 ccw20210904:47 ccw20210327:59 ccw20200905:42 ccw20200905:59 '+
 'ccw20200530:42 ccw20190907:44 ccw20190907:47 ccw20190323:46 ccw20180908:45 ccw20170909:48 '+
 'ccw20170909:50 ccw20150919:45 ccw20150919:53 ccw20150328:47 ccw20140927:42 ccw20140927:43 '+
 'ccw20140927:45 ccw20140927:59 ccw20140405:58 ccw20131026:50 ccw20131026:54 ccw20130706:45 '+
 'ccw20130706:47 ccw20130706:60 ccw20170909:46 ccw20150328:60'
).split(' '));
function detail(id,topic,body,figure=false){specific.set(id,{topic,body,figure});}
detail('ccw20230311:43','OpenPGP 알고리즘과 구 기출 오류','AES가 PGP 암호 알고리즘이 아니라고 단정하는 것은 부정확하다. 현행 OpenPGP는 AES 지원을 규정한다. 알고리즘은 버전별로 달라지며 RSA·SHA·Diffie-Hellman 계열은 역할과 지원 프로파일이 서로 다르다.');
detail('ccw20230311:46','SQL 삽입의 영향','데이터 노출·인증 우회·데이터 변조 등은 대표적 결과이다. 구성 및 권한에 따라 서비스 방해도 결과가 될 수 있으므로 서비스 거부가 불가능하다고 단정하는 문제는 암기에서 제외한다.');
detail('ccw20230311:51','SMTP 인증과 전송 순서','표준 SMTP 송신 흐름에서는 EHLO 후 필요시 AUTH를 진행하고 MAIL FROM으로 발신자를 지정한 뒤 RCPT TO로 수신자를 지정한다. DATA는 이후 동작이다. 원문 확정답안은 전원 정답 처리되었다.');
detail('ccw20230311:56','재귀 DNS와 증폭 대응','구 문항의 Interactive Query라는 명칭에 유의한다. 내부 신뢰 클라이언트로 재귀 질의를 제한하는 것이 증폭 방어의 핵심이다. 권한 DNS와 재귀 DNS는 역할이 다르다.');
detail('ccw20220625:49','서비스 거부 공격의 자원 구분','시험에서 네트워크 대역폭 소모형과 서버 상태·처리량 소모형으로 분류하는 경우가 있다. 실제 ICMP·SYN·ACK·DNS Flood는 환경과 트래픽에 따라 네트워크 및 처리 자원을 함께 소모할 수 있다.');
detail('ccw20220625:50','수동 및 능동 공격 비교','표의 트래픽 분석은 정보 관찰에 해당하는 수동 공격이고 삽입 공격은 통신 내용을 바꾸는 능동 공격이다. 재생 공격·삭제·변조 역시 능동 공격이다.',true);
detail('ccw20220313:49','HTTP 요청 경계 분석','그림에서 Content-Length와 Transfer-Encoding의 해석 불일치 가능성을 보여준다. 방어자는 프록시와 백엔드 요청 파싱 일관성 및 모호한 프레이밍 거부 정책을 점검한다.');
detail('ccw20220313:46','SpamAssassin 판별 기준','헤더·본문·발송 출처·URL 등이 스팸 점수에 쓰이고 규칙 설정에 따라 MIME·첨부 관련 조건도 가능하다. 한 가지 신호만으로 분류한다는 선지는 현대 구현과 다르다.');
detail('ccw20220313:56','FTP 바운스와 반사 공격','원의 제3자 접속 문제와 포트 스캔이 핵심이다. 구성에 따라 반사나 우회가 가능하므로 한 가지 공격명만으로 모든 상황을 단정하지 않는다.');
detail('ccw20220313:60','JSP 안전 출력','그림의 JSTL c:out은 텍스트 출력에서 기본적으로 XML 특수문자 이스케이핑을 수행한다. 다만 HTML 속성·스크립트·URL 등 문맥은 별도 안전한 인코딩이 필요하다.');
detail('ccw20210327:42','웹셸 코드의 방어적 판별','그림의 ASP 스크립트는 요청 데이터를 동적 코드로 평가하는 위험한 기능을 가진다. 해당 파일을 격리하고 배포 무결성 및 침입 경로를 확인한다.');
detail('ccw20210327:57','인증 요소 비교표','표의 지식 기반은 비밀번호, 소지 기반은 OTP 토큰, 생체 기반은 홍채로 연결된다. 서로 다른 인증 요소를 결합할 때 다중요소 인증이라 한다.',true);
detail('ccw20210327:60','SET의 혼합암호 단계','송신자 개인키는 서명, 별도 대칭키는 메시지 암호화, 수신자 공개키는 대칭키 보호에 사용된다. 단순 암호화와 서명 연산을 구분한다.');
detail('ccw20200905:42','DNSSEC 방어 범위','원문 분석표가 누락되었다. DNSSEC은 DNS 응답의 출처·무결성을 검증하지만 단말 hosts 파일을 보호하거나 모든 피싱·DDoS를 막지 않는다.');
detail('ccw20200905:43','메모리 경계 점검','그림의 보안 권고는 드라이버 경계값 검사 미흡에 따른 버퍼 오버플로우 유형이다. 방어는 공급자 패치와 취약한 구성의 제한, 로그 확인을 포함한다.');
detail('ccw20200905:59','웹 로그에서 기록되는 항목','요청 URL과 메소드·접속 IP·시각·인증 사용자 식별자는 로그 형식에 따라 포함될 수 있다. 요청 본문이나 민감 정보를 무제한 기록하지 않으며, 원문 선택지의 요청 내용 제외는 로그 설정에 따라 달라질 수 있다.');
detail('ccw20200530:48','구 TLS 핸드셰이크 순서','문제의 제시 항목에서는 ClientHello→ServerHello→Server Key Exchange→Client Key Exchange→Change Cipher Spec으로 연결된다. 인증서·Finished 등 전체 단계를 생략한 구 시험이며 TLS 1.3의 세부 흐름은 다르다.');
detail('ccw20200530:51','HTTP 응답 범주','그림의 성공은 2xx, 서버 오류는 5xx, 추가 자원 위치로의 이동은 3xx에 해당한다.');
detail('ccw20190907:44','웹 로그 분석의 목적','특정 페이지 요청이 많을 때도 오류 또는 서비스 거부 여부를 조사할 수 있다. 일반적인 요청 패턴 분석은 정상적 보안 조치이므로 출처의 정답을 절대적 규칙으로 암기하지 않는다.');
detail('ccw20190907:47','생체인식 구 가이드라인','문항은 실패 횟수 제한과 FAR 기준을 출제 당시 구 인증 가이드에서 묻는다. 생체 및 대체 인증의 실패 횟수 제한, 안전한 하드웨어 저장소와 취약점 패치가 일반적 핵심이며 특정 FAR 수치를 최신 보편 기준처럼 적용하지 않는다.');
detail('ccw20180908:57','Apache 파일 권한표','기출 표에서는 httpd 실행 파일 511, passwd 그룹 nobody 및 httpd.conf 640을 답안으로 제시한다. 511은 소유자의 읽기·실행, 그룹과 기타 사용자의 실행, 640은 소유자의 읽기·쓰기 및 그룹의 읽기 권한이다. 실제 설정은 실행계정과 배포 정책에 맞춰 최소 권한으로 정한다.',true);
detail('ccw20180331:43','웹 접속 로그와 SQL 삽입 탐지','그림의 URL 인코딩된 쿼리 입력이 인증 관련 데이터 처리에 비정상적으로 전달된 흔적을 보여준다. 로그를 분석하되 공격 문자열을 실행하지 않고, 매개변수화 쿼리와 입력 검증·권한을 확인한다.');
detail('ccw20170909:45','특권 파일 감시','그림은 파일 검색 도구에서 소유자, 권한 비트, 검색 결과 처리 옵션을 조합해 setuid 파일을 점검하는 형태이다. 정상 특권 파일 목록과 변경을 비교하여 예외를 조사한다.');
detail('ccw20170909:48','로그 회전과 감사','로그 검사 활성화와 로그 회전은 보안상 적절한 조치이다. 디스크 고갈을 막고 보존·무결성 정책을 함께 적용한다. 원문의 정답과 일치하지 않는 기술적 쟁점이 있다.');
detail('ccw20170909:46','SIM 및 안전한 키 저장','SIM/USIM에도 가입자 인증에 쓰이는 키가 보호되어 저장된다. 용도는 TPM/HSM과 다르지만 암호키 보호와 무관하다고 단정하지 않는다.');
detail('ccw20170325:45','URL 쿼리 인코딩','쿼리 시작은 ?이고 변수 구분은 &, 값은 =과 결합한다. %는 퍼센트 인코딩, +는 폼 인코딩에서 공백을 표현하며 변수 구분 기호가 아니다.');
detail('ccw20160924:58','CSRF 요청 검증','그림의 조합은 상태 변경용 POST, 요청 검증 토큰, 사용자 세션 검증 및 민감 조작에 대한 재인증이다. POST 단독 사용에는 방어 효과가 충분하지 않다.');
detail('ccw20150919:45','결제대금예치 구 기출 오류','상품을 받은 후 판매자에게 결제대금을 지급하는 제3자 보관 방식은 에스크로이다. E-Cash는 전자화폐 방식으로 원문 정답 표기와 맞지 않는다.');
detail('ccw20150328:47','TLS 인증 단계','서버 인증서를 통해 서버를 인증한다. CertificateRequest는 서버가 클라이언트 인증서를 요구하는 메시지이다. 원문 설명과 선택지가 정확히 대응하지 않는다.');
detail('ccw20150328:57','Syslog 심각도 순서','높은 위험도부터 emerg(0), alert(1), crit(2), error(3), warning(4), notice(5), info(6), debug(7) 순이다. 심각도 숫자가 작을수록 중대하다.');
detail('ccw20140927:43','FTP 연결 그림의 주의점','제시 그림의 두 번째 연결 화살표는 서버에서 클라이언트 방향으로 표시되어 능동 연결처럼 보인다. 선택지는 수동 FTP와 능동 FTP 설명이 혼재하므로 원문 답안을 그대로 외우지 않는다.',true);
detail('ccw20140927:45','SMTP 인증 표시','그림에는 HELO·MAIL FROM·RCPT TO·DATA 흐름이 보이고 AUTH 교환은 명시되지 않았다. AUTH가 인증 확장이라는 점과 실제 로그에서 수행 여부를 분리해 확인한다.');
detail('ccw20140405:42','FTP 포트 계산','구 FTP 주소 표기의 끝 두 수는 16비트 포트의 상위·하위 옥텟이다. 예시 9와 17은 9×256+17=2321번이다. 프로토콜 분석 및 방화벽 로그 확인에 응용한다.');
detail('ccw20140405:58','전자거래 XML 규격 구분','SAML·XKMS·XACML은 XML 기반 보안 규격이며 ebXML의 핵심 구성요소와 동일하지 않다. CALS는 제품 수명주기 정보 통합과 관련된 개념이다.');
detail('ccw20131026:41','FTP 로그 항목','xferlog의 전송 시각, 파일 크기, 파일명, 전송 유형 및 방향 등의 필드를 구분한다. 전송 유형과 압축 여부를 혼동하지 말고 실제 로그 형식 정의를 기준으로 분석한다.');
detail('ccw20131026:50','수동 FTP 접속 주의점','수동 모드에서는 서버가 데이터 포트를 알리고 클라이언트가 그 포트에 연결한다. PASV 명령 사용과 서버의 포트 안내는 모두 일반적으로 옳다.');
detail('ccw20131026:54','전자화폐의 익명성과 추적성','은닉서명은 원문을 가리고 서명해 익명성을 높인다. 이중지불 적발이나 조건부 추적은 결제 시스템의 추가 설계에 달려 있으며 은닉서명 자체가 일반적인 추적 기능이라고 단정하지 않는다.');
detail('ccw20130706:45','FTP 전송 그림의 모드','그림에는 클라이언트 제어 연결 후 서버 데이터 포트가 클라이언트로 연결하는 흐름이 나타나 능동 모드에 해당한다. 선택지는 수동 모드 설명이 혼재하므로 양쪽 연결 주체를 비교해 확인한다.',true);
detail('ccw20130706:47','SpamAssassin 베이즈 점검','SpamAssassin은 헤더·본문 규칙과 Bayesian 통계 학습을 지원한다. 첨부파일 관련 점검은 설정 및 플러그인에 따라 달라진다. 베이즈를 미지원한다고 단정하는 원문 답안은 제외한다.');
detail('ccw20130706:55','구 RSA 기반 SSL 핸드셰이크','그림의 항목은 버전·암호군 협상 후 키 교환 및 필요시 클라이언트 인증, 이후 키를 이용한 보호 통신을 나타낸다. 세부 메시지는 TLS 버전과 키 교환 방식마다 다르다.');
detail('ccw20130706:57','투명 HTTP 프록시 헤더','REMOTE_ADDR 및 VIA는 프록시 경로, X-Forwarded-For는 원 클라이언트 주소를 나타낼 수 있다. 신뢰한 프록시가 제공한 헤더인지 검증해야 한다.');
detail('ccw20130706:60','오류 메시지와 정보 노출','그림의 DB 드라이버·페이지·형 변환 오류는 애플리케이션 내부 구조나 데이터 노출 위험을 보여준다. 오류에 표시된 문자열만으로 특정 계정의 존재를 단정하기는 어렵다. 일반화된 오류 페이지와 안전한 쿼리 처리를 적용한다.');
bank(String.raw`
webstack~웹 서버와 클라이언트 실행 환경~서버 측 스크립트|\bJSP\b|\bASP\b|\bPHP\b|\bHTML\b|\bIIS\b|웹 서버.*스크립트~JSP·ASP·PHP 등은 서버 측에서 동적 응답을 생성할 수 있다. HTML은 문서 구조를 표현하는 마크업이며 JavaScript는 브라우저에서 실행되거나 별도 서버 실행환경에서도 이용된다. IIS와 Apache는 웹 서버이며 접근제어·불필요 모듈 제거·안전한 구성·패치가 중요하다.~웹 문서 구조를 표현하는 마크업 언어는 ___이다.~HTML~JSP
ftpcommands~FTP 명령·전송 로그~\bSTOR\b|\bRETR\b|\bCWD\b|\bRMD\b|\bMKD\b|\bLIST\b|xferlog|\bPASV\b~FTP에서 STOR는 파일 저장, RETR은 파일 가져오기, CWD는 작업 디렉터리 변경, MKD는 디렉터리 생성, RMD는 디렉터리 제거, LIST는 목록 확인이다. 제어와 데이터 연결을 분리하며 전송 로그에는 시간·파일명·크기·방향 등의 항목이 기록된다. TFTP는 이러한 FTP 명령 집합을 지원하지 않는다.~FTP에서 작업 디렉터리 변경 명령은 ___이다.~CWD~MKD
mailpolicy~메일 서버 릴레이 제한·접근 정책~/etc/mail/access|sendmail|DISCARD|REJECT|메일.*릴레이|스팸메일 Relay|메일 서버.*공격~메일 릴레이는 제출 서버와 인증된 사용자 등 허용된 대상만 사용할 수 있게 제한하여 오픈 릴레이를 방지한다. 전통적 Sendmail access 설정에서 REJECT는 거부, DISCARD는 통상 알림 없이 폐기, RELAY는 허용, 550 메시지는 영구 거부 응답과 관련된다. 대량 메일에 의한 서비스 거부를 위해 연결 및 수신량을 제한한다.~Sendmail에서 메시지를 알림 없이 폐기하는 구 정책 키워드는 ___이다.~DISCARD~RELAY
`);
function revise(id,keys){mapping.set(id,keys.split(','));}
revise('ccw20200530:46','tls,ssh');
revise('ccw20200530:47','xss,csurf,webshell,format');
revise('ccw20190907:49','webstack');
revise('ccw20160924:48','ftpcommands');
revise('ccw20131026:46','mailpolicy');
revise('ccw20170909:56','mailpolicy,malcode,spam');
revise('ccw20170909:59','malcode');
revise('ccw20130706:42','ftpmod,webstack');
revise('ccw20130706:44','tftp,ftpcommands');
revise('ccw20160402:49','set');
revise('ccw20160402:50','inference');
revise('ccw20160402:48','view');
detail('ccw20220625:41','PGP 서명 알고리즘의 복수 정답','구 PGP에서는 DSS/SHA와 RSA 모두 전자서명에 활용할 수 있다. 3DES는 대칭 암호, Radix-64는 문자 인코딩이다. 최종 복수 정답 문항이라 빈칸으로 출제하지 않는다.');
detail('ccw20140405:50','메일 관련 포트 비교','POP2의 역사적 109번, POP3 over TLS의 995번과 IMAP over TLS의 993번은 메일과 관련된다. 현대 기본 수신은 POP3 110, IMAP 143이다.');
detail('ccw20190907:49','서버 측 응답 생성','JSP·ASP·PHP는 서버에서 동적 응답을 만들 수 있다. HTML은 생성된 응답이나 정적 문서의 구조를 표현하는 마크업이다.');
detail('ccw20160924:48','FTP 파일 명령 비교','RMD는 디렉터리 제거, STOR는 파일 저장, CWD는 작업 디렉터리 변경, MKD는 디렉터리 생성, 목록 조회는 LIST이다.');
detail('ccw20131026:46','접근 제어 메일 정책','전통 Sendmail DISCARD는 메일을 통상 알림 없이 폐기하며 REJECT는 거부 응답을 반환한다. RELAY는 허용 대상으로 메일 릴레이를 허용한다.');
const norm=value=>String(value??'').normalize('NFKC').replace(/\s+/g,' ').trim();
export function reviewSecurityApplication(papers){
 const rows={},unresolved=[],audits=[];
 securityApplicationFigures.clear(); securityApplicationReviewedImages.clear(); securityApplicationInvalid.clear();
 for(const paper of papers){
  const out=rows[paper.exam_id]=[];
  for(const q of paper.questions.filter(q=>q.number>=41&&q.number<=60)){
   const id=paper.exam_id+':'+q.number;
   const keys=mapping.get(id);
   if(!keys){unresolved.push(id);continue;}
   const fields=[[0,norm(q.text)],...q.choices.map(c=>[c.number+1,norm(c.text)])];
   const imageBits=[...(q.images?.length?[1]:[]),...q.choices.filter(c=>c.images?.length).map(c=>c.number+1)];
   const images=imageBits.length;
   if(images)securityApplicationReviewedImages.add(id);
   const invalid=errors.has(id)||/문제\s*(?:복원\s*)?오류|오류 신고|복수\s*정답|모두\s*정답|정답이 두 개|정답 없음|그림파일이 없습니다/.test(q.text??'');
   if(invalid)securityApplicationInvalid.add(id);
   const primaryBits=[...new Set([0,...imageBits,q.correct_answer+1])];
   const item=specific.get(id);
   const found=[];
   if(item){
    found.push([q.number,primaryBits,item.topic,item.body,'','','summary']);
    if(item.figure)securityApplicationFigures.add(id);
   }
   const add=(entry,bits,drill=true)=>{
    if(!bits.length)return;
    found.push([q.number,bits,entry.topic,entry.body,'','','summary']);
    if(!drill||invalid||!entry.prompt||!entry.answer||!entry.other||entry.answer===entry.other)return;
    const body=entry.prompt.replace('___',entry.answer);
    if(!body.includes('___')&&body.split(entry.answer).length===2)found.push([q.number,bits,entry.topic,body,entry.answer,entry.other,undefined]);
   };
   for(const key of keys){
    const entry=concepts.get(key);
    const matches=fields.filter(([,v])=>v&&entry.pattern.test(v)).map(([b])=>b);
    const bits=[...new Set([...primaryBits,...matches])];
    add(entry,bits);
   }
   // Reuse curated comparison summaries for alternatives actually mentioning the concept.
   for(const [key,entry] of concepts){
    if(keys.includes(key))continue;
    const matches=fields.filter(([,v])=>v&&entry.pattern.test(v)).map(([b])=>b);
    if(matches.length)add(entry,matches,false);
   }
   out.push(...found);
   const covered=[...new Set(found.flatMap(r=>r[1]))];
   audits.push({id,number:q.number,covered,reviewedFields:[...new Set([...fields.filter(([,v])=>v).map(([b])=>b),...imageBits])],missing:fields.filter(([,v])=>v).map(([b])=>b).filter(b=>!covered.includes(b)),images});
  }
 }
 return {rows,unresolved,audits};
}
