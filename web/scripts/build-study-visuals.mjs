import fs from 'node:fs';
import { visualReviewedRows, directReviewedRows } from './pool-study-review.mjs';
import { computerDirectRows } from './cert-computer-direct-review.mjs';
import { spreadsheetVisualRows } from './cert-spreadsheet-visual-review.mjs';
import { specificRows } from './cert-spreadsheet-review.mjs';
import { visualRows } from './cert-computer-general-review.mjs';
import { topicAliases } from './cert-computer-skills-review.mjs';

const read = file => JSON.parse(fs.readFileSync(new URL(file, import.meta.url), 'utf8'));
const index = read('../lib/pool-index.json');
const priority = read('./civil-priority-reviewed-rows.json');
const figureCue = /(?:아래|다음|주어진|제시된)\s*(?:의\s*)?(?:그림|도형|표|시트|지도|자료|SQL)|그림\s*(?:과\s*같|에서|은\s|에\s*나타)|그래프|차트|회로|도표|도식|구조도|표와\s*같|표를\s*(?:이용|보고)|워크시트|다이어그램|단면|모멘트도|하중도|파형|대화\s*상자|아이콘/;
const visualExplanation = /그래프|차트|회로|도표|도식|구조도|단면|모멘트도|피스톤|전압|전류|파형|지도에서|축의|연결 구조|행렬|테이블|쿼리|셀 참조|그림\s*(?:의|에서|은)/;
const output = new URL('../public/study-visuals/', import.meta.url);
fs.mkdirSync(output, { recursive: true });
const selectedStems = new Set(process.argv.slice(2));
const manifest = selectedStems.size ? read('../lib/study-visual-index.json') : {};
const totals = { computer: { questions: 0, figures: 0 }, civil: { questions: 0, figures: 0 }, beauty: { questions: 0, figures: 0 }, safety: { questions: 0, figures: 0 }, estate: { questions: 0, figures: 0 } };
const linkedStems = { computer: new Set(), civil: new Set(), beauty: new Set(), safety: new Set(), estate: new Set() };
totals.electrician = { questions: 0, figures: 0 };
linkedStems.electrician = new Set();
totals.electricalEngineer = { questions: 0, figures: 0 };
linkedStems.electricalEngineer = new Set();
totals.electricalIndustrial = { questions: 0, figures: 0 };
linkedStems.electricalIndustrial = new Set();
totals.electricalConstruction = { questions: 0, figures: 0 };
linkedStems.electricalConstruction = new Set();
totals.electricalConstructionIndustrial = { questions: 0, figures: 0 };
linkedStems.electricalConstructionIndustrial = new Set();
totals.fireElectrical = { questions: 0, figures: 0 };
linkedStems.fireElectrical = new Set();
totals.fireMechanical = { questions: 0, figures: 0 };
linkedStems.fireMechanical = new Set();
totals.fireIndustrial = { questions: 0, figures: 0 };
linkedStems.fireIndustrial = new Set();
totals.fireIndustrialMechanical = { questions: 0, figures: 0 };
linkedStems.fireIndustrialMechanical = new Set();
totals.hazmat = { questions: 0, figures: 0 };
linkedStems.hazmat = new Set();
totals.constructionSafety = {questions:0,figures:0};
linkedStems.constructionSafety = new Set();
totals.hazmatCraft = { questions: 0, figures: 0 };
linkedStems.hazmatCraft = new Set();

// Attached figures are inspected individually. Text passages remain linked through their source question.
const beautyFigures = new Set(['jc20090927:4','jc20090927:9','jc20090329:44','jc20080203:11','jc20070401:11','jc20050717:15','jc20041010:1','jc20080330:2','jm20111009:19','jc20101003:1','jc20090329:15','jc20080203:13','jc20080203:15','k420141116:20']);

function imagePath(image) {
  const url = image?.url ?? '';
  if (/^\/(?:civil|estate)-exams\/[\w./-]+$/.test(url) && !url.includes('..')) return url;
  if (!URL.canParse(url)) return '';
  const path = new URL(url).pathname;
  return /^\/cbt-images\/[\w./()-]+$/.test(path) && !path.includes('..') ? path : '';
}

function readableSize(path) {
  const filename = path.split('/').at(-1);
  const file = new URL(`../.exam-sources/pools/ocr/${filename}`, import.meta.url);
  if (!fs.existsSync(file)) return true;
  const bytes = fs.readFileSync(file);
  if (bytes.length >= 10 && bytes.toString('ascii', 0, 3) === 'GIF') return bytes.readUInt16LE(6) >= 110 && bytes.readUInt16LE(8) >= 65;
  if (bytes.length >= 24 && bytes.toString('ascii', 1, 4) === 'PNG') return bytes.readUInt32BE(16) >= 110 && bytes.readUInt32BE(20) >= 65;
  return true;
}

