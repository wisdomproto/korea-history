export const informationEngineerDatabaseFigures = new Set();
export const informationEngineerDatabaseInvalid = new Set();

const bank = [];
const direct = new Map();
const norm = value => String(value ?? '').normalize('NFKC').replace(/\s+/g, ' ').trim();
function add(raw, section) {
  for (const line of raw.trim().split('\n')) {
    const [key, topic, pattern, template, answer = '', other = ''] = line.trim().split('~');
    const body = template.replace('___', answer);
    const prompt = template.match(/[^.!?]*___[^.!?]*[.!?]?$/)?.[0]?.trim().replace('___', answer) ?? '';
    const valid = answer && other && answer !== other && prompt.split(answer).length === 2;
    bank.push({key, section, topic, pattern: new RegExp(pattern,'iu'), body, prompt, answer: valid ? answer : '', other: valid ? other : ''});
  }
}
function bind(id, keys) {
  keys.split(' ').forEach((key,index)=>direct.set(id+':'+(index+41),key));
}
const figures = new Map();
function figure(id, key, body) { figures.set(id,{key,body}); }

add(String.raw`
norm~정규화와 함수 종속~정규화|정규형|Normalization|함수.?종속|BCNF|1NF|2NF|3NF|4NF|5NF~1NF는 원자값, 2NF는 비주요 속성의 부분 함수 종속 제거, 3NF는 비주요 속성의 이행 함수 종속 제거, BCNF는 모든 비자명한 함수 종속의 결정자가 슈퍼키, 4NF는 비자명한 다치 종속 제거(결정자가 슈퍼키면 허용), 5NF는 후보키로부터 함의되지 않는 조인 종속 제거이다. 이행적 함수 종속을 제거하는 단계는 ___.~3NF~2NF
bc~보이스·코드 정규형~BCNF|보이스.?코드|보이스/코드|모든 결정자|결정자가 후보키~제3정규형보다 강한 제약을 부과한다. 모든 비자명한 함수 종속 X→Y에서 X가 슈퍼키이어야 한다. 시험에서는 후보키가 아닌 결정자를 제거한다고 설명한다. 해당 정규형은 ___이다.~BCNF~4NF
five~조인 종속과 제5정규형~제 ?5정규형|5NF|조인 ?종속|Join Dependency~조인 종속은 릴레이션을 여러 부분으로 분해하고 조인하여 원래 릴레이션을 무손실 복원할 수 있는 제약이다. 후보키로부터 함의되지 않는 비자명한 조인 종속을 제거한 형식은 ___이다.~5NF~4NF
four~다치 종속과 제4정규형~제 ?4정규형|4NF|다치.?종속|multivalued~한 결정자에 대해 서로 독립적인 여러 속성 집합이 반복될 수 있다. 비자명한 다치 종속의 결정자가 슈퍼키가 되도록 분해한 형식은 ___이다.~4NF~3NF
two~부분 함수 종속과 제2정규형~제 ?2정규형|2NF|부분.?함수.?종속|완전.?함수.?종속~복합 후보키의 진부분집합에 비주요 속성이 종속되면 부분 함수 종속이다. 이를 제거하고 비주요 속성이 각 후보키에 완전 함수 종속되도록 하는 단계는 ___이다.~2NF~3NF
one~원자값과 제1정규형~제 ?1정규형|1NF|원자.?값|Atomic Value~반복 목록이나 복합 값은 원자값으로 분리한다. 릴레이션의 모든 속성이 원자적 값만 가지는 형식은 ___이다.~1NF~2NF
fd~함수 종속 추론 규칙~이행적|이행 규칙|이행.?종속|함수 종속|Armstrong|암스트롱|추론 규칙|결합 규칙|반사 규칙~X→Y는 X의 각 값이 Y의 유일한 값을 결정한다는 뜻이다. 반사성 Y⊆X→X→Y, 증가성 X→Y이면 XZ→YZ, 이행성 X→Y와 Y→Z이면 X→Z이다. 결합·분해는 파생 규칙이다. A→B 및 B→C에서 A→C를 도출하는 것은 ___이다.~이행성~반사성
anomaly~이상 현상과 반정규화~이상\s*\(|이상 현상|이상현상|삽입 이상|삭제 이상|갱신 이상|중복 데이터|반정규화|역정규화|Denormalization~삽입 이상은 필요한 사실을 독립적으로 삽입하기 어려운 문제, 삭제 이상은 필요한 사실까지 소실되는 문제, 갱신 이상은 중복 데이터가 서로 모순되는 문제이다. 성능상 필요할 때 통제된 중복을 도입하는 반정규화는 무결성 관리 비용을 수반한다. 중복된 값 일부만 수정되어 모순되는 것은 ___이다.~갱신 이상~삭제 이상
acid~트랜잭션 ACID~트랜잭션|Transaction|원자성|일관성|격리성|고립성|영속성|지속성|Atomicity|Consistency|Isolation|Durability~트랜잭션은 논리적 작업 단위이다. 원자성은 전부 실행되거나 전혀 실행되지 않음, 일관성은 일관된 상태에서 다른 일관된 상태로 전이, 격리성은 동시 실행의 간섭 제어, 영속성은 완료된 결과의 보존이다. 동시 실행의 간섭 방지와 관련된 성질은 ___이다.~격리성~영속성
atomic~트랜잭션 원자성~(?:모두|전부).*(?:반영|실행|수행)|원자성|Atomicity~트랜잭션의 여러 연산은 전부 완료되거나 전혀 반영되지 않아야 한다. 이러한 ACID 특성은 ___이다.~원자성~영속성
state~트랜잭션 상태와 회복~Partially Committed|Aborted|Active|부분 완료|부분완료|철회|실패\(Fail|트랜잭션.*상태~활동 상태에서 연산을 수행하고 마지막 연산 직후 부분 완료 상태가 된다. 성공적으로 반영되면 완료, 실패하면 실패 상태에서 롤백 후 철회 상태로 간다. 마지막 연산 직후 아직 확정되지 않은 상태는 ___이다.~부분 완료~철회
recovery~회복과 로그~회복|Recovery|백업|즉각 갱신|즉시 갱신|지연 갱신|검사점|Checkpoint|체크포인트|그림자 페이징|shadow|REDO|UNDO~즉시 갱신은 완료 전 수정이 반영될 수 있어 로그로 UNDO와 REDO를 수행한다. 지연 갱신은 완료 전 데이터베이스에 반영하지 않으므로 일반적으로 REDO만 필요하다. 검사점은 회복 범위를 단축하며 그림자 페이징은 페이지 복사를 활용한다. 완료되지 않은 수정 내용을 취소하는 연산은 ___이다.~UNDO~REDO
commit~트랜잭션 제어 명령~COMMIT|ROLLBACK|SAVEPOINT|트랜잭션.*복귀|원상 복귀~COMMIT은 변경 사항을 확정하고 ROLLBACK은 미확정 변경을 취소한다. SAVEPOINT는 중간 저장점을 지정한다. 구 교재는 이를 DCL에 포함하기도 하지만 현대 SQL 분류에서 TCL로 구별한다. 수행 중인 연산을 취소하는 명령은 ___이다.~ROLLBACK~COMMIT
lock~병행제어와 로킹~병행.?제어|동시성.?제어|로킹|Locking|Lock |로크|타임.?스탬프|다중 버전|직렬화|Concurrency Control~병행제어는 일관성과 격리성을 유지하며 공유도와 활용도를 높이고 응답시간을 줄인다. 로킹 단위가 작으면 병행성이 높고 로크 수·관리 오버헤드가 증가한다. 타임스탬프는 순서를 부여하고 다중 버전은 여러 버전으로 일관된 읽기를 제공한다. 큰 로킹 단위는 일반적으로 ___을 낮춘다.~병행성~로크 복잡도
timestamp~병행제어 순서와 타임스탬프~타임.?스탬프|timestamp|처리 순서를 미리~트랜잭션에 시간 순서표를 부여하고 읽기·쓰기 연산의 실행 순서를 제어하는 기법은 ___이다.~타임스탬프~로킹
dist~분산 데이터베이스 투명성~분산.*데이터베이스|분산 투명성|Distribution Transparency|위치 투명성|중복 투명성|장애 투명성|병행 투명성|분산 처리기~논리적으로 하나의 DB처럼 사용하지만 물리적으로 여러 사이트에 저장한다. 위치·중복·장애·병행 투명성을 제공하는 것이 목표이며 통신망·분산처리기·지역 DB로 구성된다. 가용성·지역 접근성을 높이지만 설계 및 통신 비용이 증가할 수 있다. 저장 장소를 알 필요가 없는 성질은 ___이다.~위치 투명성~병행 투명성
partition~분할·병렬 처리~수평\s*분할|수직\s*분할|라운드.?로빈|범위 분할|해시 분할|partition|병렬 데이터베이스~수평 분할은 행을 여러 조각으로 나누며 라운드로빈, 범위, 해시 분할을 사용할 수 있다. 수직 분할은 열을 나누고 키를 포함해 복원 가능하게 한다. 속성이 아니라 레코드 기준으로 나누는 것은 ___이다.~수평 분할~수직 분할
index~인덱스와 접근 경로~인덱스|색인|Index|B.?트리|B.?Tree|트라이|trie~인덱스는 데이터 탐색·정렬을 빠르게 하는 별도 접근 구조이며 추가 저장공간과 갱신 비용을 수반한다. B계열 트리는 분기 노드와 정렬된 키를 이용해 범위 검색에 적합하다. CREATE INDEX, DROP INDEX를 사용한다. 테이블의 접근 경로 개선에 쓰이는 구조는 ___이다.~인덱스~트랜잭션
physical~논리·물리 데이터베이스 설계~물리적 설계|물리적 데이터베이스|저장 레코드|레코드 집중|응답 시간|트랜잭션 처리량|접근 경로|논리적 설계|스키마의 평가|개념적 설계~요구 분석→개념적 설계(ERD, DBMS 독립)→논리적 설계(릴레이션 매핑, 제약조건·스키마 평가, 트랜잭션 인터페이스)→물리적 설계(저장 레코드, 집중, 접근 경로, 응답시간·공간 효율·처리량) 순서로 진행한다. 저장 구조 및 접근 경로를 설계하는 단계는 ___이다.~물리적 설계~개념적 설계
schema~스키마 3계층과 데이터 독립성~외부 스키마|개념 스키마|내부 스키마|schema|스키마|데이터 독립성~외부 스키마는 개별 사용자 관점, 개념 스키마는 전체 논리 구조·관계·제약조건, 내부 스키마는 저장 및 물리 구조이다. 논리적 독립성은 외부 관점과 개념 단계, 물리적 독립성은 개념과 내부 단계 간 변경의 영향을 최소화한다. 전체 논리 구조를 기술하는 것은 ___이다.~개념 스키마~내부 스키마
catalog~시스템 카탈로그와 메타데이터~데이터 사전|데이터사전|데이터 디렉토리|시스템 카탈로그|메타 ?데이터|Metadata|Data Dictionary|Data Directory~시스템 카탈로그에는 스키마, 테이블, 인덱스, 뷰 등 데이터베이스 객체의 정의와 접근 권한 정보가 담긴다. DBMS가 관리하며 일반 사용자가 직접 수정하지 않는다. 데이터 디렉터리는 실제 위치 등 접근 정보를 포함한다. 데이터에 대한 데이터는 ___이다.~메타데이터~원시 데이터
relation~관계형 데이터 모델과 튜플·속성~릴레이션|relation|튜플|Tuple|애트리뷰트|attribute|카디널리티|Cardinality|Degree|차수|도메인|domain~릴레이션은 원자적 속성값으로 구성된 튜플 집합이다. 튜플과 속성에는 논리적 순서가 없고 튜플 중복이 없다. 차수는 속성 수, 카디널리티는 튜플 수, 도메인은 속성의 가능한 값 집합이다. SQL 조회에서는 DISTINCT가 없으면 중복 행이 반환될 수 있다. 튜플의 개수는 ___이다.~카디널리티~차수
degree~차수와 가능한 튜플 수~차수|Degree|Cardinality|카디널리티|튜플.*최대 수|튜플.*가능~릴레이션의 속성 수는 차수, 행 수는 카디널리티이다. 속성별 도메인 크기를 곱하면 가능한 최대 튜플 수이며 같은 속성이 없는 카티션 곱의 차수는 두 릴레이션의 차수 합, 카디널리티는 두 행 수의 곱이다. 속성 개수를 나타내는 용어는 ___이다.~차수~카디널리티
key~후보키·슈퍼키·기본키·외래키~후보 ?키|슈퍼 ?키|기본 ?키|대체 ?키|외래 ?키|Primary Key|Super Key|Candidate Key|Foreign Key|유일성|최소성~슈퍼키는 유일성이 있는 속성 집합, 후보키는 유일성과 최소성이 있는 속성 집합이다. 기본키는 후보키 중 선택, 대체키는 선택되지 않은 후보키, 외래키는 다른 릴레이션 등의 후보키를 참조한다. 유일성과 최소성을 모두 갖는 키는 ___이다.~후보키~슈퍼키
integrity~개체·참조·도메인 무결성~무결성|Integrity Rule|Integrity|참조 제약|개체 제약|NULL 값을|널값이나 중복~개체 무결성은 기본키에 NULL이 없고 기본키 값(복합키이면 조합)이 고유함을 보장한다. 참조 무결성은 외래키가 참조되는 키 값에 존재하거나 허용된 NULL임을 보장한다. 도메인 무결성은 각 속성값의 허용 범위에 관한 제약이며 보안과 구분한다. 기본키의 유일성과 NOT NULL은 ___에 해당한다.~개체 무결성~참조 무결성
erd~ERD 표기법과 데이터 모델~E.?R.?다이어그램|E.?R.?모델|E.?R.?Diagram|개체.?관계|개체타입|관계타입|다중값 속성|데이터 모델의 구성|데이터 모델에 표시~Chen 표기에서 개체는 사각형, 관계는 마름모, 속성은 타원, 다중값 속성은 이중 타원, 관계와 개체·속성의 연결은 선이다. 데이터 모델 구성요소는 구조, 연산, 제약조건이다. 다중값 속성은 ___으로 표시한다.~이중 타원~마름모
algebra~관계대수와 관계해석~관계.?대수|관계.?해석|Relational Algebra|Division|Project|Select|Join|Cartesian Product|카티션|순수.?관계.?연산~관계대수는 연산 순서를 명시하는 절차적 언어, 관계해석은 원하는 결과 조건을 나타내는 비절차적 언어이다. 순수 관계 연산은 셀렉트(σ), 프로젝트(π), 조인(⋈), 디비전(÷), 일반 집합 연산은 합집합·교집합·차집합·카티션 곱이다. 비절차적 언어는 ___이다.~관계해석~관계대수
quantifier~관계해석의 논리 기호~모든 것에 대하여|for all|∀|∃|존재.?정량|전칭|존재 기호~∀는 모든 값에 대해 성립하는 전칭 정량자, ∃는 성립하는 값이 적어도 하나 존재한다는 존재 정량자이다. 모든 것에 대하여의 기호는 ___이다.~∀~∃
selectproj~셀렉트와 프로젝트~시그마|σ|프로젝트|Project|수평적 부분집합|순수 관계 연산|수직적|선택 연산~셀렉트(σ)는 조건에 맞는 행을 선택하고 프로젝트(π)는 필요한 열을 추출하여 집합 모델에서는 중복을 제거한다. SQL SELECT 열 FROM 테이블 WHERE 조건으로 대응시킬 수 있으나 SQL은 기본적으로 중복을 유지한다. 열을 선택하는 연산은 ___이다.~프로젝트~셀렉트
join~조인·카티션 곱·디비전~카티션|카르테시안|Cartesian|조인|Join|Division|디비전|⋈|÷~카티션 곱은 모든 행 조합이고 조인은 조건에 맞는 결합이다. 자연조인은 공통 속성의 동일 값을 이용하며 공통 열은 한 번 표시한다. 디비전은 나누는 릴레이션의 모든 튜플과 대응하는 결과를 찾는다. 모든 행 조합을 만드는 연산은 ___이다.~카티션 곱~자연조인
sqltypes~SQL 명령의 분류~DDL|DML|DCL|Data Definition|Data Manipulation|Data Control|데이터 정의어|데이터 조작어|데이터 제어어~DDL은 구조 생성·변경·삭제(CREATE, ALTER, DROP), DML은 행 조회·삽입·수정·삭제(SELECT, INSERT, UPDATE, DELETE), DCL은 권한 부여·회수(GRANT, REVOKE)이다. COMMIT·ROLLBACK은 현대 분류에서 TCL로 구분한다. 구조 변경 명령 ALTER의 분류는 ___이다.~DDL~DML
ddl~데이터 정의와 테이블 구조~CREATE TABLE|ALTER|DROP TABLE|CREATE.*인덱스|컬럼.*추가|필드.*추가|테이블.*생성~CREATE TABLE은 열의 자료형 및 NOT NULL·PRIMARY KEY·CHECK 등을 정의한다. ALTER TABLE ADD COLUMN은 기존 구조에 열을 추가하고 DROP TABLE은 객체를 제거한다. 기존 테이블에 열을 추가하는 명령은 ___이다.~ALTER~INSERT
dml~행 삽입·갱신·삭제~INSERT|UPDATE|DELETE|행을 삭제|\bSET\s+~INSERT INTO는 행을 추가하고 UPDATE 테이블 SET 열=값 WHERE 조건은 선택 행을 갱신한다. DELETE FROM 테이블 WHERE 조건은 선택 행을 삭제하며 WHERE가 없으면 모든 행을 삭제할 뿐 스키마는 남는다. 기존 값 변경 시 SET 절을 포함하는 명령은 ___이다.~UPDATE~INSERT
dcl~사용 권한과 DCL~GRANT|REVOKE|권한.*부여|권한.*회수|DCL~GRANT 권한 ON 대상 TO 사용자 는 객체 권한을 부여하고 REVOKE 권한 ON 대상 FROM 사용자 는 회수한다. 시스템 권한을 부여하는 문법은 DBMS에 따라 다를 수 있다. 객체 사용 권한을 회수하는 명령은 ___이다.~REVOKE~GRANT
view~뷰의 정의·갱신·보안~뷰\s*\(|뷰\s*위|VIEW|뷰의|뷰는~일반 뷰는 SELECT 정의를 저장하는 논리적 가상 테이블로 CREATE VIEW와 DROP VIEW를 사용한다. 다른 뷰를 참조 가능하며 보안·논리적 독립성을 제공하지만 집계·조인 등 정의에 따라 갱신에 제한이 있다. 물리적 결과를 저장하는 물리화 뷰와 구별한다. 일반 뷰는 ___이다.~가상 테이블~물리화 뷰
cascade~참조 동작과 CASCADE~CASCADE|RESTRICT|SET.?NULL|연쇄 삭제|참조무결성을 유지하기|부모 테이블~ON DELETE CASCADE는 부모 행 삭제시 연결된 자식 행 삭제, SET NULL은 허용된 자식 외래키를 NULL 처리, RESTRICT·NO ACTION은 참조가 있으면 제한한다. DROP 객체 CASCADE는 종속 객체를 함께 제거한다. 종속 객체를 함께 삭제하는 옵션은 ___이다.~CASCADE~RESTRICT
where~SELECT 조건절과 정렬~WHERE|ORDER BY|ASC|DESC|BETWEEN|IS NOT NULL|LIKE|정렬하여|정렬\s*~SELECT 열 FROM 테이블 WHERE 조건 ORDER BY 열 [ASC|DESC] 형식이다. ASC는 오름차순, DESC는 내림차순이다. BETWEEN A AND B는 양쪽 경계를 포함하며 NULL 판정은 IS NULL/IS NOT NULL이다. LIKE의 %는 문자열 0개 이상, _는 한 글자이다. 내림차순의 키워드는 ___이다.~DESC~ASC
distinct~SELECT DISTINCT와 집합 연산~DISTINCT|중복 값을 제거|중복되는 레코드|중복 제거|UNION ALL|INTERSECT|UNION|합집합|교집합~SELECT DISTINCT는 지정된 열 조합의 중복 행을 제거한다. UNION은 중복을 제거한 합집합, UNION ALL은 중복을 유지, INTERSECT는 교집합이다. 집합 연산은 대응 컬럼 수와 호환 자료형이 필요하다. 중복을 유지하는 합집합 연산은 ___이다.~UNION ALL~UNION
aggregate~집계 함수와 그룹 조건~HAVING|GROUP BY|AVG|COUNT|SUM|MAX|MIN|집계 함수|aggregation function~GROUP BY로 데이터를 그룹화하고 HAVING으로 그룹 조건을 지정한다. WHERE는 그룹화 이전 개별 행 조건이다. COUNT(*)는 모든 행, COUNT(열)은 NULL 제외, AVG·SUM·MIN·MAX도 NULL을 제외한다. 그룹화 이후 조건을 지정하는 절은 ___이다.~HAVING~WHERE
subquery~서브쿼리·조인·EXISTS~서브쿼리|부속 질의|중첩 질의|내부 질의|부질의|EXISTS|NOT EXISTS|IN\s*\(|JOIN|조인~서브쿼리는 외부 쿼리 내부의 질의이다. IN은 값 목록의 소속 여부, EXISTS는 조건을 만족하는 행 존재 여부를 검사하며 결과 중복을 스스로 제거하지 않는다. 스칼라 서브쿼리는 값 하나를 반환하며 JOIN은 두 테이블의 행을 조건으로 결합한다. 행 존재 여부를 판단하는 연산은 ___이다.~EXISTS~DISTINCT
logic~SQL 논리 연산자~논리 연산자|\bAND\b|\bOR\b|\bNOT\b~AND는 모든 조건 참, OR는 하나 이상 참, NOT은 논리값 반전이다. SQL의 NULL로 인해 UNKNOWN이 발생할 수 있다. 모든 조건이 참이어야 참이 되는 연산은 ___이다.~AND~OR
crud~CRUD 분석~CRUD|생성, 읽기|생성·읽기~Create, Read, Update, Delete의 첫 글자를 취한 CRUD 행렬은 업무 프로세스와 데이터 개체의 생성·조회·수정·삭제 관계를 파악한다. 여기서 R은 ___를 뜻한다.~Read~Replace
olap~데이터웨어하우스와 OLAP~OLAP|OLTP|데이터.?웨어하우스|roll.?up|drill.?down|dicing|slicing|data.?warehouse|데이터마이닝~데이터웨어하우스는 주제 지향적·통합적·시계열·비휘발성 데이터 저장소이다. OLAP에서는 롤업(상위 요약), 드릴다운(상세), 슬라이스(단면), 다이스(부분 큐브), 피벗(축 회전)를 사용한다. 상세 수준으로 내려가는 연산은 ___이다.~drill-down~roll-up
trigger~트리거와 절차형 SQL~트리거|Trigger|이벤트가 발생|저장 프로시저|Stored Procedure~트리거는 정의된 INSERT·UPDATE·DELETE 등의 이벤트에 따라 자동 실행되고 저장 프로시저는 사용자 호출로 실행된다. 문장 또는 행 단위 실행은 DBMS 및 정의에 따라 다르다. 이벤트에 따라 자동 실행되는 DB 프로그램은 ___이다.~트리거~저장 프로시저
`,1);

