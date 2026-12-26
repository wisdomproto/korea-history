# 공무원·자격증 기출 기반 노트

web 폴더에서 Node 24와 설치된 tsx를 사용한다. 원본 문항, OCR 중간 파일과 보고서는 Git에서 제외한 .exam-sources에 둔다. 웹에서 읽는 파일은 lib/pool-index.json과 public/exam-pools의 과목별 압축 JSON이다.

1. `node --import tsx scripts/collect-pools.ts`로 등록된 시험의 기출을 수집한다. 같은 과목을 여러 직렬에서 공유하면 한 번만 가져온다. 완료된 묶음은 재사용한다. 회차를 추가하거나 수정했다면 해당 묶음의 캐시와 수정 회차의 cache 하위 JSON을 별도 보관한 다음 다시 수집한다.
2. `node scripts/build-pools.mjs`로 발문과 선지를 분리해 인덱스를 만든다. 공백으로 분리된 한글 표현과 조사, 객관식 선지 번호, 동일 문항 중복을 처리한다. 특정 묶음만 다시 만들 때는 스크립트 뒤에 묶음 이름을 붙인다.
3. `node scripts/audit-pools.mjs`로 전체 출처와 문항 수를 대조한다. .exam-sources/pool-report.md에서 미분류 수와 이미지 인식 현황을 확인한다.
4. 이미지가 있는 Windows 환경에서는 `node scripts/finish-pools.mjs`로 Windows OCR을 수행하고 마지막에 다시 생성·검사한다. 중단 후 같은 명령을 실행하면 완료된 이미지 파일은 재사용한다. 이미 pool-ocr.mjs가 실행 중이면 그 PID를 인수로 넘겨 처리 중에도 10분 간격으로 재생성하고 검사할 수 있다. 이 작업은 로컬 파일만 갱신한다.

발문에서 부정형과 긍정형을 구분해 정답표상 참인 선지를 선택하거나, 정답 용어와 해당 문제의 단서를 묶는다. 단순 키워드 출현은 관련 문항을 찾는 데 사용한다. OCR 문장을 정답 문장으로 복사하지 않는다. 설명이 이미지에만 있으면 원본 지문을 함께 표시한다. 절차형 문제는 pool-cues, pool-extra, pool-mechanics의 개념별 단서를 사용한다. 수집 기출을 사용한 자동 초안이므로 배포 전 미분류, 문맥 의존 선지, 법령 변경과 오인식 여부를 검토한다.
