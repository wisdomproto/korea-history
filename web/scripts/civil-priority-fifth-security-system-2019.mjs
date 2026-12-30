export default function(review){
const s='9급-국가직-공무원-정보시스템보안',p='cs20190406';
const r=(n,a,t,f,k='',o='',q='')=>review(s,p,n,a,t,f.split('|'),k,o,q);
r(1,1,'HTTPS 프로토콜','기존 HTTPS는 HTTP over SSL/TLS over TCP이다(현대 HTTP/3는 QUIC).|SET는 결제 보안 규격이다.|SOAP 웹 서비스 메시지 형식이며 HTTPS 필수 아님.|SOAP와 SET 모두 필수 아님');
r(2,3,'OWASP 웹 보안','IETF는 인터넷 표준화 기관이다.|Web Application Security WG는 여기서 요구한 고유 기관명 아니다.|OWASP(Open Worldwide Application Security Project, 과거 Open Web 명칭)는 웹 보안 Top10 발표한다.|W3C 웹 기술 표준화 기구이다');
r(3,4,'SSH 기밀성','IP는 기본적으로 평문 전달 계층이다.|UDP는 자체 암호화 기능 없다.|Telnet은 원격 터미널 평문이다.|SSH는 암호화·무결성·인증 원격접속이다');
r(4,1,'피싱 위장','피싱은 정상 사이트·기관 사칭 통한 정보 유출 유도한다.|Evil Twin은 무선 AP 위장 유형이다.|Unpacking 실행파일 분석 기술이다.|Cyberbullying은 온라인 괴롭힘이다');
r(5,1,'PGP 하이브리드 암호','고전 PGP는 IDEA 본문 암호화와 RSA 서명·키 보호 등을 결합한다.|PEM은 IETF 메일 보호 구규약이다.|S/MIME X.509 CMS 기반 메일 보호다.|IMAP 메일함 접근 프로토콜이다');
r(6,1,'프로토콜 계층','ICMP는 네트워크 계층이다.|POP3 응용 메일 수신이다.|TFTP 응용 간단 파일전송이다.|SNMP 응용 망관리이다');
r(7,4,'TCP Wrapper','APT는 지능적 지속 위협 유형이다.|DDL DB 정의 언어다.|UTMP 로그인 세션 기록이다.|TCPWrapper는 지원 서비스 연결 접근제어 도구로 hosts.allow/deny 사용한다');
r(8,1,'PHP 안전한 호출','cmd는 기본 PHP 함수명이 아니다.|system은 외부 명령 실행 기능 있어 비신뢰 입력은 위험하다.|eval은 문자열을 PHP 코드로 실행한다.|exec도 외부 명령 실행 함수이다');
r(9,2,'DAC 접근제어','MAC은 중앙의 등급·범주 정책 강제한다.|DAC은 자원 소유자가 재량 권한 설정·위임한다.|RBAC은 역할별 권한 할당이다.|ABAC은 주체·객체·환경 속성 기준 정책이다.','DAC','MAC','자원 소유자의 재량으로 접근권한을 부여·위임할 수 있는 모델은 ___이다.');
r(10,4,'StackGuard Canary','Full Canary는 이 문제의 유형 명칭 아니다.|Buffer Canary는 정형 유형 명칭 아니다.|스택 canary는 총칭이다.|Random Canary는 예측 난수값을 스택에 넣어 변조 확인하는 유형이다');
r(11,3,'공통평가기준 CC','TCSEC 미국 평가기준 등급 C/B/A 등이다.|ITSEC 유럽 기준이다.|CC 국제 공통평가기준 EAL 보증등급, 기능·보증 요구사항 분리한다.|ISO27001 정보보호 관리체계 인증 표준이다.','CC','ISO 27001','IT 보안 제품의 기능 및 보증 요구사항을 평가하는 국제 공통 기준은 ___이다.');
r(12,4,'Linux 권한 명령','chmod 권한 변경한다.|chown 소유자 및 그룹 변경한다.|chgrp 그룹 변경한다.|기본권한 제외 마스크는 umask 명령이다');
r(13,4,'VPN 터널 계층','L2F L2 프레임 터널링이다.|L2TP L2 터널이다.|PPTP PPP 계층2 터널이다.|IPsec은 IP 네트워크 계층 보안이다');
r(14,2,'SMTP 전자메일','기존 SMTP 텍스트 전달 제약 때문에 MIME 인코딩 활용한다.|SMTP는 본래 직접 상호인증 보장하지 않으며 별도 SMTP AUTH·TLS 등을 이용한다.|서버는 크기 한도 초과 메일 거부 가능하다.|SMTP 기본 TCP25 포트 사용한다');
r(15,3,'Windows 보안 구조','SRM 커널 접근 제어 및 감사한다.|LSA 로컬 보안정책·인증 관리한다.|SAM은 로컬 계정·암호 해시 저장소이며 토큰 발급 자체 담당 아니다.|AD 디렉터리 서비스이다');
r(16,2,'인증서 규격','RFC822 역사적 메일 메시지 형식이다.|ITU-T X.509 공개키 인증서·CRL 규격이다.|X.501 디렉터리 모델이다.|X.25 패킷 교환망 표준이다');
r(17,2,'국내 ISMS-P','P-ISMS는 현행 통합 인증 공식명칭 아니다.|ISMS-P는 정보보호·개인정보보호 관리체계 인증이다.|PDCA는 관리 프로세스 사이클이다.|ISMS-K 공식 통합 명칭 아니다');
r(18,4,'Windows 파일시스템','일반 FAT16 볼륨은 2GB 제한, 구현별 예외 존재한다.|FAT32 엔트리 32비트 중 유효28비트다.|NTFS는 Windows NT 도입이다.|FAT32는 NTFS ACL 같은 파일별 세밀한 접근제어 미지원이다');
r(19,3,'SSL 레코드 처리','구버전 선택적 압축이다.|MAC 메시지 인증 지원한다.|정규화는 지정된 레코드 처리 단계 아니다.|단편화 처리한다');
r(20,3,'Bluetooth 정찰 용어','Bluesnarfing 정보 무단 접근·탈취다.|Bluebugging 장치 통제 위험이다.|Blueprinting은 SDP 활용 장치 정보 탐색·분류다.|Bluejacking 원치 않는 메시지 전송이다');
}