bind('iz20220424','bc atomic dist where index physical sqltypes catalog relation view state sqltypes key physical integrity erd subquery integrity degree dcl');
bind('iz20220305','physical dml five erd key quantifier degree view selectproj norm ddl sqltypes distinct where state dcl distinct dist cascade lock');
bind('iz20210814','integrity acid join physical integrity aggregate algebra where key index lock algebra anomaly sqltypes norm acid logic timestamp five fd');
bind('iz20210515','partition catalog distinct view ddl distinct physical integrity lock algebra algebra relation degree degree dml degree erd commit anomaly bc');
bind('iz20210307','where schema physical degree acid lock view one integrity catalog selectproj sqltypes anomaly relation bc index subquery ddl recovery erd');
bind('iz20200926','atomic crud anomaly ddl norm erd dml key dcl algebra subquery lock dcl view erd bc degree physical degree olap');
bind('iz20200822','bc relation atomic distinct sqltypes lock integrity view dist anomaly fd join where recovery sqltypes one algebra aggregate anomaly relation');
bind('iz20200606','sqltypes key integrity view subquery physical fd relation distinct join atomic dist trigger cascade sqltypes sqltypes lock erd key two');

figure('iz20220424:41','bc','제시 조건은 모든 값이 원자적이고 부분 종속이 없으며 모든 결정자가 후보키라는 조건이다. BCNF이다. 일반 정의는 모든 비자명한 함수 종속의 결정자가 슈퍼키이다.');
figure('iz20220424:42','atomic','그림의 모든 연산 정상 완료 또는 원래 상태로 복귀라는 설명은 ACID의 원자성이다.');
figure('iz20220424:44','where','강남지점은 미역국 550, 비빔밥 500, 잡채밥 250, 도시락 200 순이다. SELECT 제품명, 판매량 FROM 푸드 WHERE 지점명=\'강남지점\' ORDER BY 판매량 DESC로 조회한다.');
figure('iz20220424:57','subquery','직원 테이블을 외부와 내부에서 참조한다. 내부 SELECT 팀코드 FROM 직원 WHERE 이름=\'정도일\'로 해당 팀코드를 구하고 외부에서 그 코드인 직원 이름을 출력한다. = 비교는 서브쿼리가 단일 결과를 반환한다는 전제이다.');
figure('iz20220424:60','dcl','주어진 SQL은 GRANT CREATE TABLE TO PARK;이다. 테이블 생성 시스템 권한을 부여한다. 시스템 권한의 구문·지원 여부는 DBMS마다 다르다.');
figure('iz20220305:44','erd','Chen ERD에서 마름모는 관계, 사각형은 개체, 선은 연결, 이중 타원은 다중값 속성이다. 이중 타원이 정답이다.');
figure('iz20220305:47','degree','학번·이름·학년·학과의 네 열과 세 데이터 행이 있으므로 차수 4, 카디널리티 3이다. 헤더는 튜플로 세지 않는다.');
figure('iz20220305:49','selectproj','σ 학과=교육에서 행을 먼저 제한하고 π 이름으로 열을 추출한다. SQL로는 SELECT 이름 FROM 학생 WHERE 학과=\'교육\';이다.');
figure('iz20220305:53','distinct','급여 열에는 30000,35000,40000,35000,40000의 5개 행이 있다. SELECT 급여 FROM 사원에는 DISTINCT가 없으므로 5행 모두 반환한다.');
figure('iz20220305:54','where','점수 BETWEEN 90 AND 95는 점수 >= 90 AND 점수 <= 95로 양쪽 경계를 포함한다. 학과 조건은 그대로 AND로 연결한다.');
figure('iz20220305:57','distinct','R의 A값 1,3과 S의 A값 1,2를 UNION ALL로 연결한다. 중복되는 1도 그대로 유지되어 1,3,1,2의 4행이다. SQL 정렬은 ORDER BY 없이는 보장되지 않는다.');
figure('iz20220305:59','cascade','DROP VIEW V_1 CASCADE는 V_1과 이에 종속된 V_2를 함께 제거한다. RESTRICT이면 종속 객체가 있을 때 제거를 제한한다.');
figure('iz20210814:43','join','학년 1·2·3과 학과 컴퓨터·국문·수학의 모든 조합을 만드는 카티션 곱이다. 두 열, 3×3=9행이다.');
figure('iz20210814:49','key','유일성만 충족하고 최소성까지 요구하지 않는 속성 집합은 슈퍼키이다. 최소성까지 만족하는 후보키와 구별한다.');
figure('iz20210515:46','distinct','R1의 학번은 20201111·20202222, R2의 학번은 20202222·20203333이다. SELECT 학번 INTERSECT SELECT 학번 결과는 공통 학번 20202222 한 행이다.');
figure('iz20210515:50','join','R1에서 전자공학이면서 이름 강남길(학번 3000)인 학생을 찾는다. R2와 학번으로 결합하면 C100 컴퓨터구조와 C200 데이터베이스가 출력된다. 세 조건은 AND로 연결한다.');
figure('iz20210515:55','dml','UPDATE 인사급여 SET 호봉=15 WHERE 성명=\'홍길동\';은 조건에 맞는 행의 호봉을 갱신한다. SET이 빈칸에 들어간다.');
figure('iz20210307:41','where','결과 공급자명은 대신공업사(16번)와 신촌상사(70번)이다. LIKE \'%신%\'은 신이 어떤 위치에든 포함된 이름을 검색한다.');
figure('iz20210307:42','schema','DB 전체를 정의하고 개체·관계·제약·권한을 기술하는 관점은 개념 스키마이다. 사용자별 외부 스키마 및 물리 저장을 기술하는 내부 스키마와 구별한다.');
figure('iz20210307:44','degree','아이디·성명·나이·등급·적립금·가입년도 총 6열이고 4행이다. 카디널리티는 4, 차수는 6이다.');
figure('iz20210307:45','acid','제시문은 시스템의 고정 요소가 트랜잭션 전후 같은 상태라는 설명으로 시험의 일관성 개념을 묻는다. 정확히는 제약조건을 만족하는 일관된 상태에서 다른 일관된 상태로 전이한다.');
figure('iz20210307:48','one','모든 도메인의 값이 원자값만으로 구성되는 제1정규형 조건이다.');
figure('iz20210307:57','subquery','R2에서 과목번호 C100을 갖는 학번은 1000, 3000, 4000이다. R1에서 이들 학번에 해당하는 이름을 출력하면 홍길동, 강남길, 오말자이다.');
figure('iz20200926:41','atomic','전부 실행되거나 전혀 실행되지 않아야 하는 것은 원자성이다.');
figure('iz20200926:47','dml','UPDATE 회원 SET 전화번호=\'010-14\' WHERE 회원번호=\'N4\'; 조건부 갱신에서 할당을 지정하는 키워드는 SET이다.');
figure('iz20200926:49','dcl','GRANT UPDATE ON STUDENT TO PARK; 객체의 UPDATE 권한을 사용자 PARK에게 부여한다.');
figure('iz20200926:51','subquery','경기 주소이고 전산 또는 전기 학과인 학생 2000,4000이 대상이다. EXISTS로 대응 학번을 검사하면 DB, DB, 운영체제의 3행이 나온다. DISTINCT가 없으므로 DB 두 행은 그대로 보존된다.');
figure('iz20200822:42','degree','고객ID·고객이름·거주도시 3열, 고객 5행으로 릴레이션 1개·속성 3개·튜플 5개이다.');
figure('iz20200822:44','distinct','학년 값 1,1,2,2,3에서 SELECT DISTINCT 학년으로 중복을 제거하면 1,2,3 세 행이다.');
figure('iz20200822:51','fd','X→Y와 Y→Z가 성립하면 X→Z가 성립한다. 함수 종속 추론의 이행성이다.');
figure('iz20200822:52','join','S에 (D2,D3)=(1,A)가 하나 있다. R에서 이 조합을 만족하는 D1은 a,b이다. R÷S의 출력은 D1 열의 a,b 두 행이다.');
figure('iz20200822:53','where','BETWEEN 구문의 두 경계는 AND로 연결해야 한다. AND height BETWEEN 170 AND 180이 올바르며 OR는 틀리다.');
figure('iz20200822:56','one','여러 도시를 한 셀에 담은 국가 테이블에서 도시를 각각 별도 행에 분리해 모든 값이 원자값이 되었다. 제1정규형이다.');
figure('iz20200606:42','key','과목 테이블의 기본키 과목번호가 수강 테이블에 존재하여 외래키 역할을 한다. 수강번호는 수강 테이블의 기본키이다.');
figure('iz20200606:45','subquery','도서에서 책명 자료구조의 번호는 222이다. 도서가격에서 222의 가격을 조회하면 25,000이다.');
figure('iz20200606:49','distinct','학과별 학생 수 50+30+50=130이다. SELECT DEPT는 130행을 유지하고 DISTINCT DEPT는 고유 학과 3개를 반환한다.');
figure('iz20200606:50','join','공통 속성을 이용해 두 릴레이션을 결합하는 것은 조인(⋈)이다. 나머지 기호는 집합 교집합·프로젝트 π·셀렉트 σ이다.');
figure('iz20200606:51','atomic','연산이 모두 반영되거나 전혀 반영되지 않아야 함은 트랜잭션의 원자성이다.');
figure('iz20200606:59','key','후보키는 유일성과 최소성을 모두 만족한다. 최소성이란 불필요한 속성을 포함하지 않는다는 의미이다.');


