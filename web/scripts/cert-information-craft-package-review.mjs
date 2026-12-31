import {reviewInformationEngineerDatabase} from './cert-information-engineer-database-review.mjs';
import {reviewInformationEngineerDesign} from './cert-information-engineer-design-review.mjs';
export const informationCraftPackageFigures = new Set();
export const informationCraftPackageReviewedImages = new Set();
export const informationCraftPackageInvalid = new Set();
const mixedPackage=new Set([2,11,16,20,21,24,30,39,49,54]);
const mixedOS=new Set([3,4,6,9,18,25,28,29,32,34,35,36,40,44,46,47,51,53,58]);
const section=(p,q)=>p.exam_id==='j120010429'?(mixedPackage.has(q.number)?1:mixedOS.has(q.number)?2:0):q.number>=21&&q.number<=30?1:q.number>=31&&q.number<=50?2:0;
const bank=[];
function add(group,raw) {
  for(const line of raw.trim().split('\n')){
    const [topic,pattern,body,answer,other]=line.split('~');
    bank.push({group,topic,pattern:new RegExp(pattern,'iu'),text:body.replace('___',answer),drill:body.split('. ').findLast(part=>part.includes('___')).replace('___',answer),answer,other});
  }
}
add(1,String.raw`
스프레드시트 기본 기능~스프레드.?시트|Spread.?sheet|워크시트|셀 주소|셀\s|셀\(|Excel|엑셀~스프레드시트는 행·열로 이루어진 표에서 데이터를 입력하고 수식을 계산하며 정렬·필터·차트를 제공한다. 범위를 지정하고 수식을 복사한다. 행과 열의 교차 입력 단위는 ___이다.~셀~슬라이드
스프레드시트 매크로~매크로|Macro~반복적인 작업을 기록하고 실행하여 여러 명령을 자동화하는 기능은 ___이다.~매크로~필터
스프레드시트 참조~절대 참조|상대 참조|혼합 참조|\$[A-Z]\$?\d|주소 참조|참조 번지|참조 주소~A1은 상대참조이고 $A$1은 행·열을 모두 고정한다. $A1은 열, A$1은 행을 고정한다. 수식 복사에도 행과 열 모두 고정되는 참조는 ___이다.~절대참조~상대참조
스프레드시트 함수~SUM|AVERAGE|COUNT|MAX|MIN|함수 기능|수식|함수\(|IF\(|ROUND~SUM은 합계, AVERAGE는 평균, MAX·MIN은 최대·최소, COUNT는 숫자 개수, COUNTA는 비어 있지 않은 값 개수, IF는 조건별 결과를 계산한다. 숫자의 개수를 구하는 함수는 ___이다.~COUNT~SUM
스프레드시트 정렬과 필터~정렬|Sort|필터|Filter|추출|검색~정렬은 지정 기준에 맞춰 데이터를 재배열하며 필터는 조건에 맞는 행만 표시하고 원래 데이터를 지우지 않는다. 조건에 맞는 행만 표시하는 기능은 ___이다.~필터~정렬
차트와 데이터 시각화~챠트|차트|그래프|Chart|막대 그래프|원형 그래프~막대 차트는 항목별 값 비교, 꺾은선은 시간에 따른 추세, 원형은 전체에 대한 구성비를 나타내는 데 활용한다. 전체 대비 구성비 비교에 쓰이는 대표 차트는 ___이다.~원형 차트~꺾은선 차트
프레젠테이션 구성~프리젠테이션|프레젠테이션|Presentation|슬라이드|슬라이드 마스터|시나리오|개요|애니메이션~프레젠테이션은 슬라이드 단위로 텍스트·그림·차트 정보를 전달한다. 시나리오는 전체 발표 흐름 기획, 마스터는 공통 서식, 화면 전환은 슬라이드 사이 효과, 애니메이션은 개체 효과이다. 발표의 흐름을 계획하는 것은 ___이다.~시나리오~슬라이드 마스터
워드프로세서 기능~워드.?프로세서|문서 작성|편집|인쇄 기능|문서 편집|한글 워드|문서 내|들여쓰기~워드프로세서는 문서 작성·편집·저장·인쇄와 맞춤법 검사, 문단 서식 등을 지원한다. 문단 첫 줄 위치를 안쪽으로 조정하는 기능은 ___이다.~들여쓰기~줄 간격
응용 패키지 분류~패키지|Package|응용 소프트웨어|사무 자동화|통합 소프트웨어~스프레드시트는 계산·분석, 워드프로세서는 문서 작성, 프레젠테이션은 발표, DBMS는 데이터 관리에 사용한다. 수식과 셀을 기반으로 표를 계산하는 응용 프로그램은 ___이다.~스프레드시트~워드프로세서
`);
add(2,String.raw`
Windows 98 휴지통~휴지통|Recycle Bin~Windows 98의 휴지통은 일반적인 로컬 파일 삭제를 임시로 보관하고 복원 및 비우기를 지원한다. Shift+Delete나 일부 이동식·네트워크 삭제는 휴지통을 거치지 않는다. 삭제 파일을 되살리는 기능은 ___이다.~복원~비우기
Windows 98 제어판~제어판|디스플레이|프로그램 추가/제거|내게 필요한 옵션|멀티미디어|전원 관리|국가별 설정|시동.?디스크|부팅.?디스크~구 Windows 98의 제어판은 장치·화면·프로그램·지역 설정을 관리한다. 프로그램 추가/제거에는 시동 디스크 만들기가 포함되고 멀티미디어에서 볼륨 조절 아이콘 등을 설정한다. 시동 디스크 만들기 항목을 포함한 구 제어판 기능은 ___이다.~프로그램 추가/제거~디스플레이
Windows 98 탐색기~탐색기|Explorer|폴더|바로가기|바로 가기|찾기 대화|찾아보기|파일 찾기~구 Windows 98 탐색기는 파일 복사·이동·삭제·검색을 제공한다. 바로가기는 대상 위치를 가리킨다. 같은 드라이브에서는 기본 드래그 이동, 서로 다른 드라이브에서는 복사하며 Ctrl은 복사, Shift는 이동을 지정한다. 연결 대상을 가리키는 파일은 ___이다.~바로가기~원본 파일
Windows 98 작업 표시줄~작업\s*표시줄|시작 메뉴|시작 버튼|작업 전환|시스템 종료|사용자 전환|시스템 다시 시작|MS.DOS 모드|바탕 화면~구 Windows 98 종료 대화 상자는 시스템 종료·다시 시작·MS-DOS 모드로 다시 시작 등을 지원한다. 사용자 전환은 후대 Windows 기능이다. 열린 프로그램 창 전환에 활용하는 영역은 ___이다.~작업 표시줄~제어판
Windows 바로가기 키~단축키|바로 가기 키|바로가기 키|Alt\s*\+|Ctrl\s*\+|Shift\s*\+|\bF[1-9]\b|Print Screen~Ctrl+C는 복사, Ctrl+X는 잘라내기, Ctrl+V는 붙여넣기, Alt+Tab은 작업 전환, Alt+F4는 현재 창 닫기, F2는 이름 바꾸기, F1은 도움말이다. 열린 작업을 바꾸는 단축키는 ___이다.~Alt+Tab~Alt+F4
Windows 클립보드와 OLE~클립보드|Clipboard|OLE|Drag|드래그|연결 삽입|개체 삽입|잘라내기|붙여넣기~클립보드는 복사·잘라내기 데이터의 임시 보관 장소이다. OLE의 포함은 개체 데이터를 문서 안에 저장, 연결은 원본과의 연계를 유지한다. 붙여넣기 전에 자료를 임시 저장하는 영역은 ___이다.~클립보드~휴지통
Windows 98 환경~윈도\s*98|Windows\s*98|윈도우|Windows 운영|윈도95|윈도\s*95|윈도 NT~구 Windows 98은 GUI, Plug and Play, FAT32 및 긴 파일 이름 등을 지원하는 개인용 운영체제이다. 메뉴·명령 문제는 시험 당시 환경에 따른다. 새 하드웨어를 자동 인식하도록 돕는 기능은 ___이다.~Plug and Play~OLE
DOS 부팅과 시스템 파일~IO\.SYS|MSDOS\.SYS|COMMAND\.COM|CONFIG\.SYS|AUTOEXEC\.BAT|부팅 순서|시스템 파일|부트 파일|BREAK\s*ON~전통 MS-DOS의 부팅은 IO.SYS, MSDOS.SYS, CONFIG.SYS, COMMAND.COM, AUTOEXEC.BAT 등의 순서로 이루어진다. CONFIG.SYS는 장치 및 시스템 환경, AUTOEXEC.BAT는 자동 실행 명령, COMMAND.COM은 명령 해석기이다. 구 DOS에서 BREAK=ON을 설정하는 대표 파일은 ___이다.~CONFIG.SYS~AUTOEXEC.BAT
DOS 디스크 관리~fdisk|format|chkdsk|scandisk|diskcopy|diskcomp|디스크 분할|논리 드라이브|물리 드라이브~구 DOS에서 FDISK는 파티션 구성, FORMAT은 파일시스템 초기화, CHKDSK는 파일시스템 상태 확인, DISKCOPY는 플로피 디스크 복제이다. FORMAT /S는 시스템 파일을 복사하여 부팅 가능하게 하는 구 옵션이다. 파티션을 만드는 명령은 ___이다.~FDISK~FORMAT
DOS 파일 명령~도스.*명령|DOS.*명령|\bDIR\b|\bCOPY\b|\bXCOPY\b|\bDEL\b|\bREN\b|\bTYPE\b|\bATTRIB\b|\bMD\b|\bRD\b|\bCD\b|\bCLS\b|\bTREE\b|\bPATH\b|\bPROMPT\b|\bDATE\b|\bTIME\b|\bVER\b|\bVOL\b|\bSYS\b|\bMEM\b~DIR은 파일 목록, COPY는 복사, DEL은 삭제, REN은 이름 변경, TYPE은 텍스트 표시, MD는 디렉터리 생성, RD는 삭제, CD는 이동, CLS는 화면 지우기, TREE는 디렉터리 구조, ATTRIB은 속성 조작, PATH는 실행파일 검색 경로이다. 파일 이름 변경 명령은 ___이다.~REN~COPY
DOS 파일 이름과 와일드카드~와일드|Wildcard|파일명|파일 이름|확장자|\*\.\*|8\.3|\?\.\*~구 DOS의 일반 파일 이름 형식은 기본 이름 최대 8자와 확장자 최대 3자이다. 별표는 임의 문자열, 물음표는 한 문자 위치를 나타낸다. 여러 문자를 대체하는 와일드카드는 ___이다.~*~?
UNIX 명령 상세~\bcmp\b|\bdiff\b|\bcomm\b|\bpaste\b|\bsort\b|\bcut\b|\bfind\b|\btouch\b|\bhead\b|\btail\b|\bman\b|\bping\b|\bpasswd\b|\becho\b|\bexec\b|\bexit\b~cmp는 처음 다른 바이트와 행을 비교하고 diff는 행 차이, comm은 정렬된 두 파일 공통·고유 행, paste는 행 결합, find는 파일 탐색, touch는 시간 수정 또는 빈 파일 생성, head·tail은 앞·뒤 일부 행, passwd는 암호 변경이다. 처음 다른 바이트의 위치와 줄 번호를 출력하는 명령은 ___이다.~cmp~diff
스풀링과 버퍼링~스풀|Spool|Buffering|버퍼링|입출력.*속도~스풀링은 디스크 등에 작업을 대기시켜 프린터 같은 느린 장치를 활용한다. 버퍼링은 속도차를 흡수하기 위해 임시 메모리를 활용한다. 디스크의 인쇄 작업 대기열을 사용하는 기법은 ___이다.~스풀링~버퍼링
운영체제 제어 프로그램~감시 프로그램|작업.?관리|자료.?관리|Job Management|Supervisor|Control Program|Service Program|언어 번역|처리.?프로그램|Problem Program~구 운영체제 교재에서 제어 프로그램은 감시·작업관리·자료관리, 처리 프로그램은 언어번역·서비스·문제처리 등으로 분류한다. 실행 순서와 작업 자원 배분을 제어하는 기능은 ___이다.~작업관리 프로그램~언어 번역 프로그램
운영체제 파일 속성~읽기 전용|숨김|시스템 속성|보관 속성|Archive|Hidden|Read.Only|파일 속성~구 DOS/Windows 파일 속성에서 R은 읽기 전용, H는 숨김, S는 시스템, A는 보관(백업 필요 표시)이다. ATTRIB으로 속성을 변경한다. 쓰기를 제한하는 속성은 ___이다.~읽기 전용(R)~숨김(H)
DOS 메모리 구조~확장 메모리|확대 메모리|상위 메모리|기본 메모리|640\s*K|Conventional Memory|Expanded Memory|Extended Memory|EMS|XMS~DOS 기본 메모리는 통상 640KB까지, 상위 메모리 영역은 640KB에서 1MB, 확장 메모리(XMS)는 1MB 위, 확대 메모리(EMS)는 뱅크 전환을 활용한 규격이다. 1MB 위의 선형 추가 메모리는 ___이다.~확장 메모리(XMS)~확대 메모리(EMS)
파일 시스템~FAT16|FAT32|NTFS|파일 할당|클러스터|디렉토리|디렉터리|Directory~디렉터리는 파일 이름을 관리하는 계층 구조이다. FAT는 클러스터 연결을 기록하며 FAT32는 주소 공간을 확장한다. NTFS는 권한·저널링 등의 기능을 지원한다. 파일이 속한 논리적 보관 위치는 ___이다.~디렉터리~프로세스
Windows 네트워크 설정~네트워크 환경|TCP/IP|IP 주소|네트워크.*설정|통신.*설정|모뎀|전화 접속~TCP/IP 설정은 장치의 IP 주소, 서브넷마스크, 게이트웨이, DNS 등을 정의한다. 구 Windows 98에서는 네트워크 제어판과 전화 접속 네트워킹을 활용했다. 이름을 IP 주소로 조회하는 것은 ___이다.~DNS~IPX
`);
const osTopics = /^(운영체제|UNIX|프로세스|CPU 스케줄링|교착상태|기억장치 관리|가상 기억장치|페이지 교체|지역성|디스크 스케줄링|파일 편성|로더|분산 처리|매크로와 시스템|인터럽트 종류|파일 기술자|DOS 내부)/;
const direct=new Map();
function explain(ids,topic,body){for(const id of ids.split(' '))direct.set(id,{topic,body});}
export function reviewInformationCraftPackage(papers) {
  const selected=papers.map(p=>({...p,questions:p.questions.filter(q=>section(p,q))}));
  const dbPapers=selected.map(p=>({...p,exam_id:'j4-craft-package-'+p.exam_id,questions:p.questions.filter(q=>section(p,q)===1).map((q,i)=>({...q,number:i+1,_original:q.number}))}));
  const osPapers=selected.map(p=>({...p,exam_id:'j4-craft-os-'+p.exam_id,questions:p.questions.filter(q=>section(p,q)===2).map((q,i)=>({...q,number:i+41,_original:q.number}))}));
  const db=reviewInformationEngineerDatabase(dbPapers),os=reviewInformationEngineerDesign(osPapers);
  const rows={},unresolved=[],audits=[];
  for(const p of selected){
    const out=rows[p.exam_id]=[];
    for(const q of p.questions){
      const id=p.exam_id+':'+q.number,group=section(p,q);
      const transformed=(group===1?dbPapers:osPapers).find(t=>t.exam_id.endsWith(p.exam_id));
      const newNumber=transformed.questions.find(t=>t._original===q.number).number;
      const fields=[[0,q.text??''],...q.choices.map(c=>[c.number+1,c.text??''])];
      const inherited=(group===1?db:os).rows[transformed.exam_id].filter(r=>r[0]===newNumber&&(group===1||osTopics.test(r[2])));
      const found=inherited.map(r=>[q.number,...r.slice(1)]);
      for(const item of bank.filter(b=>b.group===group)){
        const bits=fields.filter(([,t])=>t&&item.pattern.test(t.normalize('NFKC'))).map(([bit])=>bit);
        if(!bits.length)continue;
        found.push([q.number,bits,item.topic,item.text,'','','summary']);
        if(item.drill.split(item.answer).length===2)found.push([q.number,bits,item.topic,item.drill,item.answer,item.other,undefined]);
      }
      const manual=direct.get(id);
      if(manual){
        found.unshift([q.number,[0,...(q.images?.length?[1]:[]),...q.choices.filter(c=>c.images?.length).map(c=>c.number+1)],manual.topic,manual.body,'','','summary']);
        if(q.images?.length || q.choices.some(c=>c.images?.length))informationCraftPackageReviewedImages.add(id);
        if(q.images?.length && ['j120020127:25','j120010429:39','j120010121:43'].includes(id))informationCraftPackageFigures.add(id);
      }
      if(/문제\s*(?:복원\s*)?오류|오류 신고|복수\s*정답|모두\s*정답|정답이 두 개|정답 없음|그림파일이 없습니다/.test(q.text??''))informationCraftPackageInvalid.add(id);
      if(informationCraftPackageInvalid.has(id))for(const row of found){row[4]='';row[5]='';row[6]='summary';}
      if(!found.length)unresolved.push(id);
      out.push(...found);
      const covered=[...new Set(found.flatMap(r=>r[1]))];
      audits.push({id,number:q.number,covered,missing:fields.filter(([,t])=>t.trim()).map(([bit])=>bit).filter(bit=>!covered.includes(bit)),images:(q.images?.length??0)+q.choices.reduce((n,c)=>n+(c.images?.length??0),0)});
    }
  }
  return {rows,unresolved,audits};
}
add(1,String.raw`
DB 폼·쿼리·보고서~\bForm\b|\bQuery\b|\bReport\b|폼\(|폼의|보고서|대화형|입[·/]출력 틀~폼은 데이터를 화면에서 입력하고 수정하는 사용자 인터페이스, 쿼리는 조건 검색과 처리, 보고서는 인쇄를 위한 자료 서식, 테이블은 원본 데이터 저장 구조이다. 데이터 입력 화면을 구성하는 기능은 ___이다.~폼~보고서
DB 설계 순서~데이터베이스 디자인|데이터베이스 설계|업무분석|업무 분석|개발 순서~요구사항 분석→개념적 설계→논리적 설계→물리적 설계→구현 순서로 진행한다. 구 PC용 DB에서는 목적 정의→테이블 정의→필드 정의→관계 정의의 단계도 사용한다. 실제 업무 파악 단계는 ___이다.~요구사항 분석~물리적 설계
DB 데이터 단위~필드|레코드|데이터의 크기|범위가 넓은 것|데이터베이스 용어|Field|Record|필드명|필드의 크기~필드는 하나의 속성 또는 데이터 항목, 레코드는 관련 필드의 집합, 테이블 또는 파일은 여러 레코드의 집합이다. 필드 집합으로 한 행을 이루는 것은 ___이다.~레코드~필드
DB 자료형~필드의 type|필드의 타입|문자 타입|숫자 타입|논리 타입|데이터의 형식~금액·수량은 계산 가능한 숫자형, 이름과 코드는 문자형, 참·거짓 플래그는 논리형 또는 이에 상응하는 DB 자료형을 지정한다. 판매액 합계 계산에 적합한 자료형은 ___이다.~숫자형~문자형
프레젠테이션 선택~파워포인트|PowerPoint|도형|Caps Lock~슬라이드에서 여러 도형을 선택할 때 Shift나 Ctrl 클릭을 지원하는 버전이 있다. 구 시험은 PowerPoint의 Shift 선택을 묻는 경우가 있으므로 실제 프로그램 버전에 따른다. 슬라이드 도형의 공통 모양을 관리하는 것은 ___이다.~슬라이드 마스터~매크로
`);
add(2,String.raw`
멀티미디어 파일~동영상|비디오 파일|avi|asf|mpeg|pcx|bmp|gif~AVI와 ASF는 멀티미디어 컨테이너, MPEG은 영상·음성 부호화 표준군, PCX·BMP·GIF는 전통적으로 그림 파일 형식이다. 영상 컨테이너의 대표 확장자는 ___이다.~AVI~PCX
`);
explain('j120111009:24 j120070401:26','SQL 정렬',"SELECT 제품명, 단가 FROM 제품 ORDER BY 단가 DESC;는 단가가 높은 순서로 두 열을 조회한다. ASC는 오름차순이다.");
explain('j120111009:26 j120070401:22','SQL 삭제',"DELETE FROM Purchase WHERE ITEM = '사과';는 조건에 맞는 행만 삭제한다. WHERE가 없으면 모든 행이 삭제되고 DROP은 객체를 제거한다.");
explain('j120111009:28 j120090329:22','DB 설계 단계','개념적 설계→논리적 설계→물리적 설계 순서이다. 저장 레이아웃은 물리 단계에서 결정한다.');
explain('j120111009:31 j120081005:41 j120070916:43 j120050130:36 j120030720:50 j120010429:35','UNIX 구성','구 시험의 UNIX 운영체제 세 핵심 구성은 커널, 셸, 파일시스템이다. 컴파일러는 언어 번역 프로그램이다.');
explain('j120111009:33','UNIX 명령 인수','wc 및 pwd는 파일명 없이 동작한다. kill은 시그널 대상 PID 등을 지정한다. passwd는 사용자명을 생략해도 현재 사용자의 암호를 변경할 수 있으므로 원문 선택지의 필수 인수 분류에 유의한다.');
explain('j120111009:49','UNIX 프로세스','ps는 프로세스 정보를 표시한다. -a 옵션 범위는 UNIX 구현마다 다르며 ps -ef 또는 ps aux 등으로 전체 프로세스를 확인한다.');
explain('j120110731:21 j120100131:22','SQL 중복 제거','SELECT DISTINCT 학과명 FROM 학생 WHERE 총점 > 80;은 80 초과 학생에 해당하는 중복 없는 학과명 목록이다.');
explain('j120110731:32','교착상태 대응','교착상태 대응은 예방, 회피, 탐지 및 회복으로 구분한다. prevention은 예방, avoidance는 자원 할당 전 안전한 상태 판단, detection and recovery는 탐지 후 해소이다.');
explain('j120110731:38','세마포어','공유 자원 접근을 조정하는 카운터 및 원자적 대기·신호 연산을 세마포어라 한다. 뮤텍스는 주로 한 실행 흐름의 상호 배제를 담당한다.');
explain('j120110731:47','프로세스 상태','실행 중 I/O 요청 등으로 CPU를 반납하고 대기 상태가 되는 전이는 블록(block)이다. 대기 사건이 완료되면 준비 상태로 이동한다.');
explain('j120110417:21','DB 제어 기능','DBMS의 무결성·보안·권한 검사·병행 제어 기능을 담당하는 것은 제어 기능이다.');
explain('j120110417:27 j120090712:26 j120080713:29','SQL DROP CASCADE','DROP TABLE 테이블명 CASCADE는 대상 테이블과 종속 객체를 정리하는 동작이다. 참조하는 테이블 자체의 삭제 여부는 DBMS에 따라 다르며, PostgreSQL에서는 보통 외래키 제약만 삭제한다.');
explain('j120110417:35 j120080713:43 j120060122:32 j120030720:49 j120021006:48','CPU 스케줄러','실행 준비가 된 프로세스 중 하나를 선택하고 CPU를 할당하는 것은 단기 CPU 스케줄러이다.');
explain('j120110417:43','페이지 교체','주기억장치에 가장 먼저 들어온 페이지를 교체하는 것은 FIFO 알고리즘이다. LRU는 가장 오랫동안 참조되지 않은 페이지이다.');
explain('j120110417:47','UNIX inode','UNIX 파일·디렉터리의 소유자, 권한, 크기, 데이터 위치 등 메타데이터는 inode에 있다. 파일명은 디렉터리 엔트리에 있다.');
explain('j120110417:49','UNIX 디렉터리 명령','mv는 이동·이름 변경, cd는 현재 디렉터리 변경, mkdir은 새 디렉터리 생성이다. mount는 파일시스템 연결, dump는 백업, chmod는 권한 변경이다.');
explain('j120110213:30 j120090927:30','SQL 전체 조회','SELECT * FROM 사원;은 사원 테이블의 모든 열과 행을 조회한다. 별표는 모든 열을 의미한다.');
explain('j120110213:36','부팅','시스템 시작 시 운영체제 및 필요한 구성 요소를 저장장치에서 메모리로 로딩하는 절차는 부팅이다.');
explain('j120110213:38 j120100328:47 j120100131:37 j120080713:45 j120080330:34 j120070401:47 j120070128:40 j120060716:35 j120060122:42 j120041010:49 j120040718:48 j120040404:44 j120031005:46 j120030126:44','운영체제 역할','사용자와 컴퓨터 하드웨어의 중간에서 자원 관리와 프로그램 실행 환경을 제공하는 시스템 소프트웨어는 운영체제이다.');
explain('j120101003:33 j120090927:32 j120080330:41','UNIX 편집기','vi, ed, emacs는 텍스트 편집기이다. 셸은 명령을 해석하고 편집기는 텍스트를 작성·수정한다.');
explain('j120101003:35 j120090329:50 j120080203:38 j120070715:50 j120050717:50 j120050130:43 j120040201:45 j120020721:50 j120020407:44','교착 상태','서로 점유한 자원 해제를 기다리는 프로세스들이 더 이상 진행할 수 없는 상태는 교착이다. 상호배제, 점유 대기, 비선점, 환형 대기의 네 조건을 구별한다.');
explain('j120101003:48 j120010121:49','실시간 처리','ATM 거래나 예약 처리처럼 입력 이벤트에 빠르게 대응하는 처리 방식은 실시간 처리이다. 엄격한 실시간 시스템에서는 정해진 시간 제한이 핵심이다.');
explain('j120100711:46 j120070715:36 j120060122:34 j120041010:39 j120031005:35','Windows 바로가기','확장자가 LNK인 구 Windows 바로가기 파일은 원본 실행 경로를 가리키며 화살표로 표시된다. 바로가기를 삭제해도 원본 프로그램은 그대로 남는다.');
explain('j120100328:28','SQL 집계와 원문 오류',"사과 주문 수량 총합은 SELECT SUM(수량) FROM PURCHASE WHERE ITEM = '사과';처럼 집계 열을 명시한다. 원문 SUM(*)은 일반 표준 SQL 문법에서 유효하지 않으므로 그대로 암기하지 않는다.");
informationCraftPackageInvalid.add('j120100328:28');
explain('j120100328:36','DOS XCOPY','XCOPY는 디렉터리와 하위 파일을 복사하는 외부 명령이다. /S는 비어 있지 않은 하위 디렉터리, /E는 빈 하위 디렉터리까지 복사한다.');
explain('j120100328:37 j120090927:31','CPU 구성','CPU는 중앙처리장치로 산술논리장치와 제어장치를 포함한다. 제어장치는 명령 해석과 구성 요소 제어 신호를 담당한다.');
explain('j120100328:46','DOS 부팅 파일','IO.SYS→MSDOS.SYS→CONFIG.SYS→COMMAND.COM→AUTOEXEC.BAT 순서로 읽는 전통 DOS 부팅 흐름을 묻는다.');
explain('j120100131:21','SQL 다중 정렬','ORDER BY 과산점 DESC, 사원번호 ASC는 과산점 내림차순 정렬 후 동점일 때 사원번호 오름차순으로 정렬한다.');
explain('j120100131:28','DB 전체 설계','요구조건 분석→개념적 설계→논리적 설계→물리적 설계→구현 순서이다.');
explain('j120100131:34 j120070128:34 j120040718:49 j120021006:49','디스크 포맷','디스크를 사용할 수 있게 섹터 또는 파일시스템 구조를 준비하는 것은 포맷이다. 현대 HDD의 물리적 섹터 구성은 제조 과정에서 이루어진다.');
explain('j120100131:38 j120030126:35','프로그램 실행 준비','컴파일러는 목적 코드를 생성하고 링커는 모듈과 라이브러리를 결합하며 로더가 실행 파일을 메모리에 적재한다. 컴파일→링크→로드→실행이다.');
explain('j120100131:46','시분할 처리','여러 작업에 짧은 시간 할당량(time slice)을 배분하여 대화형 응답을 제공하는 방식은 시분할이다.');
explain('j120090927:39','배치 처리','입력을 모아서 순차 일괄 처리하고 결과를 출력하는 방식은 배치 처리이다.');
explain('j120090927:50','작업 관리','작업의 실행 순서, 스케줄 및 자원 할당을 담당하는 구 운영체제 제어 프로그램은 작업관리 프로그램이다.');
explain('j120090712:23 j120051002:25 j120040404:26 j120031005:30 j120020721:29','SQL 전체 조회','SELECT * FROM 학생;은 학생 테이블의 모든 행과 열을 조회한다.');
explain('j120090712:31','처리량','단위 시간에 시스템이 처리할 수 있는 작업량은 throughput(처리량)이다.');
explain('j120090712:46 j120080203:47 j120060402:37 j120041010:50','인터럽트','하드웨어 신호 등의 사건 발생 시 CPU 실행 흐름을 중단하고 처리 루틴을 실행한 후 복귀하는 메커니즘은 인터럽트이다.');
explain('j120090118:50 j120070715:43 j120051002:42 j120020407:49','DOS CONFIG.SYS','구 MS-DOS에서 CONFIG.SYS는 시스템 구성과 하드웨어 장치 드라이버, 버퍼 등을 설정하는 파일이다.');
explain('j120081005:23 j120070715:29','뷰','하나 이상의 실제 테이블에서 유도되며 조회 정의를 저장하는 가상 테이블은 뷰이다. 일반 뷰는 질의의 결과를 물리적으로 저장하지 않는다.');
explain('j120081005:29 j120070715:24 j120060402:28 j120040404:28','SQL DROP TABLE','DROP TABLE 테이블명;은 해당 테이블 구조를 제거한다. 삭제 동작은 종속 객체 및 DBMS 설정에 의해 제한될 수 있다.');
explain('j120080713:21 j120060716:23 j120050130:23 j120021006:28','SQL DISTINCT','SELECT DISTINCT 학과명 FROM 학생;은 중복 제거된 학과명 결과를 반환한다. 정렬은 ORDER BY로 지정한다.');
explain('j120070401:28','SQL UPDATE',"UPDATE 직원 SET 주소 = '종로' WHERE 성명 = '홍길동';은 홍길동의 주소를 바꾼다. SET은 변경 열과 값을 지정한다.");
explain('j120070401:37','Windows 작업 표시줄','구 Windows 98 작업 표시줄에는 실행 중 프로그램 버튼이 표시되며 클릭으로 전환하거나 창 제어 메뉴를 사용할 수 있다.');
explain('j120070128:25 j120041010:26','SQL 범위 조건','주문수량>=150 AND 주문수량<=300이면 150~300을 포함해 검색한다. 두 조건을 모두 충족해야 한다.');
explain('j120070128:30','SQL 조건 조회','SELECT 상품명, 단가, 수량 FROM 상품 WHERE 단가 >= 5000;은 단가 5000 이상인 행에서 지정한 세 열을 반환한다.');
explain('j120060716:28','SQL 열 조회','SELECT 성명 FROM 학급;은 학급 테이블의 모든 행에서 성명 열만 조회한다.');
explain('j120060122:21','SELECT 문법','SELECT에는 열 또는 표현식, FROM에는 원본 테이블, WHERE에는 개별 행 조건, GROUP BY에는 그룹화 기준을 지정한다.');
explain('j120060122:23','DB 속성','개체의 성질·상태를 표현하는 최소 논리적 구성 요소는 속성이다. 레코드는 여러 속성값으로 구성된다.');
explain('j120051002:29','SQL 조회',"SELECT [열] FROM STUDENT WHERE DEPT = '컴퓨터';에서 SELECT는 조회 열, WHERE는 조건이다.");
explain('j120050403:22','관계 데이터 모델','관계형 모델은 데이터를 릴레이션(테이블)으로 표현한다. 개체-관계 모델은 개체와 관계를 중심으로 개념 설계를 표현한다.');
explain('j120050403:31 j120031005:50 j120010722:44','Plug and Play','구 Windows 98이 장치를 자동 감지·구성하는 기능은 Plug and Play이다.');
explain('j120050130:22 j120040718:22 j120040201:23 j120030126:23 j120020721:23 j120020407:24 j120010722:22 j120010121:21','PC DB 디자인 순서','구 교재의 소규모 DB 디자인은 목적 정의→테이블 정의→필드 정의→테이블 간 관계 정의 순이다.');
explain('j120041010:22','관계형 데이터베이스','중복 저장을 줄이고 필요한 시점에 여러 테이블을 관계 기반으로 결합하여 업무를 처리할 수 있는 모델은 관계형 데이터베이스이다.');
explain('j120040718:27 j120021006:29','SQL 검색','SELECT 상품명, 단가, 수량 FROM 상품 WHERE 단가 >= 50000;은 조건에 맞는 행에서 세 열을 조회한다.');
explain('j120040201:30','SQL 삭제',"DELETE FROM REQUISITE WHERE ITEM = '사과';는 사과에 해당하는 행을 제거한다.");
explain('j120020721:27','SQL 행 개수','SELECT COUNT(*) FROM 영업부;는 영업부 테이블에 저장된 행의 수를 센다.');
explain('j120020721:32','DOS 파이프','DIR | SORT는 DIR 명령의 출력 데이터를 SORT 명령의 입력으로 연결한다. 파이프는 앞 명령 출력과 다음 입력을 연결한다.');
explain('j120020127:25','스프레드시트 셀','세 개의 검게 표시된 셀은 A2, C2, B3이다. 열 문자와 행 번호 순으로 표시한다.');
explain('j120020127:47','UNIX 파일 권한','-rwxr-x-wx는 일반 파일이며 소유자는 읽기·쓰기·실행, 그룹은 읽기·실행, 기타 사용자는 쓰기·실행 권한이다. 753에 해당한다.');
explain('j120010429:6','DOS REN','REN [파일명1] [파일명2]는 파일 이름을 변경한다. 파일 내용은 유지된다.');
explain('j120010429:25','UNIX 명령','lp는 인쇄, cat은 파일 내용 출력, chown은 소유권 변경, pwd는 현재 작업 디렉터리 경로 표시이다.');
explain('j120010429:39','DB 레코드','학생마다 학년, 반, 번호, 이름, 나이라는 필드값을 가진 한 행이 레코드이다.');
explain('j120010429:47','DOS DIR 옵션','DIR /OE /S /P는 확장자 정렬, 하위 디렉터리 포함, 한 화면씩 멈춤을 지정한다.');
explain('j120010121:43','시스템 소프트웨어 계층','사용자→응용 프로그램→시스템 프로그램→운영체제→하드웨어로 표현한 계층 구조에서 운영체제는 하드웨어 자원과 상위 소프트웨어 사이를 조정한다.');
explain('j120010121:45','운영체제 처리 방식','일괄 처리, 다중 처리, 분산 처리는 운영체제 처리 방식이다. 일괄은 모아서 실행, 다중 처리는 여러 CPU, 분산은 네트워크로 연결된 여러 시스템이 작업을 분담한다.');
informationCraftPackageInvalid.add('j120111009:33');
add(1,String.raw`
DBMS 정의·조작·제어~정의\s*기능|조작\s*기능|제어\s*기능|데이터베이스\s*기능|DBMS|^DBM$~구조 명세는 DDL, 행 검색·갱신은 DML, 권한 관리는 DCL에 해당한다. DBMS가 스키마를 명세하는 기능은 ___이다.~정의 기능~조작 기능
DB 구성과 역할~데이터베이스\s*시스템|데이터베이스\s*구성|데이터베이스의\s*구성|^데이터베이스$|^Database$|단말기 사용자|응용\s*프로그래머|일반\s*사용자~데이터베이스 시스템은 데이터베이스, DBMS, 사용자와 응용프로그램으로 구성된다. 저장 자료의 구조를 관리하는 소프트웨어는 ___이다.~DBMS~DBA
데이터베이스 장점~데이터베이스.*장점|데이터\s*공유|데이터의\s*공용|데이터.*중복.*최대화|데이터.*보안성|데이터.*일관성|데이터.*관리~통합 자료를 공동 사용하고 데이터 중복을 억제하며 무결성을 관리하는 DB의 대표 목적은 ___이다.~데이터 공동 사용~데이터 중복 증가
DB 관리자~데이터베이스.*책임|데이터베이스.*운영|데이터베이스.*관리자|프로그램 사서|DBA~데이터 구조·보안·접근 권한·백업·회복·성능을 총괄하는 사람은 ___이다.~DBA~일반 사용자
DB 개체·관계·속성~^개체$|^속성$|^테이블$|^ENTITY$|^개체\(|^객체\(|^인스턴스\(|개체 집합|속성.*모든 값|속성.*값의 범위|데이터베이스.*관련된 용어~개체는 현실 대상, 속성은 개체의 특성을 나타내는 항목, 관계는 개체 사이의 연관이다. 속성에 허용된 값의 집합을 ___이라고 한다.~도메인~개체 집합
DB 스키마~데이터베이스.*구조.*3단계|데이터베이스.*구조.*제약|데이터베이스.*상호 관계|데이터베이스.*구성하는 개체~외부 스키마는 개별 사용자 관점, 개념 스키마는 전체 논리 구조, 내부 스키마는 물리 저장을 정의한다. 사용자마다 다른 관점을 기술하는 것은 ___이다.~외부 스키마~내부 스키마
SQL 객체 명령~^DROP$|^CREATE$|^ALTER$|^DELETE$|ADD TABLE|MODIFY TABLE|MAKE TABLE|CRATE TABLE|MORE TABLE|테이블.*구조.*변경|테이블.*삭제|테이블.*제거|테이블 구조를 정의~SQL에서 테이블 생성은 CREATE TABLE, 구조 변경은 ALTER TABLE, 객체 제거는 DROP TABLE이다. 기존 열의 데이터만 바꾸려면 UPDATE를 사용한다. 테이블 구조 변경 명령은 ___이다.~ALTER TABLE~UPDATE
SQL 행 조작~^SET$|^INTO$|^FROM$|^VALUES$|테이블.*한 행|항목.*삭제.*SQL|항목을 삭제하라|항목을 갱신하라~새 행은 INSERT INTO ... VALUES, 수정은 UPDATE ... SET ... WHERE, 삭제는 DELETE FROM ... WHERE를 사용한다. 기존 행의 값을 변경하는 명령은 ___이다.~UPDATE~INSERT
SQL 검색 조건~SQL.*조건문|CONDITION 절|INTO 절|FROM 절|^WHERE$|^\*$|^all$|고객 테이블.*모든 자료|SQL.*형식|SQL.*구문~SELECT 열 FROM 테이블 WHERE 조건으로 검색한다. 별표는 모든 열이며 GROUP BY는 그룹화, ORDER BY는 정렬에 사용한다. 개별 행의 검색 조건은 ___ 절에 넣는다.~WHERE~FROM
SQL 기초~^SQL$|SQL.*약자|질의어|SQL.*작업단위|SQL.*처리문|SQL.*저장.*변경|SQL.*변경된 내용을~관계형 DB의 SQL은 Structured Query Language이다. 변경 확정과 취소는 트랜잭션 제어 명령으로 수행한다. 변경을 확정하는 SQL 명령은 ___이다.~COMMIT~ROLLBACK
뷰와 가상 테이블~^뷰$|기본 테이블.*가상.*테이블|물리적으로 존재~일반 뷰는 SELECT 질의로 정의되는 가상 테이블로 사용자에게 필요한 열·행을 제한할 수 있다. 데이터 접근 구조를 제공하는 인덱스와 구별되는 가상 테이블은 ___이다.~뷰~인덱스
스프레드시트 피벗과 부분합~부분합|피벗테이블|분석기능|통계.?자료.*계산|회사.*회계업무|자동.?계산 기능|수치.?계산|표.?계산|전자 회계장부|통계자료 작성|가계예산관리|대차대조표|급여를 계산|성적.?관리~스프레드시트에서 부분합은 정렬된 그룹별 합계 등을 계산하고 피벗은 필드를 행·열·값 영역에 배치해 교차 요약한다. 필드 배치를 바꾸며 대량 데이터를 요약하는 기능은 ___이다.~피벗테이블~매크로
스프레드시트 셀 선택~^셀$|^Sheet$|^시트$|셀을 클릭|셀을 드래그|지정할 셀|셀을.*선택|XLS|서식\s*파일|RANK\(|MOD 함수~구 Excel에서 연속 범위는 Shift 또는 드래그로 선택하고 떨어진 셀은 별도 수정 키를 누르고 클릭한다. MOD는 나머지, RANK는 순위를 계산한다. 서로 떨어진 셀 선택에 사용하는 키는 ___이다.~Ctrl~Shift
발표 자료 구성~스크린\s*팁|스크린팁|툴\s*바|^마스터$|과제 발표|강연회|교육.?자료|신제품.*발표|기업체의 설명회|회사.*상품|상품 선전|신제품 소개|제품.*설명회|제품.*소개|회의자료|정보 전달|동영상 처리|^개요$~프레젠테이션에서 개체는 슬라이드 위의 도형·그림·텍스트이며 마스터는 공통 레이아웃을 관리한다. 마우스를 가리켰을 때 보이는 짧은 도움말은 ___이다.~스크린 팁~슬라이드 전환
문서와 파일 형식~문서작성|Word Processor|\bHWP\b|\bDOC\b|\bTXT\b|탁상출판|DTP|WordProcessor|^워드프로세서$~HWP·DOC는 문서 형식이고 DTP는 지면 레이아웃과 인쇄물 제작을 지원한다. 문서에서 복잡한 서식을 저장하지 않는 형식은 ___이다.~TXT~DOC
`);
add(2,String.raw`
Windows 디스크 최적화~DEFRAG|디스크\s*조각|디스크의.*효율|디스크.*접근 속도|분산 저장.*파일|디스크.*재정렬|디스크.*정리.*파일|DEFRAT~구 HDD의 조각 모음은 분산된 파일 조각을 연속적으로 재배치해 접근 효율을 개선한다. 불량 섹터 복구나 저장 용량 증설 기능은 별개이다. 조각 모음 명령은 ___이다.~DEFRAG~FDISK
Windows 디스크 검사~디스크\s*검사|디스크.*물리적 손상|Bad.*섹터|minor errors.*hard drive|디스크.*불량|디스크.*점검~파일시스템 오류와 불량 섹터 정보를 검사하는 도구는 CHKDSK 계열이다. 구 Windows 디스크 오류 검사 도구는 ___이다.~ScanDisk~DEFRAG
디스크 정리와 백업~디스크 정리|디스크 압축|BACKUP|디스크 공간 확인|숨겨진 파일의 수|할당 단위 수|디스크 공간 늘|디스크 포맷|빠른 포맷|총 디스크 공간~디스크 정리는 불필요한 임시 파일 제거, 포맷은 파일시스템 초기화이다. 데이터를 별도 사본으로 저장하는 작업은 ___이다.~백업~포맷
Windows UI 요소~바탕\s*화면|^아이콘$|^탭$|^툴 바$|^툴바$|^내\s*컴퓨터$|^내\s*문서$|^내\s*서류\s*가방$|제목 표시줄|메뉴 표시줄|상태 표시줄|도구상자 표시줄|GUI|단축메뉴|단축\s*아이콘~GUI는 창·메뉴·아이콘·포인터로 조작한다. 제목 표시줄은 창 제목, 메뉴 표시줄은 명령 범주, 도구 모음은 자주 쓰는 명령을 표시한다. 현재 작업 상태 표시 영역은 ___이다.~상태 표시줄~제목 표시줄
Windows 보기·정렬~아이콘 정렬|계단식 정렬|자동 정렬|종류별 정렬|크기별 정렬|크기순 정렬|^자세히$|큰 아이콘|그룹 정렬|^간단히$|^정렬$|보기 메뉴|새로고침~구 Windows 탐색기는 큰 아이콘·작은 아이콘·목록·상세 보기 등의 표시 방식을 제공하고 이름·크기·종류·날짜별로 정렬할 수 있다. 파일 크기와 종류 등 상세 속성을 보는 방식은 ___이다.~자세히 보기~큰 아이콘 보기
Windows 파일 찾기~^찾기$|^SEARCH$|파일의 크기|포함하는 문자열|파일 형식|이름 및 위치|파일의 작성자|변경된 날짜|파일에 포함~구 Windows 98 파일 찾기는 이름과 위치, 날짜, 형식, 크기 외에 파일 내용으로 검색할 수 있다. 내용에 특정 단어가 있는지 검색하는 조건은 ___이다.~포함 문자열~화면 해상도
Windows 파일 선택~^Alt$|^Ctrl$|^Shift$|^Tab$|Alt 키|Ctrl 키|Shift 키|Tab 키|파일.*클릭|^Click$|^Double Click$|오른쪽 단추 클릭|^클릭\(|더블클릭~연속 파일은 Shift를 누르고 범위를 선택한다. 파일을 여는 대표 동작은 더블클릭, 바로가기 메뉴는 오른쪽 클릭이다. 서로 떨어진 파일들을 선택하는 키는 ___이다.~Ctrl~Shift
Windows PnP~Plug\s*(?:&|and)\s*Play|플러그 앤 플레이|PnP|새 하드웨어 추가|Auto\s*&\s*Play|Auto\s*&\s*Plug|오토 컨넥트~장치 설치 시 하드웨어를 자동 감지하고 구성하는 구 Windows 기능은 ___이다.~Plug and Play~AutoPlay
Windows 기본 보조 프로그램~메모장|워드패드|그림판|계산기|하이퍼터미널|녹음기|매체 재생기|시스템\s*도구~워드패드는 기본 서식 문서, 그림판은 비트맵 편집, 계산기는 산술 및 과학 계산, 하이퍼터미널은 과거 터미널 통신 도구이다. 서식 없는 텍스트를 편집하는 도구는 ___이다.~메모장~그림판
Windows 화면 및 제어판~해상도 지정|배경.?무늬|마우스 포인터|마우스 포인트|화면\s*보호|화면보호기능|마우스.*설정|시스템.*글꼴|글꼴.*설치|^사운드$|국가별 설정|시스템 날짜|^설정$|프로그램 추가/삭제~마우스 설정은 포인터 및 버튼을, 글꼴 설정은 폰트를, 날짜/시간은 시스템 시계를 조절한다. 화면 해상도를 조정하는 구 제어판 항목은 ___이다.~디스플레이~마우스
Windows 인쇄 관리~프린터|인쇄 용지|인쇄 명령|인쇄 대기|프린터의 해상도~프린터 속성에서 포트·드라이버·용지·방향·해상도 등을 설정하며 인쇄 대기열에서 작업을 일시 정지하거나 취소할 수 있다. 장비와 응용 프로그램 사이의 제어 소프트웨어는 ___이다.~프린터 드라이버~스풀 파일
부팅·종료·안전 모드~부팅|Booting|Bootstrap|Safe mode|로그\s*오프|Log.off|^재부팅$|RESET 키|전원 스위치|^BAT$|^COM$|^EXE$~웜 부팅은 동작 중 재시작이다. 안전 모드는 최소 드라이버로 문제를 진단하며 로그오프는 현재 사용자 세션을 종료한다. 전원 차단 상태에서 켜는 것은 ___이다.~콜드 부팅~웜 부팅
DOS 파일 명령 확장~MORE|DELTREE|UNDELETE|LABEL|DOSKEY|LASTDRIVE|SHARE|^MOVE$|^FC$|^COMP$|EXE2BIN|EXPAND|^RECOVER$|화면 단위로 출력|^ZCOPY$|^CLEAR$|^KILL$~구 DOS에서 DELTREE는 하위 디렉터리까지 삭제, UNDELETE는 삭제 파일 복구 시도, LABEL은 볼륨 이름, DOSKEY는 명령 이력·매크로, FC·COMP는 파일 비교, MOVE는 이동, LASTDRIVE는 드라이브 문자 범위 설정이다. 한 화면씩 출력을 멈추는 명령은 ___이다.~MORE~TYPE
UNIX 추가 명령~^tar$|^dd$|^groups$|^vi$|^ed$|^ex$|^pr$|^ar$|^finger$|^talk$|^rlogin$|mail post|^logout$|Ctrl.D|^write$|^open$|login|로그인\s*명|사용 소프트웨어|단말\s*명~dd는 블록 복사 및 변환, groups는 그룹 목록, vi·ed·ex는 편집기, finger는 사용자 정보, talk·write는 사용자 통신, rlogin은 구 원격 로그인이다. 아카이브를 묶어 보관하는 대표 명령은 ___이다.~tar~chmod
언어와 처리 프로그램~Compiler|컴파일|PASCAL|Pascal|COBOL|FORTRAN|BASIC|PL/1|언어번역|Language translator|원시 프로그램|^편집기$|^에디터$|디버거|^라이브러리|유틸리티|Utility|^응용.?프로그램|^Application Program~어셈블러는 어셈블리어를 기계어로 변환하며 링커와 로더는 결합 및 적재를 담당한다. 유틸리티는 관리 작업, 에디터는 텍스트 수정, 디버거는 오류 분석을 수행한다. 고급 언어의 프로그램 번역기는 ___이다.~컴파일러~로더
프로세스 실행 상태~^블록|^Block$|디스패치|Dispatch|Wake Up|웨이크 업|깨어남|사건\s*대기|Event Wait|스케줄러|Scheduler|실행\s*중인 프로그램|프로세서가 할당되는 개체|실행하는 처리단위~준비→실행은 디스패치, 실행→대기는 블록이다. 실행 중인 프로그램은 프로세스이다. 입출력 완료 후 대기에서 준비로 가는 전이는 ___이다.~Wake Up~Dispatch
운영체제 다중처리와 실시간~좌석\s*예약|봉급 계산|성적 처리|급여 처리|산업 제어|적의 공중 공격|가솔린 정련|교통 관리|batch system|Data processing system|multi user|멀티\s*유저|멀티\s*태스킹|멀티 컨트롤|실시간 처리|객관식 채점|월\s*단위로 묶어~일괄 처리는 모아서 처리, 시분할은 여러 작업에 짧은 CPU 시간을 배분, 다중처리는 여러 프로세서를 활용한다. 예약 및 산업 제어에 관련된 대표 처리 방식은 ___이다.~실시간 처리~일괄 처리
운영체제 성능과 목표~신뢰도|신뢰성|신뢰도 향상|사용\s*가능도|Availability|처리\s*능력|처리량|작업을 지시하고.*결과|성능\s*향상|Workload|효율성|복잡성~운영체제 성능은 단위 시간 처리량, 반환 시간, 가용성과 신뢰성 등으로 평가한다. 작업 제출부터 완료까지 걸리는 시간은 ___이다.~반환시간~처리량
기억장치 관리 추가~가베지\s*수집|가비지\s*수집|Garbage Collection|Overlay|Compaction|Pipelining|Dead Lock|순환대기|점유와 대기|주소매핑|가상 메모리~오버레이는 필요한 프로그램 부분을 교대로 메모리에 적재, 압축은 흩어진 빈 공간을 모음, 가비지 수집은 사용되지 않는 객체 메모리 회수이다. 실행 중 논리 주소를 물리 주소로 변환하는 것은 ___이다.~주소 매핑~가비지 수집
페이지 교체 추가~페이지\s*대체|가장 오랫동안 참조|\bMRU\b|\bFIFO\b|\bFILO\b~FIFO는 먼저 적재된 페이지, MRU는 가장 최근 참조 페이지를 교체한다. 참조 시점을 기준으로 가장 오래 미사용 페이지를 제거하는 것은 ___이다.~LRU~FIFO
인터럽트·시스템 호출~폴링|polling|method invocation|system call|시스템 호출|작업 수행.*돌발|DMA|Direct Memory Access~인터럽트는 사건이 CPU에 통지한다. DMA는 CPU의 전송 개입을 줄이고 시스템 호출은 응용에서 커널 서비스를 요청하는 인터페이스이다. 장치 상태를 주기적으로 조회하는 방식은 ___이다.~폴링~인터럽트
파일 확장자와 보조 저장~하드\s*디스크|^드라이브$|플로피|USB 메모리|\bDBF\b|\bHWP\b|\bDOC\b|\bTXT\b|콘솔|^File Store$~HDD는 자기 디스크, USB 메모리는 플래시 저장장치, 플로피는 과거 이동식 자기 기록 매체이다. DOS의 COM·EXE는 실행 파일이며 명령 배치 파일 확장자는 ___이다.~BAT~EXE
`);
add(2,String.raw`
Windows 98 키보드 조작~Alt.*Esc|Ctrl.*Esc|Alt.*Space|PrtScr|Shift.*F10|Ctrl.*Shift|F5|Ctrl.*Alt|Ctrl.*Delete~Alt+Esc는 열린 창 순차 전환, Alt+Tab은 작업 선택, Ctrl+Esc는 시작 메뉴, Alt+Space는 창 조절 메뉴, Shift+F10은 컨텍스트 메뉴, F5는 새로고침이다. 활성 창만 클립보드에 캡처하는 단축키는 ___이다.~Alt+PrtScr~PrtScr
Windows 98 시작 메뉴와 최근 문서~최근 작업|최근 문서|문서 메뉴|시작메뉴 프로그램|빠른 실행|단축아이콘|빠른 실행|^연결$|^주소$~구 Windows 98 작업표시줄 등록정보의 시작 메뉴 프로그램에서 문서 메뉴 기록을 지울 수 있으며 원본은 남는다. 시작 단추 우클릭은 열기·탐색·찾기, 작업표시줄 우클릭 도구 모음은 주소·연결·빠른 실행 등에 접근한다. 문서 메뉴에서 지워지는 대상은 ___이다.~최근 문서 목록~원본 문서
Windows 98 부팅 선택~Normal|Logged|Safe mode|Step.by.step|BOOTLOG|Command prompt only|^Normal$~구 Windows 98 부팅 시 F8에서 Normal, Logged, Safe mode, Step-by-step confirmation, Command prompt only 등을 선택할 수 있다. 부팅 로그를 기록하는 항목은 ___이다.~Logged~Safe mode
CD 자동 실행~눌러.*삽입|누른 채.*삽입|누른채.*삽입|CD.*자동 실행~구 Windows 98에서 CD-ROM 자동 실행을 일시적으로 막으려면 삽입 중 특정 수정 키를 누른다. 해당 키는 ___이다.~Shift~Ctrl
DOS 시스템 파일과 ATTRIB~LASTDRIVE|CONFIG\.SYS|AUTOEXEC\.BAT|IO\.SYS|MSDOS\.SYS|ATTRIB|^\+H$|^-R$|^-A$|^-S$~LASTDRIVE=D는 드라이브 문자 최댓값을 D로 지정한다. CONFIG.SYS는 구 DOS 환경·드라이버 설정이고 AUTOEXEC.BAT는 자동 실행 명령이다. ATTRIB +H는 숨김 설정, -S는 시스템 속성 해제, -A는 보관 속성 해제이다. 읽기 전용을 해제하는 옵션은 ___이다.~-R~+R
UNIX 로그인·편집·터미널~^who$|^vi$|^ed$|^ex$|^mv$|^rm$|mail|talk|입력한 문자|한\s*줄 전체|입력한 단어|^KILL$|^kill$~who는 로그인 사용자·터미널·시간을 표시, mail은 메일, talk는 대화, mv는 이동·이름변경, rm은 삭제이며 vi·ed·ex는 편집기이다. 터미널 줄 삭제(line kill)는 일반적으로 Ctrl+U이며 kill 명령은 프로세스 신호 전송이다. 입력 중 한 줄을 지우는 일반적인 UNIX 단축키는 ___이다.~Ctrl+U~Ctrl+D
UNIX tar 옵션~^tar$|테이프|새로운 파일을 추가|파일들을 하나로|파일을 하나로|^C :|^R :~tar의 c는 새 아카이브 작성, r은 기존 아카이브에 추가, x는 추출, t는 목록, v는 작업 내역 표시이다. 기존 아카이브에 파일을 추가하는 옵션은 ___이다.~-r~-x
프로세스 교착과 협력~코루틴|Coroutine|에이징|aging|다단계 큐|최소작업 우선|순환할당|^RR$|^FILO$|공유되어야~교착의 네 조건은 상호배제·점유대기·비선점·순환대기이다. 코루틴은 서로 명시적 제어 전달을 수행하며, 에이징은 오래 대기한 작업의 우선순위를 높인다. 시분할에 널리 쓰이는 순환 스케줄링은 ___이다.~RR~FCFS
운영체제 역사~0세대|1세대|2세대|3세대|1940년대|1950년대|1960년대|1970년대~구 교재의 운영체제 발전사에서는 1940년대 수동 조작, 1950년대 초기 일괄 처리, 1960년대 다중 프로그래밍 및 시분할, 1970년대 범용 다중 모드를 설명한다. 구분 연도는 교재마다 다르다. 작업을 모아서 실행하는 초기 운영 방식은 ___이다.~일괄 처리~시분할
`);
explain('j120010722:31','UNIX inode 원문 검토','inode는 파일 크기·시각·소유자·권한 및 데이터 블록 주소 정보를 관리한다. 파일 이름은 디렉터리에 저장한다. 원문 정답표의 데이터 레코드 주소 제외 분류는 일반 UNIX 파일시스템 설명과 일치하지 않는다.');
explain('j120030126:42','Windows 클립보드 원문 검토','Ctrl+X는 잘라내기, Ctrl+C는 복사, Ctrl+V는 붙여넣기이다. 원문 정답표에서 Ctrl+X를 오답 처리한 경우 현대 및 구 Windows 동작과 충돌한다.');
explain('j120020127:31','교착 원문 검토','교착에는 상호배제, 점유대기, 비선점, 환형대기가 필요하다. 상호배제는 적어도 한 자원이 동시에 공유될 수 없음을 뜻한다. 공유된 자원이라는 선지는 모호하므로 원문 표현을 그대로 암기하지 않는다.');
for(const id of ['j120010722:31','j120030126:42','j120020127:31'])informationCraftPackageInvalid.add(id);

explain('j120081005:38','Windows 단축키 이미지','선지 그림은 Alt, Shift, Ctrl, Tab 키이다. 연속 선택은 Shift, 비연속 선택 Ctrl, 작업 전환 Alt+Tab이다.');
