import fs from "node:fs";
import { reviewed } from "./reviewed-pools.mjs";
import { civilVisualReviewed } from "./civil-visual-reviewed.mjs";
import { civilHistoryDirect } from "./civil-history-direct.mjs";
import { civilForestryDirect } from "./civil-forestry-review.mjs";
import { civilEducationDirect } from "./civil-education-review.mjs";
import { civilSocialDirect } from "./civil-social-review.mjs";
import { civilLibraryDirect } from "./civil-library-review.mjs";
import { civilAdminDirect } from "./civil-admin-review.mjs";
import { civilFinanceDirect } from "./civil-finance-review.mjs";
import { civilCustomsDirect } from "./civil-customs-review.mjs";
import { civilMiscDirect } from "./civil-misc-review.mjs";
import { civilPublicLawDirect } from "./civil-public-law-review.mjs";
import { civilPoliceDirect } from "./civil-police-review.mjs";
import { civilFireExtraDirect } from "./civil-fire-extra.mjs";
import { civilCriminalProcedureExtraDirect, civilCriminalProcedureExtraVisual } from "./civil-criminal-procedure-extra.mjs";
import { civilWelfareExtraDirect, civilWelfareExtraVisual } from "./civil-welfare-extra.mjs";
import { civilInvestigationExtraDirect, civilInvestigationExtraVisual } from "./civil-investigation-extra.mjs";
import { civilTaxScienceDirect, civilTaxScienceVisual } from "./civil-tax-science-review.mjs";
import { civilHistoryVisual } from "./civil-history-visual.mjs";
import { civilLanguageVisual } from "./civil-language-visual.mjs";
import { civilLanguageDirect } from "./civil-language-review.mjs";
import * as engineering from "./civil-engineering-review.mjs";
import * as science from "./civil-science-review.mjs";
import * as lawSocial from "./civil-law-social-review.mjs";
const pools = JSON.parse(fs.readFileSync("lib/pool-index.json", "utf8"));
const totals = JSON.parse(
  fs.readFileSync(".exam-sources/pool-audit.json", "utf8"),
);
const count = (x) => x.toLocaleString("ko-KR");
const allReviewed = {...reviewed};
for (const source of [civilVisualReviewed,civilHistoryVisual,civilHistoryDirect,civilForestryDirect,civilEducationDirect,civilSocialDirect,civilLibraryDirect,civilAdminDirect,civilFinanceDirect,civilCustomsDirect,civilMiscDirect,civilPublicLawDirect,civilPoliceDirect,civilFireExtraDirect,civilCriminalProcedureExtraDirect,civilCriminalProcedureExtraVisual,civilWelfareExtraDirect,civilWelfareExtraVisual,civilInvestigationExtraDirect,civilInvestigationExtraVisual,civilTaxScienceDirect,civilTaxScienceVisual,civilLanguageVisual,civilLanguageDirect,engineering.civilEngineeringVisual,engineering.civilEngineeringDirect,science.civilScienceVisual,science.civilScienceDirect,lawSocial.civilLawSocialVisual,lawSocial.civilLawSocialDirect]) for (const [id,rows] of Object.entries(source??{})) allReviewed[id]=[...(allReviewed[id]??[]),...rows];
const checked = Object.entries(allReviewed).map(([exam, rows]) => ({
  exam,
  numbers: [...new Set(rows.map((row) => row[0]))].sort((a, b) => a - b),
  cards: rows.length,
}));
const checkedCount = checked.reduce((n, exam) => n + exam.numbers.length, 0);
const contentFile = ".exam-sources/pool-content-audit.json";
const imageFile = ".exam-sources/pool-image-audit.json";
const content = fs.existsSync(contentFile)
  ? JSON.parse(fs.readFileSync(contentFile, "utf8"))
  : null;
const images = fs.existsSync(imageFile)
  ? JSON.parse(fs.readFileSync(imageFile, "utf8"))
  : null;