add(String.raw`
dbms~DBMS와 데이터베이스 특징~DBMS|Database Management System|데이터베이스 관리 시스템|데이터베이스의 특징|데이터베이스 정의|DBMS의 필수~데이터베이스는 통합·공유·저장·운영 데이터를 체계적으로 관리한다. DBMS의 필수 기능은 정의·조작·제어이다. 파일 시스템보다 중복과 불일치를 제어하고 독립성·공유·보안을 제공하지만 관리 비용과 장애의 영향이 증가할 수 있다. 데이터 정의·조작·제어를 담당하는 시스템은 ___이다.~DBMS~DBA
dba~데이터베이스 관리자와 사용자~DBA|Database Administrator|데이터베이스 관리자|application programmer|database administrator|시스템 관리자~DBA는 스키마·물리구조·접근 권한·무결성·백업·회복·성능을 관리한다. 응용 프로그래머는 업무 프로그램을 개발하고 최종 사용자는 데이터를 이용한다. DB 보안·성능·회복을 총괄하는 역할은 ___이다.~DBA~응용 프로그래머
dataprocess~자료 처리 방식~일괄.?처리|온라인.?처리|분산.?처리|batch processing|실시간.?처리|time sharing~일괄처리는 작업을 일정 시점까지 모아 처리하고 처리량과 효율성이 좋다. 온라인·실시간 처리는 요청 시점에 처리하여 응답시간을 중시한다. 분산처리는 여러 처리 장치에 작업을 나눈다. 일정 기간 수집한 작업을 한 번에 처리하는 방식은 ___이다.~일괄처리~실시간처리
models~데이터 모델의 종류~계층형|계층적 데이터|네트워크형|망형|관계형|Hierarchical|Network model|Relation model|객체지향 데이터|객체 관계~계층형은 트리 부모-자식 관계, 네트워크형은 그래프 및 복수 부모 관계, 관계형은 테이블과 값 기반 연관, 객체지향형은 객체의 속성과 행동을 포함해 표현한다. 부모·자식 구조가 트리인 모델은 ___이다.~계층형~망형
storage~순차·직접·색인 파일~순차.?파일|직접.?파일|색인.?순차|Indexed sequential|ISAM|VSAM|비순차 파일|직접 접근|파일 편성|해시 파일~순차 파일은 순서대로 읽는 데 적합하고 추가 저장 비용이 적다. 직접 파일은 주소 변환으로 특정 레코드에 접근한다. 색인 순차 파일은 순차 접근과 직접 검색을 모두 지원하며 인덱스·오버플로 공간이 필요할 수 있다. VSAM은 가상 저장 접근 방식이다. 색인과 순차 저장을 이용하는 방식은 ___이다.~ISAM~직접 파일
hash~해싱과 충돌 해결~해싱|헤싱|Hashing|버킷|bucket|슬롯|collision|충돌|제산법|제곱법|폴딩법|숫자분석|해시 함수~해시 함수는 키에서 주소를 계산한다. 제산법, 제곱 중간값법, 폴딩법, 숫자 분석법 등이 있다. 충돌은 서로 다른 키가 같은 주소에 대응함이고 오버플로는 버킷 용량 초과이다. 체이닝과 개방 주소법은 충돌 해결 기법이다. 연결 목록을 이용한 충돌 해결은 ___이다.~체이닝~제산법
linear~선형·비선형 자료구조~선형.?자료.?구조|비선형.?자료.?구조|dense list|linked list|연결.?리스트|연결.?목록|배열|Array|리스트|List~배열은 연속된 메모리로 인덱스 접근에 유리하나 중간 삽입·삭제에 이동 비용이 든다. 연결 리스트는 포인터로 연결되어 삽입·삭제에 유리하지만 임의 접근은 느리고 추가 공간이 필요하다. 트리·그래프는 비선형 구조이다. 연속 메모리와 인덱스 기반 자료 접근 구조는 ___이다.~배열~연결 리스트
stack~스택의 연산과 응용~스택|스텍|Stack|LIFO|후입선출|push|pop|Underflow|Overflow|0.?주소~스택은 후입선출(LIFO) 구조이다. PUSH는 top에 삽입, POP은 제거하며 빈 스택에서 POP하면 언더플로, 가득 찬 스택에 PUSH하면 오버플로가 발생한다. 재귀·인터럽트 복귀·후위식 계산에 쓰인다. 빈 스택에서 삭제 시 발생하는 것은 ___이다.~언더플로~오버플로
queue~큐와 데크~큐\s*\(|Queue|FIFO|선입선출|데크|Deque|원형.?큐|링.?버퍼|우선.?순위.?큐~큐는 선입선출이고 rear로 삽입·front에서 제거한다. 원형 큐는 배열 공간을 반복 활용한다. 데크는 양쪽 끝 삽입·삭제가 가능하고 우선순위 큐는 우선순위로 처리한다. 먼저 삽입한 요소가 먼저 제거되는 방식은 ___이다.~FIFO~LIFO
notation~중위·전위·후위 표기~후위|전위|중위|postfix|prefix|infix|폴리쉬|Polish|수식 표기법~중위식은 연산자가 두 피연산자 사이, 전위식은 앞, 후위식은 뒤에 놓인다. 트리 전위·중위·후위 순회와 대응한다. 후위식은 피연산자를 스택에 넣고 연산자에서 두 값을 꺼내 계산한다. A+B의 후위 표기는 ___이다.~AB+~+AB
tree~트리 구조와 이진트리~트리|Tree|리프 노드|단말노드|terminal node|leaf node|이진.?트리|binary tree|노드|node~트리는 순환이 없는 연결 구조로 루트·부모·자식·리프가 존재한다. 일반 트리의 차수는 최대 자식 수이다. 이진트리에서 각 노드는 자식 최대 2개, 두 자식 노드 수는 리프 수-1, 높이 h(루트 깊이 0)의 완전한 최대 노드 수는 2^(h+1)-1이다. 자식이 없는 노드는 ___이다.~리프~루트
traverse~트리 순회~전위.?순회|중위.?순회|후위.?순회|preorder|inorder|postorder|순회|운행|traversal~전위는 루트→왼쪽→오른쪽, 중위는 왼쪽→루트→오른쪽, 후위는 왼쪽→오른쪽→루트, 레벨 순회는 위에서 아래 순으로 큐를 사용한다. 이진 탐색 트리의 중위 순회는 키의 오름차순이다. 루트를 마지막에 방문하는 방식은 ___이다.~후위 순회~전위 순회
graph~그래프와 연결 관계~그래프|Graph|간선|edge|인접 행렬|인접 리스트|DFS|BFS|깊이 우선|너비 우선~그래프는 정점과 간선으로 이루어진다. 무방향 완전 그래프는 n(n-1)/2 간선, 방향 그래프는 자기 루프 제외 n(n-1) 간선이다. 깊이 우선은 스택·재귀, 너비 우선은 큐를 이용한다. 가까운 정점을 먼저 방문하는 것은 ___이다.~BFS~DFS
sort~정렬 알고리즘 구별~정렬|Sort|버블|Bubble|삽입 정렬|Insertion|선택 정렬|Selection|퀵 정렬|Quick|힙 정렬|Heap|병합|Merge|쉘|Shell|기수 정렬|Radix|PASS~버블은 인접 비교·교환, 삽입은 정렬 부분에 삽입, 선택은 최솟값 선택·교환, 퀵은 피벗 분할, 병합은 분할 후 병합, 힙은 힙의 최대·최소 이용, 기수는 자리 값 분배, 쉘은 간격 삽입이다. 비교 기반 대표 평균 O(n log n)은 퀵·병합·힙이며 퀵 최악 O(n²)이다. 인접 요소를 반복 비교·교환하는 것은 ___이다.~버블 정렬~선택 정렬
search~검색 알고리즘~검색 알고리즘|탐색|Search|이분 검색|이진 검색|순차 검색|Binary Search|binary search|fibonacci~순차 검색은 앞에서부터 탐색(O(n)), 이진 검색은 정렬된 자료에서 범위를 절반으로 축소(O(log n)), 해시는 키의 해시 주소를 활용한다. 보간 검색은 키 값 분포를 가정해 위치를 추정한다. 정렬된 데이터에 중간값 비교를 반복하는 것은 ___이다.~이진 검색~순차 검색
embedded~삽입 SQL과 커서~삽입.?SQL|embedded|커서|Cursor|DECLARE|FETCH|OPEN|CLOSE|동적 SQL|PREPARE~삽입 SQL은 호스트 언어에 SQL을 삽입한다. 복수 행 결과는 커서를 DECLARE하고 OPEN, FETCH를 반복, CLOSE한다. 동적 SQL은 실행 시 문장을 준비·실행한다. 커서에서 현재 행을 가져오는 문장은 ___이다.~FETCH~CLOSE
dbfailure~DB 장애 유형 및 로그~트랜잭션 장애|시스템 장애|미디어 장애|네트워크 장애|Transaction Failure|System Failure|Media Failure~트랜잭션 장애는 개별 작업 실패, 시스템 장애는 메모리·프로세스 손실, 미디어 장애는 저장장치 손상, 네트워크 장애는 통신 실패이다. 트랜잭션 장애는 보통 해당 작업을 취소하며 미디어 장애는 백업 및 로그 활용이 필요하다. 저장 매체 자체의 손상은 ___이다.~미디어 장애~트랜잭션 장애
`,1);

