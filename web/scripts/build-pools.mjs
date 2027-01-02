import fs from "node:fs";
import { reviewPoolStudy } from "./pool-study-review.mjs";
import * as studyPolicy from "../lib/national-study-policy.ts";
const { studyUnit } = studyPolicy.default ?? studyPolicy;
import { reviewed } from "./reviewed-pools.mjs";
import { gzipSync } from "node:zlib";
import { createHash } from "node:crypto";
import { more } from "./pool-extra.mjs";
import { mechanics } from "./pool-mechanics.mjs";
import { skills as basics } from "./pool-cues.mjs";
import { includeReviewedPapers, preserveReviewedStudy } from "./preserve-auto-study.mjs";
const national = JSON.parse(fs.readFileSync("lib/national-index.json", "utf8"));
const root = ".exam-sources/pools/",
  out = "public/exam-pools/";
const read = (p) => JSON.parse(fs.readFileSync(p, "utf8"));
const tidy = (s) => (s || "").normalize("NFC").replace(/\s+/g, " ").trim();
const norm = (s) => tidy(s).replace(/\s/g, "").toLowerCase();
const hash = (s) => createHash("sha256").update(s).digest("hex").slice(0, 16);
function title(text) {
  const match = text.match(
    /^(?:다음 중 |다음은 )?(.{2,60})(?:에 대한|에 관한|의|와 관련된|과 관련된|에 관련된|에 대해|에 관해|에 대하여|에 관하여) ?(?:설명|내용|특징|특성|기능|역할|서술|기술|장점|단점|종류|옳|맞|틀|잘못|가장|적절|옳게)/,
  );
  if (!match) return "";
  const name = match[1]
    .replace(/^(?:다음 중|다음|아래|일반적으로) */, "")
    .trim();
  return name.length >= 2 &&
    name.length <= 52 &&
    !/(다음|보기|위의|아래|밑줄|그림|[?㉠-㉿]|^이 |^각 |^것|^글$|^표$|^내용$|^자료$|^설명$|^사례$|^관련|^문장$|^지문$|^사진$|^빈칸$|^괄호$|^과정$|^조건$|^문제$|^자료 |^어느|^상황|^우리 |^가장|^주어진|^두 |^법령$|\( \)|[을를] .*하는 |[다]\. )/.test(
      name,
    )
    ? name
    : "";
}
const negative =
  /옳지 않|틀린|잘못된|맞지 않|적절하지 않|바르지 않|옳지 못|적합하지 않|잘못 설명|아닌 것|거리가 (?:가장 )?먼|아니한|관련이 없|않는 것|않은 것/;
const positive = /옳은|맞는|적절한|바른|옳게|적합한|타당한|알맞은/;
const bad = /오류|복수정답|모두 정답|문제 복원|이의제기|삭제된|정답 없음/;
const dependent =
  /㉠|ㄱ|①|ⓐ|<보기>|위의|다음|그림|아래|이 경우|사례|가정|표와|밑줄|빈칸|그 중|보기에서|<표>|\(\s*\)|모두 고|짝지|순서대로|연결|고른 것|조합|나열|고르면|설명한 것은/;
const cleanFact = (s) =>
  s.length >= 13 &&
  s.length <= 210 &&
  /[다임함됨][.。]?$/.test(s) &&
  !bad.test(s) &&
  !/[①-⑳㉠-㉿ㄱ-ㅎ]|(?:^| )이다\.?$|^해설|^(?:위 |아래|그림|이 경우|이때|그 |이는 |보기|이와|다음)|<[^>]+>|\(\s*\)|\?$/.test(
    s,
  );
