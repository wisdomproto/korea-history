export const security2027Source = "https://www.cq.or.kr/ac_flecm02_001.do?atchFileId=e656eb3a38944c6789c2d741595e7d89&fileSn=3";

type StudyItem = { title: string; summary: string; source?: string };

export const security2027Study: Record<string, StudyItem[]> = {
  "시스템 보안": [
    { title: "클라우드 서비스와 책임 공유", summary: "IaaS는 인프라, PaaS는 실행 플랫폼, SaaS는 완성된 애플리케이션을 서비스로 제공한다. 고객과 사업자의 보안 책임은 서비스 유형과 계약에 따라 다르며, 계정 권한·데이터 보호·구성 오류를 점검한다.", source: "https://csrc.nist.gov/pubs/sp/800/145/final" },
    { title: "컨테이너와 클라우드 취약점 관리", summary: "컨테이너는 일반적으로 호스트 커널을 공유한다. 이미지의 취약한 패키지, 과도한 권한, 노출된 비밀정보, 설정 오류를 점검한다. Trivy는 이미지 등의 취약점·설정을 분석하고 ScoutSuite는 클라우드 구성과 보안 위험을 조사한다." },
    { title: "클라우드 인스턴스 보안", summary: "인스턴스 메타데이터와 서비스 계정 정보는 권한이 적절히 제한돼야 한다. 로그·감사기록과 자산별 설정을 관리하고, 비밀정보를 코드나 이미지에 직접 넣지 않는다." },
  ],
  "네트워크 보안": [
    { title: "SASE·ZTNA·XDR", summary: "SASE는 네트워크 연결과 보안 서비스를 결합하는 접근이다. ZTNA는 네트워크 위치만으로 신뢰하지 않고 사용자·장치·요청의 조건에 따라 자원 접근을 결정한다. XDR은 여러 보안 영역의 탐지 정보를 연계해 조사와 대응을 지원한다.", source: "https://csrc.nist.gov/pubs/sp/800/207/final" },
    { title: "클라우드 가상 네트워크", summary: "VPC는 논리적으로 분리된 가상 네트워크다. 클라우드에서 인스턴스나 인터페이스의 통신을 제어하는 보안 그룹과 네트워크 경계의 필터를 구분하고, 내부 서비스 간 접근도 최소 권한 원칙으로 관리한다." },
  ],
  "애플리케이션 보안": [
    { title: "REST API 보안", summary: "API에서는 사용자 인증과 각 객체·기능에 대한 권한 검증을 별도로 수행한다. 객체 단위 인가 누락(BOLA), 기능 단위 인가 누락(BFLA), 객체 속성 단위 인가 누락(BOPLA), 무제한 자원 소비 등을 구분한다. OWASP API Security Top 10은 현행 실기 대비에도 참고할 수 있다.", source: "https://api-security.owasp.org/editions/2023/en/0x11-t10/" },
    { title: "서비스별 보안 운영", summary: "FTP·메일·웹·DNS·DB의 전송 방식, 인증 방법, 접근통제와 로그 관리 방안을 묶어 비교한다. 평문 전송을 사용하는 구 프로토콜의 특성과 암호화된 대체 방식의 차이를 학습한다." },
  ],
  "정보보안 일반": [
    { title: "양자내성암호(PQC)", summary: "양자내성암호는 양자컴퓨터 공격에 대한 내성을 목표로 설계된 알고리즘이다. NIST FIPS 203의 ML-KEM은 키 캡슐화, FIPS 204의 ML-DSA와 FIPS 205의 SLH-DSA는 전자서명 표준이다.", source: "https://csrc.nist.gov/Projects/post-quantum-cryptography/post-quantum-cryptography-standardization" },
    { title: "블록체인과 해시", summary: "블록은 이전 블록의 해시 등으로 연결된다. 수정 시 후속 연결 및 합의 결과와 일치하지 않을 수 있다. 작업증명은 일부 블록체인에서 합의를 지원하는 방식이며 모든 블록체인이 사용하는 것은 아니다." },
    { title: "딥페이크와 AI 보안", summary: "합성 영상·음성은 신원 사칭과 사회공학 위험을 높인다. 출처·무결성 확인, 추가 인증, 복수 채널 검증과 보안 교육으로 대응하며 탐지 결과는 확률적 판단으로 취급한다." },
  ],
  "정보보안 관리 및 법규": [
    { title: "정보보호 인증과 클라우드 보안 인증", summary: "ISMS·ISMS-P는 관리체계와 보호대책의 이행을 평가한다. CSAP는 클라우드 서비스의 보안 인증 제도다. 인증의 대상과 범위, 요구사항, 유효성 검토를 구별한다.", source: "https://www.kisa.or.kr/1050603" },
    { title: "정보보호 관련 법제", summary: "개인정보 보호법, 정보통신망법, 정보보호산업법, 클라우드컴퓨팅법, 전자서명법은 각 법의 목적·적용 대상·용어를 구분한다. 신고 기한·의무 대상 등의 변경 가능성이 있는 사항은 출제 시점의 법령을 확인한다.", source: "https://www.law.go.kr/" },
  ],
};