add(String.raw`
num~진수 변환과 수 표현~진수|2진|8진|16진|이진수|binary|hexadecimal|octal|BCD|PACK|UNPACK|zone|존 형식|packed decimal|2진화|십진수~r진수는 각 자릿값×r의 거듭제곱의 합이며 2진수와 8진수는 3비트, 16진수는 4비트 단위로 대응한다. BCD는 10진 한 자리당 4비트를 쓰고 packed decimal은 두 자리씩 묶고 마지막 니블에 부호를 기록한다. 소수는 밑을 곱해 정수부를 차례로 구한다. 16진 한 자리의 비트 수는 ___이다.~4~3
complement~부호 표현과 1·2의 보수~보수|complement|부호 비트|signed magnitude|부호 확장|음수~부호 절대값은 최상위 부호와 절대값을 기록한다. 1의 보수는 각 비트 반전, 2의 보수는 1의 보수에 1을 더한다. n비트 2의 보수 범위는 -2^(n-1)부터 2^(n-1)-1이다. 모든 비트를 반전하고 1을 더하는 방식은 ___이다.~2의 보수~1의 보수
float~부동소수점과 고정소수점~부동.?소수점|고정.?소수점|floating point|fixed point|mantissa|가수|지수부|정규화된 표현~고정소수점은 소수점 위치를 고정한다. 부동소수점은 부호·지수·가수로 구성하여 넓은 범위를 나타낸다. IEEE 754 단정도는 부호 1·지수 8·가수부 23비트, 배정도는 1·11·52비트이다. 소수점 위치를 지수로 표현하는 방식은 ___이다.~부동소수점~고정소수점
logicgate~논리 게이트와 불 대수~논리.?게이트|논리.?회로|논리.?식|논리.?함수|Boolean|불 대수|NAND|NOR|XOR|exclusive|드모르간|De Morgan|진리표|카르노|Karnaugh|NOT gate|AND gate|OR gate~AND는 모두 1이면 1, OR는 하나 이상 1이면 1, XOR는 서로 다르면 1이다. NAND와 NOR는 각각 AND와 OR의 부정이며 단독으로 모든 논리 기능 구현이 가능하다. 드모르간은 (AB)'=A'+B', (A+B)'=A'B'이다. 입력이 서로 다른 경우 1인 게이트는 ___이다.~XOR~AND
adder~반가산기와 전가산기~전.?가산기|반.?가산기|full adder|half adder|가산기|carry|캐리|자리올림|sum bit~반가산기에서 S=A XOR B, C=AB이다. 전가산기에는 이전 자리 올림 Cin이 더해져 S=A XOR B XOR Cin, Cout=AB+Cin(A XOR B)=AB+ACin+BCin이다. 반가산기 2개와 OR 1개로 구성할 수 있다. 전가산기에 추가되는 입력은 ___이다.~Cin~Cout
subtractor~감산기와 자리빌림~감산기|subtractor|borrow|자리빌림|빌림~반감산기는 차 D=A XOR B와 빌림 B'=NOT A AND B를 출력한다. 전감산기는 이전 자리 빌림도 입력한다. 2의 보수와 가산기를 사용하여 뺄셈을 수행할 수도 있다. 반감산기의 차 연산은 ___이다.~XOR~XNOR
mux~멀티플렉서·디멀티플렉서~멀티플렉서|멀티플랙서|Multiplexer|MUX|디멀티|Demultiplexer|demultipexer|선택선|데이터 선택기~멀티플렉서는 여러 입력 중 하나를 선택해 한 출력으로 전달하고 디멀티플렉서는 하나의 입력을 여러 출력 중 하나로 전달한다. 2^n 선택 대상에 제어선 n개가 필요하다. 16개 입력 MUX의 선택선 수는 ___이다.~4~5
decode~인코더와 디코더~인코더|인코우더|엔코더|디코더|디코우더|Encoder|Decoder|부호기|복호기|해독기|10진.*BCD~인코더는 활성 입력 2^n개를 n비트 코드로 변환한다. 디코더는 n비트 코드를 최대 2^n개 출력 중 하나로 변환한다. 우선순위 인코더는 동시 입력의 우선순위를 처리한다. n비트 입력을 최대 2^n개 출력으로 변환하는 장치는 ___이다.~디코더~인코더
flip~플립플롭과 래치~플립.?플롭|플립.?플랍|flip.?flop|래치|Latch|JK|D FF|T FF|RS FF|SR FF|쌍안정|쌍안정 논리|clock pulse~플립플롭은 한 비트 저장 소자이다. SR은 설정·리셋, JK는 J=K=1일 때 토글, D는 입력 D를 기억, T는 T=1일 때 토글한다. 동기 회로는 클록과 연동한다. J=K=1일 때 토글되는 소자는 ___이다.~JK 플립플롭~D 플립플롭
shift~시프트 레지스터와 카운터~시프트|Shift|쉬프트|카운터|Counter|계수기|회전.?레지스터|링 카운터|존슨~시프트 레지스터는 비트를 왼쪽 또는 오른쪽으로 이동한다. unsigned 값은 오버플로 없이 좌측 k비트 이동하면 2^k배, 우측 이동하면 2^k로 나눈 몫이다. 이진 n비트 카운터에는 최대 2^n 상태가 있다. 3비트 좌측 시프트의 배율은 ___이다.~8~6
cpu~CPU 구성과 기능~중앙처리장치|CPU|ALU|제어장치|연산장치|중앙 처리|프로세서|Processor|Intel 8051|마이크로프로세서~CPU는 연산장치(ALU), 제어장치, 레지스터 등으로 구성한다. ALU는 산술·논리 연산, 제어장치는 명령 해석과 제어 신호 생성, 레지스터는 고속 임시 저장을 담당한다. Intel 8051은 8비트 마이크로컨트롤러 계열이다. 산술·논리 연산을 수행하는 부품은 ___이다.~ALU~제어장치
reg~주요 CPU 레지스터~레지스터|Register|누산기|Accumulator|Program Counter|\bPC\b|\bMAR\b|\bMBR\b|\bIR\b|메모리 주소|메모리 버퍼|명령어 레지스터|프로그램 카운터|상태 레지스터|인덱스 레지스터~PC는 다음 명령 주소, MAR은 접근할 기억장치 주소, MBR/MDR은 기억장치에서 전송되는 데이터, IR은 현재 명령어, AC는 연산 결과를 임시 보관한다. 상태 레지스터에는 캐리·제로 등 조건 코드가 저장된다. 다음 실행 명령어 주소를 저장하는 것은 ___이다.~PC~IR
cycle~명령 사이클과 메이저 스테이트~명령.?사이클|메이저|major state|major cycle|FETCH|INDIRECT|EXECUTE|Interrupt state|인출|인스트럭션 수행|명령 수행|명령어.*순서|cycle~인출(FETCH)은 메모리에서 명령을 가져오며 간접 주소 방식이면 INDIRECT로 유효 주소를 얻은 뒤 EXECUTE에서 수행한다. 인터럽트 요청이 있으면 실행 후 INTERRUPT 단계에서 복귀 정보 저장 및 인터럽트 처리로 들어간다. 주소 해석·명령어 준비를 위한 첫 단계는 ___이다.~FETCH~EXECUTE
micro~마이크로연산과 제어 구현~마이크로.?연산|마이크로.?오퍼레이션|micro.?operation|마이크로.?프로그램|micro.?program|제어 기억|제어신호|하드와이어|hardwired|제어 데이터|제어 단어~마이크로연산은 레지스터 간 전송·산술·논리·시프트 등 기본 동작이고 여러 마이크로연산으로 명령어를 수행한다. 하드와이어 제어는 논리회로로 구현하고 마이크로프로그램 제어는 제어 기억장치에 마이크로 명령을 저장한다. 제어 기억장치 내용을 통해 제어하는 방식은 ___이다.~마이크로프로그램~하드와이어
address~주소 지정 방식~주소.?지정|번지.?지정|Addressing Mode|immediate|indirect address|direct address|relative address|즉치|즉시 주소|간접 번지|상대 번지|직접 번지|레지스터 번지|인덱스 번지|베이스 레지스터|유효주소|실제주소|실제 번지~즉시 주소는 명령에 실제 피연산자, 직접 주소는 주소 필드에 유효 주소, 간접 주소는 주소 필드가 실제 주소를 담은 위치, 상대 주소는 PC+변위, 인덱스·베이스 주소는 해당 레지스터와 변위를 더한다. PC에 변위를 더하는 방식은 ___이다.~상대 주소~즉시 주소
instruction~명령어 형식과 주소 수~명령어 형식|오퍼랜드|Operand|Opcode|오퍼레이션 코드|인스트럭션|0.?주소|1.?주소|2.?주소|3.?주소|0.?번지|1.?번지|2.?번지|3.?번지|instruction format~명령은 연산코드(opcode)와 피연산자 정보로 구성한다. 0주소 명령은 스택 top을 암시적으로 이용, 1주소 명령은 누산기 등 한 피연산자를 암시적으로 이용한다. 주소 수가 적으면 명령 길이를 줄일 수 있지만 필요한 명령 수는 증가할 수 있다. 0주소 명령의 대표 구조는 ___이다.~스택~누산기
interrupt~인터럽트 발생과 처리~인터럽트|Interrupt|수퍼바이저 콜|Supervisor Call|정전|입출력 완료|트랩|Trap|software interrupt|hardware interrupt~인터럽트는 CPU의 정상 실행 흐름을 중단하고 이벤트를 처리하도록 하는 기능이다. 입출력 완료·전원 장애·예외·프로그램 요청 등으로 발생한다. 현재 상태와 복귀 주소를 보존한 후 서비스 루틴으로 이동하여 처리 후 복귀한다. 복귀 주소 보관이 필요한 레지스터는 ___이다.~PC~MAR
priority~인터럽트 우선순위와 버스 중재~우선.?순위|Priority|데이지.?체인|daisy chain|폴링|polling|중재|arbitration|버스.?요청|회전 우선~폴링은 CPU가 요청 장치를 순서대로 검사하는 소프트웨어 방식, 데이지 체인은 직렬 연결된 하드웨어 우선순위 방식, 병렬 우선순위는 논리 회로를 사용한다. 회전 우선순위는 서비스 후 우선순위를 순환한다. 소프트웨어가 요청을 순회 검사하는 방식은 ___이다.~폴링~데이지 체인
io~입출력 방식과 DMA·채널~입.?출력|I/O|DMA|Direct Memory Access|채널|Channel|handshaking|핸드셰이킹|cycle stealing|사이클 스틸링|입출력 프로세서~프로그램 I/O는 CPU가 직접 상태 확인과 전송, 인터럽트 I/O는 완료 신호를 처리, DMA는 CPU 초기 설정 후 메모리와 장치 간 직접 전송한다. 채널 I/O는 전용 I/O 프로세서가 별도 명령을 실행한다. 메모리와 장치 사이 직접 데이터 전송 방식은 ___이다.~DMA~폴링
memory~메모리 계층과 속도~기억.?장치|메모리|Memory|기억 용량|계층구조|보조 기억|주기억|RAM|ROM|BIOS~레지스터→캐시→주기억장치→보조기억장치 순으로 일반적으로 속도와 비트당 비용은 감소하고 용량은 증가한다. RAM은 일반적으로 읽기·쓰기 가능하고 휘발성이며 ROM 계열은 비휘발성이다. BIOS는 전통적으로 ROM 계열에 저장한다. 주기억보다 CPU에 가까운 고속 소형 저장장치는 ___이다.~캐시~보조 기억장치
ram~SRAM·DRAM·ROM 종류~DRAM|SRAM|RAM|ROM|EPROM|EEPROM|PROM|Flash|리프레시|refresh|콘덴서|capacitor|쌍안정~SRAM은 플립플롭 기반으로 빠르며 리프레시가 필요 없고 DRAM은 커패시터 전하 기반으로 고집적·저가이나 리프레시가 필요하다. PROM은 1회 기록, EPROM은 자외선, EEPROM은 전기적으로 소거·기록한다. 주기적으로 내용 재충전이 필요한 것은 ___이다.~DRAM~SRAM
cache~캐시와 평균 접근 시간~캐시|Cache|적중률|Hit Ratio|miss ratio|write through|write back|직접 매핑|연관 매핑|세트 연관|locality|지역성~캐시는 시간·공간 지역성을 사용하며 직접 매핑·완전 연관·세트 연관 방식 등이 있다. 순차 접근 모델에서 평균 접근 시간은 캐시 접근 시간+미스율×추가 메모리 접근 시간이며, 문제가 적중·미스 각각 전체 시간을 주면 확률 가중평균을 적용한다. 적중률이 높을수록 평균 접근 시간은 감소한다. 최근 참조 데이터를 다시 참조하는 성질은 ___이다.~시간 지역성~공간 지역성
virtual~가상기억과 주소 변환~가상.?기억|Virtual Memory|페이지|page fault|페이징|세그먼트|세그먼테이션|TLB|접근 페이지|스래싱~가상기억은 보조기억 공간을 이용해 큰 논리 주소 공간을 제공한다. 페이징은 고정 크기 페이지, 세그먼테이션은 논리 단위 가변 크기 구간이다. TLB는 주소 변환 정보를 캐시한다. 필요한 페이지가 주기억에 없을 때는 ___가 발생한다.~페이지 폴트~캐시 적중
interleave~메모리 인터리빙과 연관 기억~인터리빙|Interleaving|연관.?기억|결합.?기억|Associative|CAM|마스크 레지스터|일치 지시기~인터리빙은 기억장치를 여러 모듈로 구성하여 교대로 접근해 대역폭을 높이는 방식이다. 연관 기억은 주소 대신 내용의 비교로 검색하며 검색 데이터·마스크·일치 표시를 이용한다. 내용을 사용해 검색하는 기억장치는 ___이다.~연관 기억장치~순차 기억장치
capacity~기억장치 용량과 주소 비트~주소선|주소 ?비트|주소 ?하나|워드|word|MBR|MAR|byte|바이트|기억 용량|기억장치.*용량|K ?word|K ?byte~주소 가능한 단위가 2^n개라면 n개의 주소 비트가 필요하다. 워드가 16비트이고 워드 수가 1024이면 워드 주소 MAR 및 PC는 10비트, 데이터 MBR은 16비트이다. 1MiB 바이트 주소는 20비트이다. 1,024개 주소를 표현하는 비트 수는 ___이다.~10~16
errorcode~오류 검출·정정 코드~오류.?검출|오류.?정정|Parity|패리티|Hamming|해밍|CRC|Biquinary|2.out.of.5|3.out.of.5|Excess.3|Excess-3|그레이|Gray Code|코드 거리~패리티는 홀수 개 비트 오류 검출, 해밍 코드는 기본적으로 1비트 오류 정정을 제공하며 2^r≥m+r+1 검사용 비트 조건을 이용한다. CRC는 다항식 나눗셈의 나머지로 검사한다. 인접 값이 한 비트 차이가 나는 코드는 그레이 코드이다. 대표적 단일 비트 오류 정정 코드는 ___이다.~해밍 코드~단순 패리티
code~문자·숫자 코드와 데이터 단위~ASCII|EBCDIC|BCD|코드|UNICODE|유니코드|Biquinary|Excess.3|Gray Code|그레이 코드|문자 코드~ASCII 기본 코드는 7비트, EBCDIC는 8비트 문자 코드, BCD는 10진 숫자 하나를 4비트로 기록한다. 그레이 코드는 인접 값의 비트가 하나만 바뀐다. Excess-3 코드에서는 10진 숫자에 3을 더해 4비트로 나타낸다. 인접 코드가 1비트만 달라지는 방식은 ___이다.~그레이 코드~BCD
bus~버스와 컴퓨터 구조~버스|Bus|데이터.?버스|주소.?버스|제어.?버스|시스템 버스|전송선|공통 버스~주소 버스는 대상 주소, 데이터 버스는 데이터, 제어 버스는 읽기·쓰기·중재·인터럽트 등 제어신호를 전달한다. 버스 폭은 동시에 전송 가능한 비트 수에 영향을 준다. 접근 위치를 지정하는 선은 ___이다.~주소 버스~데이터 버스
parallel~병렬 컴퓨터와 파이프라인~병렬.?처리|Pipeline|파이프라인|SISD|SIMD|MISD|MIMD|RISC|CISC|다중 프로세서|멀티프로세서|벡터 프로세서~Flynn 분류는 명령 스트림과 데이터 스트림 개수에 따른 SISD·SIMD·MISD·MIMD이다. 파이프라인은 명령 처리 단계를 겹쳐 처리량을 높인다. RISC는 단순화 명령 및 효율적 파이프라인, CISC는 복잡한 명령 집합이 특징이다. 하나의 명령으로 여러 데이터를 처리하는 구조는 ___이다.~SIMD~MIMD
disk~보조 기억장치 및 디스크 접근~자기.?테이프|자기.?디스크|자기.?드럼|하드.?디스크|광디스크|SSD|disk|트랙|섹터|실린더|회전 지연|탐색 시간|접근 시간|전송 시간|보조 기억~자기테이프는 순차 접근 및 장기 보관, 디스크는 직접 접근을 제공한다. HDD 접근시간은 탐색시간+회전지연+전송시간이며 SSD는 기계적 탐색·회전이 필요 없다. 여러 면의 같은 위치 트랙 집합은 실린더이다. HDD에서 헤드를 트랙으로 이동시키는 시간은 ___이다.~탐색시간~전송시간
timing~컴퓨터 성능과 클록~클록|Clock|클럭|clock|MIPS|FLOPS|실행 시간|처리 속도|처리 시간|사이클 시간|MHz|GHz|CPI~CPU 실행시간은 명령어 수×평균 CPI×클록 주기이다. 클록 주기는 주파수의 역수이고 MIPS는 초당 백만 명령, FLOPS는 초당 부동소수점 연산 수이다. 서로 다른 명령 집합의 MIPS 비교는 성능을 직접 보장하지 않는다. 클록 주기는 클록 주파수의 ___이다.~역수~제곱
debug~디버깅과 프로그램 실행~디버깅|debugging|덤프|dump|트레이서|tracer|재진입|re-entrancy|reentrant|재입력|스왑|swapping~디버깅은 오류 원인 찾기 및 수정이다. 덤프는 기억 내용 표시, 트레이스는 실행 흐름 추적이며 스왑은 메모리·보조기억 교환이다. 재진입 코드는 실행 상태를 분리하고 공유 코드가 수정되지 않도록 설계하여 중첩 호출 가능하게 한다. 실행 경로를 추적하는 도구는 ___이다.~트레이서~스왑
`,2);