for (const stem of Object.keys(index)) {
  if (selectedStems.size && !selectedStems.has(stem)) continue;
  if (stem === '한식조리기능사' || /^제[과빵]기능사$|^전산(?:회계|세무)-[12]급$/.test(stem)) {
    const file = new URL(`../.exam-sources/pools/${stem}.json`, import.meta.url);
    if (!fs.existsSync(file)) continue;
    const source = stem === '한식조리기능사'
      ? (await import('./cert-korean-cooking-review.mjs')).cookingReviewedFigures
      : /^제[과빵]기능사$/.test(stem)
      ? (await import('./cert-baking-review.mjs')).bakingReviewedFigureNotes
      : (await import('./cert-accounting-review.mjs')).accountingReviewedFigures;
    const catalog = {};
    for (const paper of JSON.parse(fs.readFileSync(file, 'utf8'))) {
      for (const question of paper.questions) {
        const key = `${paper.exam_id}:${question.number}`;
        const figure = source.get(key);
        if (!figure) continue;
        const paths = [...(question.images ?? []), ...question.choices.flatMap(choice => choice.images ?? [])].map(imagePath).filter(Boolean);
        if (paths.length) catalog[key] = [{ topic: Array.isArray(figure) ? figure[0] : figure.topic ?? figure.title, explanation: Array.isArray(figure) ? figure[1] : figure.body, paths }];
      }
    }
    const id = index[stem].id;
    manifest[id] = Object.keys(catalog).length;
    fs.writeFileSync(new URL(`${id}.json`, output), JSON.stringify(catalog));
    continue;
  }
  if (stem === 'diat-정보통신상식') {
    const file = new URL(`../.exam-sources/pools/${stem}.json`, import.meta.url);
    if (!fs.existsSync(file)) continue;
    const { diatSourceFigures } = await import('./cert-diat-review.mjs');
    const catalog = diatSourceFigures(JSON.parse(fs.readFileSync(file, 'utf8')));
    const id = index[stem].id;
    manifest[id] = Object.keys(catalog).length;
    fs.writeFileSync(new URL(`${id}.json`, output), JSON.stringify(catalog));
    totals.computer.questions += Object.keys(catalog).length;
    totals.computer.figures += Object.values(catalog).flat().length;
    linkedStems.computer.add(stem);
    continue;
  }
  const computer = /^컴퓨터활용능력-[12]급$/.test(stem);
  const civil = /공무원|^psat-|^군무원|^경찰|^소방공개|^해양경찰/.test(stem);
  const beauty = /^미용사(?:일반|피부|네일)$/.test(stem);
  const informationAssociate = stem === '정보처리산업기사';
  const securityEngineer = stem === '정보보안기사';
  const informationEngineer = /^정보처리기사(?:구)?$/.test(stem) || informationAssociate || securityEngineer;
  const industrialAssociate = stem === '산업안전산업기사';
  const safety = stem === '산업안전기사' || industrialAssociate;
  const estate = /^공인중개사-[12]차$/.test(stem);
  const electrician = stem === '전기기능사';
  const electricalEngineer = stem === '전기기사';
  const electricalIndustrial = stem === '전기산업기사';
  const electricalConstruction = stem === '전기공사기사';
  const electricalConstructionIndustrial = stem === '전기공사산업기사';
  const fireElectrical = stem === '소방설비기사전기분야';
  const fireMechanical = stem === '소방설비기사기계분야';
  const fireIndustrial = stem === '소방설비산업기사전기';
  const fireIndustrialMechanical = stem === '소방설비산업기사기계';
  const hazmat = stem === '위험물산업기사';
  const constructionSafetyIndustrial = stem === '건설안전산업기사';
  const constructionSafety = stem === '건설안전기사' || constructionSafetyIndustrial;
  const hazmatCraft = stem === '위험물기능사';
  if (!computer && !civil && !beauty && !safety && !estate && !electrician && !electricalEngineer && !electricalIndustrial && !electricalConstruction && !electricalConstructionIndustrial && !fireElectrical && !fireMechanical && !fireIndustrial && !fireIndustrialMechanical && !hazmat && !hazmatCraft && !constructionSafety && !informationEngineer) continue;
  const file = new URL(`../.exam-sources/pools/${stem}.json`, import.meta.url);
  if (!fs.existsSync(file)) continue;
  const category = informationEngineer ? 'computer' : computer ? 'computer' : beauty ? 'beauty' : safety ? 'safety' : estate ? 'estate' : electrician ? 'electrician' : electricalEngineer ? 'electricalEngineer' : electricalIndustrial ? 'electricalIndustrial' : electricalConstruction ? 'electricalConstruction' : electricalConstructionIndustrial ? 'electricalConstructionIndustrial' : fireElectrical ? 'fireElectrical' : fireMechanical ? 'fireMechanical' : fireIndustrial ? 'fireIndustrial' : fireIndustrialMechanical ? 'fireIndustrialMechanical' : hazmat ? 'hazmat' : hazmatCraft ? 'hazmatCraft' : constructionSafety ? 'constructionSafety' : 'civil';
  const catalog = {};
  const papers = JSON.parse(fs.readFileSync(file, 'utf8'));
  const informationReview = securityEngineer ? await import('./cert-security-review.mjs') : informationAssociate ? await import('./cert-information-associate-review.mjs') : informationEngineer ? await import('./cert-information-engineer-review.mjs') : undefined;
  const safetyReview = industrialAssociate ? await import('./cert-industrial-associate-review.mjs') : safety ? await import('./cert-industrial-safety-review.mjs') : undefined;
  const estateReview = estate ? await import('./cert-estate-review.mjs') : undefined;
  const electricianReview = electrician ? await import('./cert-electrician-review.mjs') : undefined;
  const engineerReview = electricalEngineer ? await import('./cert-electrical-engineer-review.mjs') : undefined;
  const industrialReview = electricalIndustrial ? await import('./cert-electrical-industrial-review.mjs') : undefined;
  const constructionReview = electricalConstruction ? await import('./cert-electrical-construction-review.mjs') : undefined;
  const constructionIndustrialReview = electricalConstructionIndustrial ? await import('./cert-electrical-construction-industrial-review.mjs') : undefined;
  const constructionSafetyReview = constructionSafetyIndustrial ? await import('./cert-construction-safety-industrial-review.mjs') : constructionSafety ? await import('./cert-construction-safety-review.mjs') : undefined;
  const hazmatCraftReview = hazmatCraft ? await import('./cert-hazmat-craft-review.mjs') : undefined;
  const hazmatReview = hazmat ? await import('./cert-hazmat-review.mjs') : undefined;
  const fireIndustrialMechanicalReview = fireIndustrialMechanical ? await import('./cert-fire-industrial-mechanical-review.mjs') : undefined;
  const fireIndustrialReview = fireIndustrial ? await import('./cert-fire-industrial-review.mjs') : undefined;
  const fireMechanicalReview = fireMechanical ? await import('./cert-fire-mechanical-review.mjs') : undefined;
  const fireElectricalReview = fireElectrical ? await import('./cert-fire-electrical-review.mjs') : undefined;
  const certificateRows = informationReview ? (securityEngineer ? informationReview.reviewSecurity(papers) : informationAssociate ? informationReview.reviewInformationAssociate(papers) : informationReview.reviewInformationEngineer(papers)).rows : beauty ? (await import('./cert-beauty-review.mjs')).reviewBeautyCertification(stem, papers).rows : safetyReview ? (industrialAssociate ? safetyReview.reviewIndustrialAssociate(papers) : safetyReview.reviewIndustrialSafety(papers)).rows : estateReview ? estateReview.reviewEstate(stem, papers).rows : electricianReview ? electricianReview.reviewElectrician(papers).rows : engineerReview ? engineerReview.reviewElectricalEngineer(papers).rows : industrialReview ? industrialReview.reviewElectricalIndustrial(papers).rows : constructionReview ? constructionReview.reviewElectricalConstruction(papers).rows : constructionIndustrialReview ? constructionIndustrialReview.reviewElectricalConstructionIndustrial(papers).rows : fireElectricalReview ? fireElectricalReview.reviewFireElectrical(papers).rows : fireMechanicalReview ? fireMechanicalReview.reviewFireMechanical(papers).rows : fireIndustrialReview ? fireIndustrialReview.reviewFireIndustrial(papers).rows : fireIndustrialMechanicalReview ? fireIndustrialMechanicalReview.reviewFireIndustrialMechanical(papers).rows : hazmatReview ? hazmatReview.reviewHazmat(papers).rows : hazmatCraftReview ? hazmatCraftReview.reviewHazmatCraft(papers).rows : constructionSafetyReview ? (constructionSafetyIndustrial ? constructionSafetyReview.reviewConstructionSafetyIndustrial(papers) : constructionSafetyReview.reviewConstructionSafety(papers)).rows : {};
  const certificateFigures = informationReview?.securityFigures ?? informationReview?.informationAssociateFigures ?? informationReview?.informationEngineerFigures ?? safetyReview?.industrialAssociateFigures ?? safetyReview?.safetyFigures ?? estateReview?.estateFigures ?? electricianReview?.electricianFigures ?? engineerReview?.engineerFigures ?? industrialReview?.industrialFigures ?? constructionReview?.constructionFigures ?? constructionIndustrialReview?.constructionIndustrialFigures ?? fireElectricalReview?.fireElectricalFigures ?? fireMechanicalReview?.fireMechanicalFigures ?? fireIndustrialReview?.fireIndustrialFigures ?? fireIndustrialMechanicalReview?.fireIndustrialMechanicalFigures ?? hazmatReview?.hazmatFigures ?? hazmatCraftReview?.hazmatCraftFigures ?? constructionSafetyReview?.constructionSafetyIndustrialFigures ?? constructionSafetyReview?.constructionSafetyFigures ?? beautyFigures;
  for (const paper of papers) {
    if (beauty || safety || estate || electrician || electricalEngineer || electricalIndustrial || electricalConstruction || electricalConstructionIndustrial || fireElectrical || fireMechanical || fireIndustrial || fireIndustrialMechanical || hazmat || hazmatCraft || constructionSafety || informationEngineer) {
      for (const question of paper.questions) {
        const key = `${paper.exam_id}:${question.number}`;
        if (!certificateFigures.has(key)) continue;
        const correctChoice = question.choices.find(choice => choice.number === question.correct_answer);
        const paths = [...new Set([...(question.images ?? []), ...(correctChoice?.images ?? [])].map(imagePath).filter(Boolean))];
        const matchingRows = (certificateRows[paper.exam_id] ?? []).filter(row => row[0] === question.number && (row[1]?.includes(1) || (!question.images?.length && correctChoice?.images?.length && row[1]?.includes(correctChoice.number + 1))));
        // Real-estate passes place each independently reviewed illustration explanation first.
        // OCR of the full source page also matches incidental terms, which are not diagram captions.
        const rows = informationEngineer || industrialAssociate || estate || electrician || electricalEngineer || electricalIndustrial || electricalConstruction || electricalConstructionIndustrial || fireElectrical || fireMechanical || fireIndustrial || fireIndustrialMechanical || hazmat || hazmatCraft || constructionSafety ? matchingRows.slice(0,1) : matchingRows;
        if (!paths.length || !rows.length) continue;
        const figures = [];
        for (const [, , topic, explanation] of rows) {
          if (!topic || !explanation || explanation.length < 16 || figures.some(figure => figure.topic === topic)) continue;
          figures.push({topic, explanation, paths});
        }
        if (figures.length) { catalog[key] = figures.slice(0, 4); linkedStems[category].add(stem); }
      }
      continue;
    }
    const originalRows = computer
      ? [...(computerDirectRows[paper.exam_id] ?? []), ...(spreadsheetVisualRows[paper.exam_id] ?? []), ...(specificRows[paper.exam_id] ?? [])]
      : [...visualReviewedRows(paper.exam_id), ...directReviewedRows(paper.exam_id), ...(priority[stem]?.[paper.exam_id] ?? [])];
    for (const question of paper.questions) {
      const sourceKey = `${paper.exam_id}:${question.number}`;
      const sourceText = question.originalText || question.text || '';
      const visualReview = computer ? (visualRows[sourceKey] ?? []).map(row => [question.number, ...row]) : visualReviewedRows(paper.exam_id).filter(row => row[0] === question.number);
      const rows = [...visualReview, ...originalRows.filter(row => row[0] === question.number)];
      if (!rows.length) continue;
      const images = (question.images ?? []).map(imagePath).filter(Boolean);
      // Full-page civil scans are useful only for an explicitly reviewed diagram.
      const paths = [...new Set(images.filter(path => (path.startsWith('/cbt-images/') || (visualReview.length && figureCue.test(sourceText))) && readableSize(path)))].slice(0, 2);
      if (!paths.length || (!figureCue.test(sourceText) && !visualReview.some(row => visualExplanation.test(row[3] ?? '')))) continue;
      const examples = catalog[sourceKey] ??= [];
      for (const [, bits, originalTitle, body] of rows) {
        if (!bits?.some(bit => bit <= 1) || !originalTitle || !body || body.length < 16) continue;
        const topic = computer ? topicAliases[originalTitle] ?? originalTitle : originalTitle;
        if (examples.some(example => example.topic === topic)) continue;
        examples.push({ topic, explanation: body, paths });
        linkedStems[category].add(stem);
        if (examples.length >= 4) break;
      }
      if (!examples.length) delete catalog[sourceKey];
    }
  }
  if (!Object.keys(catalog).length) continue;
  const id = index[stem].id;
  manifest[id] = Object.keys(catalog).length;
  fs.writeFileSync(new URL(`${id}.json`, output), JSON.stringify(catalog));
  totals[category].questions += Object.keys(catalog).length;
  totals[category].figures += Object.values(catalog).flat().length;
}
fs.writeFileSync(new URL('../lib/study-visual-index.json', import.meta.url), JSON.stringify(manifest, null, 2) + '\n');
for (const [category, counts] of Object.entries(totals)) console.log(category, { ...counts, pools: linkedStems[category].size });