const lines = [
  "# 기출 기반 요약노트 점검표",
  "",
  "마지막 검사  " +
    new Date().toLocaleString("ko-KR", { timeZone: "Asia/Seoul" }) +
    " (한국 시간)",
  "",
  "시험·직렬에서 공유하는 기출은 한 묶음으로 셌다. 개념과 빈칸은 과목별 합계다.",
  "",
  "## 직접 검토한 원본",
  "",
  "직접 검토한 문항 " +
    count(checkedCount) +
    "개. 아래 회차에서 기록된 번호의 원본 지문·선지 및 필요한 이미지를 확인하고 학습 내용을 작성했다.",
  "",
  "| 회차 ID | 검토 문항 번호 | 작성한 암기 항목 |",
  "|---|---|---:|",
  ...checked.map(
    (exam) =>
      "| " +
      exam.exam +
      " | " +
      exam.numbers.join(", ") +
      " | " +
      exam.cards +
      " |",
  ),
  "",
  "## 전체 자동 생성 현황",
  "",
  "- " +
    count(totals.rounds) +
    "회, " +
    count(totals.questions) +
    "문항, 선지 " +
    count(totals.choices) +
    "개",
  "- 한 개 이상 개념과 연결된 문항 " +
    count(totals.linked) +
    "개, 미분류 " +
    count(totals.questions - totals.linked) +
    "개",
  "- 개념 " +
    count(totals.concepts) +
    "개, 요약 문장 " + count(totals.cards) + "개, 빈칸 " +
    count(totals.drills ?? totals.cards) +
    "개, 그중 2지선다 " +
    count(totals.duo) +
    "개",
  "- 이미지 " +
    count(totals.images) +
    "건 중 문자 인식 결과가 있는 자료 " +
    count(totals.ocr) +
    "건. 같은 이미지가 여러 번 나오면 사용 위치별로 센다.",
  "",
  "문항 수는 개념별로 회차와 문항 번호의 중복을 제거했다. 발문·지문·선지에 등장한 개념과 풀이에 쓰는 개념을 포함한다. 문자 인식 결과는 연결 단서로만 사용한다. 이미지 미판독에는 처리 대기, 수식·그림과 인식 실패가 포함된다.",
  "",
  "자동 검사는 문항 번호, 출처, 선지 수, 중복 및 연결·미분류 합계를 확인한다. 자동 추출한 문장의 의미, 과거 법령과 현행 기준의 차이, 그림 속 수식의 정확성을 보증하지 않는다.",
  ...(content
    ? [
        "",
        "## 암기 항목 원본 대조",
        "",
        "검사 시각 " +
          new Date(content.date).toLocaleString("ko-KR", {
            timeZone: "Asia/Seoul",
          }),
        "",
        "- 원본 선지와 문장이 일치하는 항목 " + count(content.stats.exact),
        "- 정답표와 모순되는 선지 " + count(content.stats.wrong),
        "- 동일 선지 중복으로 판단이 모호한 항목 " +
          count(content.stats.ambiguous),
        "- 이미지가 붙은 2지선다 정답 불일치 " +
          count(content.stats.imageWrong) +
          " / " +
          count(content.stats.imageOptions),
        "- 원본 이미지 경로 불일치 " + count(content.stats.missingImage),
        "- 실제 선지 위치 누락 " + count(content.stats.sourceChoiceMissing),
      ]
    : []),
  ...(images
    ? [
        "",
        "## 이미지 처리 현황",
        "",
        "검사 시각 " +
          new Date(images.date).toLocaleString("ko-KR", {
            timeZone: "Asia/Seoul",
          }),
        "",
        "- 문자 인식 결과 있음 " + count(images.totals.text),
        "- 공식 원문 텍스트 확보 " + count(images.totals.sourceText),
        "- 문자 인식 결과 없음 (도형·수식 포함) " + count(images.totals.empty),
        "- 처리 대기 또는 읽기 실패 " + count(images.totals.missing),
        "- 원본 위치 누락 " + count(images.totals.invalid),
        "",
        "문자 인식 결과가 없는 자료와 처리 대기 자료의 원본 위치는 pool-image-review.jsonl에 기록했다.",
      ]
    : []),
  "",
  "## 과목별 현황",
  "",
  "| 기출 묶음 | 회차 | 문항 | 선지 | 연결 | 미분류 | 개념 | 빈칸 | 이미지 미판독 |",
  "|---|---:|---:|---:|---:|---:|---:|---:|---:|",
];
for (const [stem, x] of Object.entries(pools).sort(([a], [b]) =>
  a.localeCompare(b, "ko"),
)) {
  lines.push(
    "| " +
      stem +
      " | " +
      [
        x.rounds,
        x.questions,
        x.choices,
        x.linked,
        x.questions - x.linked,
        x.concepts,
        x.cards,
        x.unread,
      ]
        .map(count)
        .join(" | ") +
      " |",
  );
}
fs.writeFileSync(".exam-sources/pool-report.md", lines.join("\n") + "\n");