function addRows(rows, number, bits, item, invalid) {
  rows.push([number,bits,item.topic,item.body,'','','summary']);
  if(!invalid && item.answer && item.other) rows.push([number,bits,item.topic,item.prompt,item.answer,item.other]);
}

export function reviewInformationEngineerDatabase(papers) {
  const rows = {}, unresolved = [], audits = [];
  for (const paper of papers) {
    const old = paper.exam_id.startsWith('j4');
    const out=rows[paper.exam_id]=[];
    for (const q of paper.questions.filter(q => old ? q.number<=40 : q.number>=41 && q.number<=60)) {
      const id=paper.exam_id+':'+q.number;
      const section=old && q.number>=21 ? 2 : 1;
      const fields=[[0,norm(q.text)],...q.choices.map(c=>[c.number+1,norm(c.text)])];
      const invalid=informationEngineerDatabaseInvalid.has(id)||/문제\s*(?:복원\s*)?오류|오류 신고|복수\s*정답|모두\s*정답|정답이 두 개|정답 없음|그림파일이 없습니다/.test(q.text??'');
      if(invalid)informationEngineerDatabaseInvalid.add(id);
      const src=figures.get(id);
      let found=[];
      if(src){
        const topic=bank.find(b=>b.key===src.key)?.topic??src.key;
        const correct=q.choices.find(c=>c.number===q.correct_answer);
        const bits=[0,...(q.images?.length?[1]:[]),...q.choices.map(c=>c.number+1)];
        found.push([q.number,bits,topic,src.body,'','','summary']);
        if(q.images?.length||correct?.images?.length)informationEngineerDatabaseFigures.add(id);
      }
      const manual=direct.get(id);
      if(manual){
        const item=bank.find(b=>b.key===manual);
        if(!item)throw new Error('unknown topic '+manual);
        const bits=[0,...(src&&q.images?.length?[1]:[]),...q.choices.map(c=>c.number+1)];
        addRows(found,q.number,bits,item,invalid);
      }
      if(old){
        for(const item of bank.filter(b=>b.section===section)){
          const bits=fields.filter(([,v])=>v&&item.pattern.test(v)).map(([b])=>b);
          if(bits.length)addRows(found,q.number,bits,item,invalid);
        }
      }
      if(!found.length)unresolved.push(id);
      out.push(...found);
      const covered=new Set(found.flatMap(r=>r[1]));
      audits.push({id,number:q.number,covered:[...covered],missing:fields.filter(([,v])=>v).map(([bit])=>bit).filter(bit=>!covered.has(bit)),images:(q.images?.length??0)+q.choices.reduce((n,c)=>n+(c.images?.length??0),0)});
    }
  }
  return {rows,unresolved,audits};
}
add(String.raw`
dbproperties~데이터베이스 정의와 특성~데이터베이스.{0,10}(특성|정의|등장)|실시간 접근성|동시 공용|동시 공유|내용에 의한 참조|주소에 의한 참조|Continuous Evolution|Content Reference|Concurrent Sharing|Integrated Data|Operational Data|Shared Data|Stored Data|Time Accessibility|계속적인 변화~데이터베이스는 통합·저장·운영·공유 데이터이다. 특성은 실시간 접근성, 계속 변화성, 동시 공유성, 내용에 의한 참조이다. 데이터 값에 따른 검색이 가능하며 물리 주소 종속·과잉 중복을 줄인다. 데이터 값으로 검색하는 성질은 ___이다.~내용에 의한 참조~주소에 의한 참조
null~SQL NULL과 미정의 값~널\s*\(null\)|널\s*\(NULL\)|null\s*값|공백이나 0|정보 부재~NULL은 알려지지 않았거나 존재하지 않는 값이며 공백 문자열 및 숫자 0과 구분한다. NULL 판정은 IS NULL 또는 IS NOT NULL을 사용한다. 미정의 값을 뜻하는 것은 ___이다.~NULL~ZERO
hadoop~하둡과 분산 데이터 처리~Hadoop|하둡|HDFS|MapReduce|빅데이터 분산~Hadoop은 범용 서버를 활용한 대용량 데이터의 분산 저장 및 병렬 처리 오픈소스 프레임워크이다. HDFS는 분산 파일 시스템이며 MapReduce는 처리 모델이다. 범용 서버 기반 분산 저장·처리 생태계는 ___이다.~Hadoop~SQLite
modelpurpose~데이터 모델과 관계 표현~데이터\s*모델|datamodel|data model|현실 세계|관계의 표현 방법|many to many|1:n 관계|m:n 관계~데이터 모델은 현실 개체·속성·관계를 데이터베이스 구조에 표현하기 위한 추상화 도구이다. 개념 모델은 현실 개체와 관계, 논리 모델은 특정 자료 모델의 구조로 표현한다. 계층형은 트리의 1:N 관계가 중심이며 망형과 관계형은 다대다 표현도 가능하다. 개체 사이 다대다 관계를 뜻하는 것은 ___이다.~M:N~1:1
dbcycle~데이터베이스 설계와 생명주기~데이터베이스.*설계|요구조건.?분석|요구분석|개념설계|논리설계|물리설계|요구설계|생명.?주기~요구조건 분석→개념 설계→논리 설계→물리 설계→구현 순서이다. 운영 및 감시·개선은 구현 이후이다. ERD로 표현한 개념 설계 다음 단계는 ___이다.~논리 설계~물리 설계
`,1);
add(String.raw`
bool~불 함수와 논리식 간소화~불\s*(함수|대수|식)|불대수|부울식|불함수|논리연산|논리 연산|EX.OR|\bF\s*\(|부울|최소항|최대항|출력 Y|출력 X|무관 조건|결선 게이트~불 대수에서 A+AB=A, A+A'B=A+B, (A+B)(A+C)=A+BC, A(A'+B)=AB이다. 최소항은 모든 변수를 포함하는 곱항이고 카르노 지도에서는 2의 거듭제곱 크기로 인접 1을 묶어 공통 변수를 추출한다. 무관 조건은 간소화에 유리할 경우 선택한다. A+B'C는 최소항 번호 (1,4,5,6,7)의 합이다. A+AB의 간소화 결과는 ___이다.~A~B
overflow~부호 수의 오버플로~over.?flow|오버플로|부호를 포함하여|부호비트|부호 비트~n비트 2의 보수 부호 수는 -2^(n-1)부터 2^(n-1)-1까지 표현한다. 두 양수 합이 음수 또는 두 음수 합이 양수이면 부호 오버플로가 발생한다. 6비트에서 14+18=32는 범위 -32~31을 벗어난다. 6비트 부호 수의 최댓값은 ___이다.~31~32
digitalic~논리 소자 계열 및 팬아웃~디지털 IC|전달지연|전파 지연|전력 소모|fan.out|팬 아웃|ECL|TTL|CMOS|MOS|Open Collector~디지털 논리 소자는 전파 지연, 전력 소비, 팬아웃·잡음 여유 등으로 평가한다. 고전적 교재에서는 ECL이 빠르고 TTL, CMOS, MOS 순으로 비교하지만 실제 현대 제품은 공정과 세대에 따라 다르다. 팬아웃은 한 출력이 구동 가능한 표준 부하 수이다. 출력 구동 능력의 지표는 ___이다.~팬아웃~클록 주기
bits~정보 표현과 연산 코드 비트 수~서로 다른.*정보|몇.*비트.*필요|OP.Code|op code|op-code|연산자의 종류|연산자\(op code\)|명령어는 몇 개~N개 상태를 구별하는 최소 비트 수는 ceil(log2 N)이다. 17 또는 19개 상태에는 5비트, opcode가 4비트라면 16가지 연산, 6비트라면 64가지 연산이 가능하다. 4비트 연산 부호로 표현할 수 있는 명령의 개수는 ___이다.~16~15
arith~직렬·병렬 연산 및 데이터 처리~연산 방식|직렬 연산|병렬 연산|연산속도|데이터 처리 명령어|데이터 처리 명령|연산자들이 가져야|Von Neuman|폰 노이만|컴퓨터에서 사용하는 명령어~직렬 연산은 한 비트씩 수행해 회로가 간단하고 병렬 연산은 여러 비트를 동시에 처리하여 회로가 복잡할 수 있다. 명령의 기능은 연산·데이터 전달·제어 등의 범주로 분류한다. 동일 환경의 단순 산술에서는 덧셈이 일반적으로 나눗셈보다 빠르다. 여러 비트를 동시에 연산하는 방식은 ___이다.~병렬 연산~직렬 연산
addressdesign~주소 공간과 주소 표현~주소 설계|주소 공간|약식 주소|완전 주소|생략 주소|zero.address|one.address|two.address|three.address~주소 체계는 효율적인 주소 표현과 주소 공간-기억 공간 분리 및 성능을 고려한다. 계산으로 유효주소를 구하는 방식은 구 교재에서 약식 주소로 분류한다. 완전 주소는 주소를 직접 나타내고 생략 주소는 암시적 위치를 이용한다. 주소 공간과 실제 기억 공간이 반드시 일치할 필요는 없다.
recursion~재귀호출·서브루틴·매크로~재귀호출|recursive call|리커션|Recursion|매크로|Macro|부프로그램|부 프로그램|서브루틴|subroutine~재귀 호출은 루틴이 자기 자신을 다시 호출하는 방식이며 종료 조건과 호출 프레임 관리가 중요하다. 서브루틴은 분기하여 실행 후 복귀하고 매크로는 호출 위치에 코드가 확장된다. 공통점은 반복 코드를 재사용하는 것이다. 코드가 실행 전 호출 위치에 삽입되는 방식은 ___이다.~매크로~서브루틴
language~언어 번역기와 컴파일러~인터프리터|interpreter|Compiler|컴파일러|고급 언어|High.Level Language|BASIC|FORTRAN|PASCAL|로더|Loader|링킹|재배치|할당\(Allocation\)~컴파일러는 고급 언어를 목적 코드로 번역하고 인터프리터는 프로그램을 읽어 실행한다. 어셈블러는 어셈블리어를 기계어로 번역하며 로더는 할당·연결·재배치·적재를 수행한다. 전통 BASIC은 인터프리터 실행 예로 등장하지만 구현마다 다를 수 있다. 프로그램을 번역하며 실행하는 방식은 ___이다.~인터프리터~어셈블러
multiprocess~다중 처리기와 벡터 계산~다중.?처리기|다중.?프로세서|벡터 처리기|systolic|다중처리|멀티프로세서~다중 처리기는 작업 병렬화에 의해 성능·가용성·신뢰성·확장성을 개선한다. 벡터 처리에 적합한 시스톨릭 구조는 규칙적인 연산기 배열의 데이터 흐름을 사용한다. 여러 프로세서를 사용하는 목적은 처리 속도 향상과 자원 활용이며 성능은 통신·동기화 비용에도 좌우된다.
cloud~클라우드 서비스 모델~클라우드|cloud computing|PaaS|IaaS|SaaS~IaaS는 가상 컴퓨팅·네트워크·스토리지 인프라, PaaS는 애플리케이션 개발·실행 플랫폼, SaaS는 완성된 소프트웨어를 서비스로 제공한다. 서버·스토리지 같은 기반 자원의 서비스 유형은 ___이다.~IaaS~PaaS
printer~출력장치 및 통신 전송~프린터|printer|인쇄 장치|인쇄기|dot matrix|print wheel|Bearer 속도|통신 속도|Simplex|Half.duplex|Full.duplex|변조 속도|데이터 신호 속도~도트매트릭스 프린터는 점으로 문자를 표현한다. 단방향(simplex)은 한 방향, 반이중은 번갈아 양방향, 전이중은 동시에 양방향 전송한다. bps는 초당 비트, baud는 초당 심볼 수이다. 양 방향 동시 전송은 ___이다.~전이중~반이중
diskarray~디스크 배열과 신뢰성~디스크 배열|RAID|스트라이핑|미러링|disk array~디스크 배열은 스트라이핑을 통해 처리량·용량을 개선할 수 있지만 RAID 0처럼 중복성이 없으면 신뢰성이 증가하지 않는다. RAID 1은 미러링, RAID 5는 분산 패리티를 이용한다. 데이터 복제 방식으로 가용성을 높이는 RAID 수준은 ___이다.~RAID 1~RAID 0
`,2);
const byNumber = new Map();
function linkOld(ids,key){for(const id of ids.split(' '))direct.set('j4'+id,key);}
linkOld('20180919:17','null');
linkOld('20190804:8','subquery');
linkOld('20190303:20','hadoop');
linkOld('20180428:10 20150308:1 20080302:5 20010304:15','cascade');
linkOld('20170305:2','join');
linkOld('20160821:14','where');
linkOld('20160306:6 20140302:16 20130818:4 20130818:14 20130602:12 20120826:13 20120520:3 20110821:17 20100905:19 20100509:15 20090510:11 20080907:20','dbproperties');
linkOld('20160306:39','cycle');
linkOld('20140525:13 20050529:5','notation');
linkOld('20130602:14 20050529:11 20030831:19','dbcycle');
linkOld('20120826:8 20070304:4 20030316:8 20010603:14','linear');
linkOld('20040905:5','modelpurpose');
linkOld('20050904:9 20030831:14','complement');
linkOld('20030316:10 20020526:14 20010304:6','subquery');
linkOld('20030316:12','schema');
linkOld('20010304:14','fd');
linkOld('20170305:33 20150816:35','bits');
linkOld('20170826:33 20120304:35 20050904:34 20020908:38 20020310:34','instruction');
linkOld('20150308:21 20130310:23 20120826:34 20120520:26 20110320:29 20080907:29 20080302:21 20070902:24 20070513:36 20050904:28 20050529:27 20030316:36 20020526:30 20020908:27 20020526:25','bool');
linkOld('20130602:29','overflow');
linkOld('20140302:37 20100307:21 20060910:22 20040523:39','micro');
linkOld('20160821:32','adder');
linkOld('20170826:26','num');
linkOld('20140302:40 20070902:25','micro');
linkOld('20120826:3','queue');
linkOld('20080511:22','memory');
linkOld('20050320:5','dist');
linkOld('20040307:7','storage');
figure('j420170826:26','num','+375의 팩 10진 표현은 3개 숫자와 부호를 니블 4개(16비트)에 저장한다. 언팩은 숫자 하나당 1바이트(24비트)를 사용하므로 8비트가 절약된다.');
figure('j420120826:3','queue','운영체제 작업 스케줄링에는 먼저 들어온 작업을 먼저 처리하는 큐가 이용된다. 부프로그램 복귀 주소 저장과 재귀 호출 순서는 스택을 이용한다.');
figure('j420140302:40','micro','마이크로 명령은 수평형(제어 비트 직접 지정), 수직형(인코딩된 명령), 나노 명령 등으로 나뉜다. 제어 마이크로 명령은 이 분류의 형식 명칭이 아니다.');
figure('j420070902:25','micro','수평 마이크로 명령, 수직 마이크로 명령 및 나노 명령이 형식 분류에 해당한다. 제어 마이크로 명령은 해당 형식 분류에 속하지 않는다.');
figure('j420050320:5','dist','분산 시스템의 이점은 지역 자치성과 용량 확장, 신뢰성·가용성이다. 여러 사이트를 관리하는 소프트웨어는 복잡해질 수 있어 개발 비용 절감을 일반적인 장점으로 볼 수 없다.');