function term(s) {
  return (
    s.length >= 2 &&
    s.length <= 36 &&
    /[가-힣a-zA-Z]{2}/.test(s) &&
    !/[ㄱ-ㅎ㉠-㉿①-⑳ⓐ-ⓩ:：,=→?%]|(?:없|있|한|된|하|이| 않는|된)다\.?$|[.。]$|^\d|^약 |이상$|이하$|^모두|^없음|^그림|^정답|^가장|^위의|^다음|^\(|^해당|^기타$/.test(
      s,
    )
  );
}
function conceptName(s) {
  return s.replace(/\s*\([a-zA-Z][^()]*\)$/, "").trim() || s;
}
function similar(a, b) {
  return (
    norm(a) !== norm(b) &&
    a.length <= b.length * 2.5 &&
    b.length <= a.length * 2.5 &&
    /[가-힣]/.test(a) === /[가-힣]/.test(b)
  );
}
function build(stem, papers) {
  const skills = [...basics, ...more].filter(([, name]) => {
    if (more.slice(0, 19).some((c) => c[1] === name))
      return /수학|화학|통계|물리|과학|경제학|측량|정보처리|자료해석/.test(
        stem,
      );
    if (
      /조합형 판단|조건 적용|자료 비교|자료의 충분성|근거와 추론|내용 대조|문맥 속 의미|빈칸 추론|중심 내용|문장 배열|논증 평가|필연성|진술의 모순/.test(
        name,
      )
    )
      return /psat|언어|국어|영어|사회$|자료해석|독해/.test(stem);
    if (/옴의 법칙|힘의 모멘트|평균 속력|면적 단위|부피 단위|밀도/.test(name))
      return /기사|기능|산업|기계|공학|건축|공업|화학|전기|토목|역학|물리|수학|과학|안전|임업|조경|항공|측량|기술|설비|구조|정비/.test(
        stem,
      );
    return true;
  });
  if (/물리|응용역학|구조역학|기계|건축구조|토목|전기|과학$/.test(stem))
    skills.push(...mechanics);
  if (stem.includes("한국사")) {
    const specificTerms = new Set(
      "8조법 사출도 서옥제 진대법 칠지도 장군총 천마총 우산국 정사암 화랑도 첨성대 외사정 9서당 5소경 10정 관료전 주자감 신라도 청해진 후백제 사심관 역분전 공음전 벽란도 양현고 철령위 과전법 사간원 신문고 계미자 주자소 호패법 자격루 측우기 북평관 유향소 경재소 직전법 홍문관 현량과 초충도 영정법 대동법 탕평비 속대전 균역법 한전론 장용영 세한도 척화비 운요호 별기군 영선사 보빙사 기기창 박문국 광혜원 제중원 집강소 단발령 경인선 경부선 만세보 경학사 중광단 권업회 삼림령 의민단 의열단 형평사 참의부 가갸날 근우회 국민부 미군정 진보당 호주제".split(
        " ",
      ),
    );
    const broadEvents = new Set(
      "독립운동|만세 운동|신분 해방 운동|문자 보급 운동|1차 봉기|정부 수립|서울 점령|서울 재함락|휴전 회담|남북 정상 회담|초대 대통령|관찰사·수령|성종 즉위|문종 즉위|예종 즉위|인종 즉위|숙종 즉위|태종 즉위|무왕 즉위|성왕 즉위".split(
        "|",
      ),
    );
    for (const [key, body] of read(".exam-sources/timeline.json")) {
      // A person's name, place, or common noun alone does not establish that
      // the question concerns the particular dated event in the atlas.
      if (broadEvents.has(key)) continue;
      if (
        !specificTerms.has(key) &&
        !/^(?=.{4,}$).*(?:전투|대첩|해전|조약|개혁|운동|정변|봉기|반란|사건|협약|회의|선언|조서|칙령|법령|설립|창립|창간|공포|즉위|폐지|반포|정복|건국|멸망|성립|수립|결성|회담|항쟁|참변|전쟁|함락|천도|설치|제정|시행|파견|헌법|협회|법|령)$/.test(
          key,
        )
      )
        continue;
      const rx = new RegExp(
        "(?:^|[^가-힣a-zA-Z0-9])" +
          key.split(" ").map(RegExp.escape).join("\\s*") +
          "(?=$|[^가-힣a-zA-Z0-9]|은|는|이|가|을|를|의|와|과|에|로|도|만)",
      );
      skills.push([rx, key, body, key, ""]);
    }
  }
  const subject = /행정법(?:총론)?$/.test(stem)
    ? "admin-law"
    : /행정학(?:개론)?$/.test(stem)
      ? "admin-pa"
      : /국어(?:구)?$/.test(stem)
        ? "korean"
        : /영어(?:구)?$/.test(stem)
          ? "english"
          : "";
  for (const { unit, answer, other, prompt } of national[subject] || []) {
    if (!studyUnit(subject,unit,answer,other)) continue;
    if (!prompt.includes("___") || answer.length < 2) continue;
    const termRx = new RegExp(
      "(?:^|[^가-힣a-zA-Z])" +
        answer.split(" ").map(RegExp.escape).join("\\s*") +
        "(?=$|[^가-힣a-zA-Z]|은|는|이|가|을|를|의|와|과|에|로|도|만)",
      "i",
    );
    skills.push([
      termRx,
      answer,
      prompt.replaceAll("___", answer),
      answer,
      other,
    ]);
  }
  const rows = [],
    groups = new Map(),
    dates = [],
    pics = new Map();
  let choices = 0,
    images = 0,
    ocr = 0,
    unread = 0;
  const ocrText = (p) => {
    images++;
    if (!URL.canParse(p.url)) {
      unread++;
      return "";
    }
    const name = new URL(p.url).pathname.split("/").pop();
    if (!/^[\w().-]+$/.test(name)) {
      unread++;
      return "";
    }
    if (!pics.has(name)) {
      const file = root + "ocr/" + name + ".txt";
      pics.set(
        name,
        fs.existsSync(file) ? fs.readFileSync(file, "utf8").trim() : "",
      );
    }
    const value = pics.get(name);
    if (value) ocr++;
    else unread++;
    return value;
  };
  function add(row, name, body, answer, other = "", pic = "", imageKind = "") {
    name = conceptName(name);
    // The heading may include an English translation missing from the sentence.
    // Prefer the actual Korean term when it occurs in the sentence.
    if (!other && !body.includes(answer) && body.includes(name)) answer = name;
    const key = norm(name);
    if (
      !key ||
      !body ||
      !answer ||
      norm(conceptName(answer)) === norm(conceptName(other))
    )
      return;
    let g = groups.get(key);
    if (!g) {
      g = { name, notes: [], refs: new Map() };
      groups.set(key, g);
    }
    if (!g.notes.some((n) => norm(n[0]) === norm(body) && n[5] === pic))
      g.notes.push(
        imageKind
          ? [body, answer, other, row.p, row.n, pic, imageKind]
          : [body, answer, other, row.p, row.n, pic],
      );
    if (!g.refs.has(row)) g.refs.set(row, 0);
  }
  for (const [p, paper] of papers.entries()) {
    dates.push([paper.exam_id, paper.date || paper.exam_id]);
    const seen = new Set();
    for (const q of paper.questions) {
      if (seen.has(q.number))
        throw Error(stem + " duplicate " + paper.exam_id + " " + q.number);
      seen.add(q.number);
      const text = tidy(q.text),
        opts = q.choices.map((c) => ({ ...c, text: tidy(c.text) }));
      choices += opts.length;
      const officialEstate = q.originalText && q.images?.length && q.images.every(image=>image.url.startsWith('/estate-exams/'));
      if(officialEstate){images+=q.images.length;ocr+=q.images.length;}
      const parts = [
        [0, text],
        [1, officialEstate ? tidy(q.originalText) : (q.images || []).map(ocrText).join(" ")],
      ];
      for (const c of opts)
        parts.push([
          c.number + 1,
          [c.text, ...(c.images || []).map(ocrText)].join(" "),
        ]);
      const row = { p, n: q.number, parts };
      rows.push(row);
      const checked = reviewed[paper.exam_id]?.filter(([n]) => n === q.number);
      if (checked?.length) {
        for (const [, bits, label, body, answer, other] of checked) {
          if (
            !body.includes(answer) ||
            bits.some((bit) => !parts.some(([pos]) => pos === bit))
          )
            throw Error(paper.exam_id + " " + q.number);
          add(row, label, body, answer, other);
          const group = groups.get(norm(conceptName(label)));
          group.refs.set(
            row,
            bits.reduce(
              (mask, bit) => mask | (1 << bit),
              group.refs.get(row) || 0,
            ),
          );
        }
        continue;
      }
      const right = opts.filter((c) => c.is_correct);
      if (
        right.length !== 1 ||
        right[0].number !== q.correct_answer ||
        bad.test(text)
      )
        continue;
      const a = right[0].text,
        name = title(text);
      const neg = negative.test(text);
      if (
        name &&
        !q.images?.length &&
        !dependent.test(text) &&
        /설명|서술|기술|내용|특징|특성|기능|역할/.test(text) &&
        !/먼 것|부적절|잘못 고|장점|단점|부합|예외|제외|어려운|보기 중|관계가|틀리지|않다고|옳다고|없는 것|근거가|비교|틀리게/.test(
          text,
        ) &&
        (neg || positive.test(text)) &&
        (!neg || /옳지 않|틀린|맞지 않|바르지 않|적절하지 않|잘못된/.test(text))
      ) {
        for (const c of opts) {
          if (c.is_correct === neg) continue;
          const choiceImage = c.images?.length === 1 && c.images[0].url;
          const picture =
            choiceImage && URL.canParse(choiceImage)
              ? new URL(choiceImage).pathname.match(
                  /^\/cbt-images\/[\w./()-]+$/,
                )?.[0]
              : "";
          // A choice may be stored as a raster of a complete Korean sentence.
          // Keep its original image attached and use only self-contained statements.
          const isImageChoice = !!picture && !c.text;
          const fact = isImageChoice
            ? tidy(parts.find(([bit]) => bit === c.number + 1)?.[1])
            : c.text;
          if ((!isImageChoice && c.images?.length) || !cleanFact(fact))
            continue;
          if (
            isImageChoice &&
            (fact.match(/[가-힣]/g)?.length || 0) < fact.length * 0.45
          )
            continue;
          if (
            !isImageChoice &&
            opts.filter((option) => norm(option.text) === norm(c.text)).length >
              1
          )
            continue;
          const blank = fact.match(
            /\d+(?:[.,]\d+)?\s*(?:개월|시간|퍼센트|년|분|초|일|명|%|배|회|원|인 이상|인 이하)/,
          )?.[0];
          // Standalone statements must make sense outside their source question.
          if (
            /^(?:이들|이러한 경우|이러한 것|위의 |상기의 |제시된 변수|해당 사례|이 사례)/.test(
              fact,
            )
          )
            continue;
          add(
            row,
            name,
            fact,
            blank || name,
            "",
            isImageChoice ? picture : "",
            isImageChoice ? "choice" : "",
          );
          const group = groups.get(norm(conceptName(name)));
          if (group) {
            const mask = group.refs.get(row) || 0;
            group.refs.set(row, mask | (1 << (c.number + 1)));
          }
        }
      }
      const image = q.images?.length === 1 && q.images[0].url;
      if (
        !neg &&
        term(a) &&
        !right[0].images?.length &&
        text.length < 185 &&
        text.endsWith("?") &&
        !/아닌|제외|잘못|다른 것|낮은|먼 것|거리가|어려운|부적절|없는|틀리|무관|없는|불가능|없나|않|계산|몇 |짝지|고른|복수|관련이 없|순서|않은|틀리게|없는가|모두|인정되지|미포함|구별|반대|거리가|해당되지/.test(
          text,
        ) &&
        /(?:무엇|하는 것|해당하는|의미하는|일컫|나타내는|설명한|가리키|적합한|알맞은|명칭|부르는|용어|종류|방법|말하는|하는가|뜻하는|지칭|이름|들어갈|의미하|기법|개념|장치|언어|는가|은\?|는\?)/.test(
          text,
        )
      ) {
        const other = opts
          .filter(
            (c) =>
              !c.is_correct &&
              !c.images?.length &&
              term(c.text) &&
              similar(c.text, a),
          )
          .sort(
            (x, y) =>
              Math.abs(x.text.length - a.length) -
              Math.abs(y.text.length - a.length),
          )[0]?.text;
        const pic =
          (image &&
            URL.canParse(image) &&
            new URL(image).pathname.match(/^\/cbt-images\/[\w./()-]+$/)?.[0]) ||
          "";
        const label = conceptName(a);
        let cue = text
          .replace(/^다음 (?:중|보기 중) /, "")
          .replace(/(?:은|는|이란|란)?\?$/, "")
          .replace(/(?: 무엇인가| 무엇| 무슨| 무엇이라 하는가)$/, "")
          .trim();
        const definition = (q.explanation || "")
          .split(/(?<=다\.)\s+/)
          .map(tidy)
          .find(
            (s) =>
              cleanFact(s) &&
              [
                label + "은 ",
                label + "는 ",
                label + "이란 ",
                label + "란 ",
              ].some((t) => s.startsWith(t)) &&
              !/정답|관련|문제|보기|따라서|아닙|해당|가장|여기|위와|때문|그림|다음/.test(
                s,
              ),
          );
        if (
          definition &&
          other &&
          term(label) &&
          cue.length >= 13 &&
          (pic || !dependent.test(cue))
        )
          cue = definition;
        if (
          other &&
          term(label) &&
          (cue === definition || !norm(cue).includes(norm(label))) &&
          ((pic &&
            /다음|보기|그림|아래|설명|괄호|빈칸|도면|사진|회로|기호/.test(
              text,
            )) ||
            (!q.images?.length &&
              cue.length >= 13 &&
              !dependent.test(cue) &&
              !/(설명|서술|특성|옳은|맞는|틀린|제시된|관련된|올바른) 것$/.test(
                cue,
              )))
        ) {
          add(row, label, cue, cue === definition ? label : a, other, pic);
          const group = groups.get(norm(label));
          if (group)
            group.refs.set(
              row,
              (group.refs.get(row) || 0) | (1 << (right[0].number + 1)),
            );
        }
      }
      for (const [pattern, label, body, answer, other] of skills) {
        if (
          pattern.test(text) ||
          (!/내용 대조|조건 적용|조합형 판단|자료 비교|자료의 충분성/.test(
            label,
          ) &&
            parts.slice(1).some(([, v]) => pattern.test(v)))
        ) {
          if (!groups.get(norm(label))?.notes.some((v) => v[0] === body))
            add(row, label, body, answer, other);
          const group = groups.get(norm(label));
          if (group)
            for (const [bit, v] of parts)
              if (pattern.test(v))
                group.refs.set(row, (group.refs.get(row) || 0) | (1 << bit));
        }
      }
    }
  }
  // Match whole terms and inflected Korean forms, keeping each source position as a bit.
  const buckets = new Map();
  for (const [key, g] of groups) {
    const k = conceptName(g.name).toLowerCase();
    if (
      k.length < 2 ||
      /^(다음|기타|전체|일반|없다|자료|내용|조건|가장|모든|모두|구분|계산|가정|관계|해당|종류|다른|직접|간접|표준|판단|선택|대상|보기|증가|감소|분석|관리|계획|구성|기본|이상|이하|필요)$/.test(
        k,
      )
    )
      continue;
    const prefix = k.slice(0, 2);
    if (!buckets.has(prefix)) buckets.set(prefix, []);
    buckets
      .get(prefix)
      .push([
        new RegExp(
          "^" +
            k.split(" ").map(RegExp.escape).join("\\s*") +
            "(?=$|[^가-힣a-z0-9]|은|는|이|가|을|를|의|와|과|에|로|도|만|에서|으로|이다|인 |란 )",
        ),
        g,
      ]);
  }
  for (const row of rows) {
    for (const [bit, part] of row.parts) {
      if (!part) continue;
      const s = tidy(part).toLowerCase();
      for (let i = 0; i < s.length - 1; i++) {
        if (i && /[a-z0-9가-힣]/.test(s[i - 1])) continue;
        const list = buckets.get(s.slice(i, i + 2));
        if (!list) continue;
        for (const [rx, g] of list)
          if (rx.test(s.slice(i)))
            g.refs.set(row, (g.refs.get(row) || 0) | (1 << bit));
      }
    }
  }
  const matched = new Set();
  const concepts = [...groups.values()]
    .map((g) => {
      const refs = [...g.refs]
        .map(([row, mask]) => {
          matched.add(row);
          return [row.p, row.n, mask || 1];
        })
        .sort((a, b) => a[0] - b[0] || a[1] - b[1]);
      return [g.name, g.notes, refs];
    })
    .sort(
      (a, b) => b[2].length - a[2].length || a[0].localeCompare(b[0], "ko"),
    );
  const unlinked = rows.filter((q) => !matched.has(q)).map((q) => [q.p, q.n]);
  const meta = {
    questions: rows.length,
    choices,
    images,
    ocr,
    unread,
    linked: matched.size,
    concepts: concepts.length,
    cards: concepts.reduce((n, c) => n + c[1].length, 0),
    rounds: dates.length,
  };
  return { stem, meta, dates, concepts, unlinked };
}
fs.mkdirSync(out, { recursive: true });
const stats = {};
for (const stem of read(root + "index.json")) {
  if (process.argv.length > 2 && !process.argv.slice(2).includes(stem))
    continue;
  const file = root + stem + ".json";
  if (!fs.existsSync(file)) continue;
  const dest = hash(stem);
  const papers=includeReviewedPapers(stem,read(file));
  const {pool:generated}=reviewPoolStudy(build(stem,papers),papers);
  const data=preserveReviewedStudy(generated,out+dest+".gz");
  const bytes = gzipSync(JSON.stringify(data), { level: 6 });
  fs.writeFileSync(out + dest + ".gz.part", bytes);
  fs.renameSync(out + dest + ".gz.part", out + dest + ".gz");
  stats[stem] = { ...data.meta, id: dest };
  console.log(
    stem,
    data.meta.concepts,
    data.meta.cards,
    data.meta.linked,
    data.meta.questions,
  );
}
if (Object.keys(stats).length) {
  const file = "lib/pool-index.json";
  const prev = fs.existsSync(file) ? read(file) : {};
  fs.writeFileSync(
    file + ".part",
    JSON.stringify({ ...prev, ...stats }, null, 1) + "\n",
  );
  fs.renameSync(file + ".part", file);
}
