import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { reviewComputerGeneral } from './cert-computer-general-review.mjs';
import { reviewSpreadsheet } from './cert-spreadsheet-review.mjs';
import { reviewDatabase } from './cert-database-review.mjs';
import { spreadsheetVisualRows } from './cert-spreadsheet-visual-review.mjs';
import { computerDirectRows } from './cert-computer-direct-review.mjs';

export const topicAliases = {
  '운영 체제목적': '운영체제의 목적과 성능 지표',
  '폴더의': '폴더 속성',
  '파일복사': '파일 복사와 이동',
  'Windows 파일 이동과 복사': '파일 복사와 이동',
  '파일 이름기호': '파일 이름 규칙',
  '가로채기Interception': '정보보안 위협',
  '보수Complement': '보수 연산',
  'MAC주소': 'MAC 주소',
  'dll': '시스템 파일 형식',
  '링 형': '네트워크 토폴로지',
  '진공관': '컴퓨터 발전 세대',
  '에니악': '컴퓨터 발전의 역사',
  '화면 작업증후군': 'VDT 증후군',
  '중앙 처리 장치': 'CPU 구성',
  '주 기억 장치': '주기억장치',
  '가상 기억 장치': '가상 메모리',
  '운영 체제': '운영체제',
  '유니 코드': '유니코드',
  '작업 표시 줄': '작업 표시줄',
  '메인 보드': '메인보드',
  '패치 프로그램': '패치 버전',
};

export function reviewComputerSkills(papers, { collectUnmatched = false } = {}) {
  const imageCache = new Map();
  function readImage(image) {
    if (!URL.canParse(image.url)) return '';
    const name = new URL(image.url).pathname.split('/').pop();
    if (!name || !/^[\w().-]+$/.test(name)) return '';
    if (!imageCache.has(name)) {
      const file = new URL(`../.exam-sources/pools/ocr/${name}.txt`, import.meta.url);
      imageCache.set(name, fs.existsSync(file) ? fs.readFileSync(file, 'utf8').trim() : '');
    }
    return imageCache.get(name);
  }
  const reviews = [reviewComputerGeneral(papers, { ocrDir: fileURLToPath(new URL('../.exam-sources/pools/ocr/', import.meta.url)) }), reviewSpreadsheet(papers, readImage, { collectUnmatched }), reviewDatabase(papers)];
  const rows = {};
  const unresolved = [];
  const seen = new Set();
  for (const paper of papers) {
    const candidates = [...(computerDirectRows[paper.exam_id] ?? []), ...(spreadsheetVisualRows[paper.exam_id] ?? []), ...reviews.flatMap(review => review.rows[paper.exam_id] ?? [])];
    const byQuestion = new Map(paper.questions.map(question => [question.number, question]));
    const selected = rows[paper.exam_id] = [];
    for (const candidate of candidates) {
      const [number, positions, originalTitle, body, answer, other, mode] = candidate;
      const title = topicAliases[originalTitle] ?? originalTitle;
      if (!byQuestion.has(number) || !title?.trim() || !body?.trim()) continue;
      const validPositions = [...new Set(positions)].filter(position => Number.isInteger(position) && position >= 0 && position <= byQuestion.get(number).choices.length + 1);
      if (!validPositions.length) continue;
      const normalizedAnswer = answer?.trim() ?? '';
      const normalizedOther = other?.trim() ?? '';
      const legacyOnly = /^(?:과거|구\s*버전|구\s*Excel|구\s*Access|Windows\s*(?:98|XP|Vista|7)\b|Internet Explorer)/i.test(title) || /^(?:과거|구\s*버전|구\s*Excel|구\s*Access|Windows\s*(?:98|XP|Vista|7)\b)/i.test(body);
      const validDrill = mode !== 'summary' && !legacyOnly && normalizedAnswer && normalizedOther && normalizedAnswer.toLowerCase() !== normalizedOther.toLowerCase() && body.split(normalizedAnswer).length === 2;
      const row = [number, validPositions, title, body, validDrill ? normalizedAnswer : '', validDrill ? normalizedOther : '', validDrill ? undefined : 'summary'];
      const key = JSON.stringify([paper.exam_id, number, title, body]);
      if (seen.has(key)) continue;
      seen.add(key);
      selected.push(row);
    }
    const linked = new Set(selected.map(row => row[0]));
    for (const question of paper.questions) {
      if (!linked.has(question.number)) unresolved.push(`${paper.exam_id}:${question.number}`);
    }
  }
  return { rows, unresolved, audits: reviews.map(review => review.audit) };
}