linkOld('20180819:18 20070304:7','dml');
linkOld('20050320:4','dbproperties');
add(String.raw`
encryption~공개키와 대칭키 암호화~암호화|공중키|공개키|public.key|Encryption|DES~공개키 암호 방식은 암호화 키와 복호화 키가 다르며, 비밀키 방식은 두 연산에 공통 비밀키를 사용한다. 누구나 공개된 키로 암호화하고 개인키 소유자가 복호화하는 방식은 ___이다.~공개키 암호~대칭키 암호
`,1);
linkOld('20020526:2 20020310:8','encryption');
figure('j420180819:18','dml','UPDATE 테이블 SET 열=값 WHERE 조건 형식에서 값 대입 절은 SET이다.');
figure('j420070304:7','dml','UPDATE 테이블 SET 열=값 WHERE 조건 형식에서 값 대입 절은 SET이다.');
function oldFigure(ids,key,body){for(const id of ids.split(' '))figure('j4'+id,key,body);}
oldFigure('20190804:3','schema','그림의 저장 장치 관점에서 설명한 저장 구조와 접근 방법은 내부 스키마이다. 전체 데이터베이스의 논리 구조는 개념 스키마이며 사용자별 관점은 외부 스키마이다.');
oldFigure('20190804:9','algebra','관계대수는 프로젝트 속성 A가 SELECT, 두 릴레이션 r1과 r2의 곱이 FROM r1,r2, 선택 조건 P가 WHERE P로 대응한다. SELECT A FROM r1,r2 WHERE P;');
oldFigure('20190804:11','notation','괄호 안 A+B를 AB+로 표현하고 D×E를 DE*로 표현한다. 곱셈이 덧셈에 우선하므로 전체 후위 결과는 AB+C*DE++이다.');
oldFigure('20190804:12','stack','스택에서 TOP이 비어 있는 상태에서 삭제하면 언더플로가 발생한다. 삭제 가능하면 TOP 항목을 반환하고 TOP을 1 감소시킨다.');
oldFigure('20190804:20 20180428:6','tree','트리 차수는 각 노드의 자식 수 중 최댓값이다. 해당 그림에서 가장 자식이 많은 노드는 3개를 가진다.');
oldFigure('20190804:21','num','-456의 팩 10진형은 4, 5, 6과 음수 부호 니블 D를 저장한다. 비트열은 0100 0101 0110 1101이다.');
oldFigure('20190804:29','micro','제시된 레지스터 전송에서 누산기의 내용을 기억장치로 전송하므로 Store 동작이다. Load는 기억장치 값을 누산기로 가져오는 반대 과정이다.');
oldFigure('20190427:2','tree','터미널 노드는 자식이 없는 리프 노드이다. 그림에서 자식이 없는 노드는 총 4개이다.');
oldFigure('20190427:4','sort','선택 정렬 3회전은 앞에서부터 오름차순으로 가장 작은 세 원소를 확정한다. 제시된 자료의 결과는 3,4,7,9,8이다.');
oldFigure('20190427:8','traverse','전위 순회는 각 부분 트리에서 루트→왼쪽→오른쪽의 순서로 읽는다. 그림의 연산 트리를 이 순서로 읽으면 +**/ABCDE이다.');
oldFigure('20190427:9','graph','깊이 우선 탐색은 현재 정점에서 아직 방문하지 않은 인접 정점으로 재귀 이동하고 막히면 되돌아온다. 그림에서 A부터 주어진 순서로 방문하면 ABEFGCD이다.');
oldFigure('20190427:12','aggregate','표의 학생별 점수 평균은 성명으로 그룹화한 뒤 AVG(점수)를 계산한다. SELECT 성명, AVG(점수) FROM 성적 GROUP BY 성명; ORDER BY는 정렬만 수행한다.');
oldFigure('20190427:16','distinct','전체 학과 학생 수는 50+30+50=130명이다. SELECT DEPT는 중복을 포함해 130행, SELECT DISTINCT DEPT는 서로 다른 학과 3행을 반환한다.');
oldFigure('20190303:2','degree','그림의 관계 표는 4개 속성(차수 4)과 3개 튜플(카디널리티 3)로 이루어진다.');
oldFigure('20190303:10','traverse','후위 순회는 왼쪽→오른쪽→루트 순이다. 그림의 트리 결과는 D B E F C A이다.');
oldFigure('20190303:16','sort','버블 정렬 1회전은 인접 값을 비교하여 큰 값 9를 맨 끝으로 이동한다. 결과는 6,7,3,5,9이다.');
oldFigure('20190303:20','hadoop','제시된 정의는 대용량 데이터를 여러 시스템에 분산 저장하고 처리하는 Hadoop이다. SQLite는 단일 파일 기반 관계형 DB이다.');
oldFigure('20180819:7 20180428:17','notation','후위 표기식은 피연산자를 스택에 넣고 연산자를 만나면 두 값을 꺼내 계산한 뒤 다시 넣는다. 제시된 연산식의 최종 결과는 42이다.');
oldFigure('20180819:10','stack','그림의 삽입과 삭제가 동일한 끝에서 수행되는 구조는 Stack이다. Queue는 한 끝에서 삽입하고 반대 끝에서 삭제한다.');
oldFigure('20180819:13','one','제시된 정의는 모든 속성의 값이 원자적이라는 조건으로 제1정규형이다.');
oldFigure('20180819:14','where','공급자명이 어느 위치에든 신을 포함하는 문자열은 LIKE의 %신% 패턴으로 찾는다. 대%는 대로 시작하는 문자열이다.');
oldFigure('20180819:15','tree','그림의 트리에서 한 노드의 자식 수 최댓값은 3이므로 트리 차수는 3이다.');
oldFigure('20180819:19 20180304:2','sort','버블 정렬은 인접한 두 자료를 비교해 순서를 교환하며 회전마다 확정 범위가 늘어난다.');
oldFigure('20180819:25','instruction','오퍼랜드 필드 없이 연산 코드만 사용하는 명령은 스택 기반 0주소 명령이다.');
oldFigure('20180819:34','reg','두 레지스터 값을 빼서 결과가 0이면 Zero 플래그를 설정한다. 같음 비교는 Overflow나 Carry가 아니라 Zero 여부로 판단한다.');
oldFigure('20180428:2','sort','두 번째 버블 정렬 회전의 결과는 6,3,5,7,9이다. 각 회전에서 현재 구간의 큰 값이 끝에 확정된다.');
oldFigure('20180428:8','key','제시된 조건은 유일성을 갖는 키로 최소성이 요구되지 않는 슈퍼키이다.');
oldFigure('20180428:10','cascade','DROP 명령에서 CASCADE는 종속 객체도 함께 제거한다. RESTRICT는 종속 객체가 존재하면 삭제를 제한한다.');
oldFigure('20180428:16','dcl','Park에게 테이블 A의 갱신 권한을 부여하는 기본 문장은 GRANT UPDATE ON A TO Park이다.');
oldFigure('20180428:19','traverse','중위 순회는 왼쪽→루트→오른쪽 순서이다. 그림의 노드를 이 순서로 읽으면 D B A E C F이다.');
oldFigure('20180304:2','where','점수 BETWEEN 90 AND 95는 양 끝 90,95를 포함한다. 점수>=90 AND 점수<=95와 같다.');
oldFigure('20180304:5','schema','제시된 설명은 저장 구조를 나타내는 내부 스키마이다. 개념 스키마는 전체 논리 구조이다.');
oldFigure('20180304:7','notation','연산자가 앞에 있는 전위식을 대응되는 피연산자 뒤에 배치하면 A B C + * D / E -가 된다.');
oldFigure('20180304:8','acid','제시된 설명은 완료된 트랜잭션이 데이터베이스의 일관성 제약을 유지한다는 일관성이다.');
oldFigure('20180304:21','float','부호·지수·가수부로 소수점 위치를 조절하는 데이터 표현은 부동소수점 형식이다.');
oldFigure('20180304:22','micro','ADD 수행에서 메모리 피연산자를 MBR로 가져온 다음 누산기와 더하여 누산기로 저장한다. AC ← AC + MBR.');
oldFigure('20180304:33','capacity','N개 대상을 구별하려면 2^n≥N을 만족하는 최소 정수 n이 필요하다. 따라서 올림(log₂N)을 사용한다.');
oldFigure('20170826:8','schema','제시된 데이터 구조와 제약의 기술은 스키마이다. 데이터 사전은 스키마 등 메타데이터를 관리하는 정보 집합이다.');
oldFigure('20170826:12','traverse','전위 순회는 루트에서 시작해 왼쪽 부분 트리를 모두 방문한 뒤 오른쪽 부분 트리로 진행한다. 그림에서 다섯 번째 방문 노드는 E이다.');
informationEngineerDatabaseInvalid.add('j420170305:2');
informationEngineerDatabaseInvalid.add('j420170305:15');
informationEngineerDatabaseInvalid.add('j420150816:25');
oldFigure('20180428:6','tree','트리 차수는 각 노드의 자식 수 중 최댓값이다. 해당 그림의 최댓값은 2이다.');
oldFigure('20180819:19','sort','버블 정렬 3회전에서 인접 자료의 대소관계를 비교해 교환한다. 제시된 자료의 결과는 3,5,6,7,9이다.');
