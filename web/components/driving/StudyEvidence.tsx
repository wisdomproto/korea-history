import { useMemo, useState } from 'react';
import drivingBank from '@/lib/driving-bank.json';
import { NOTE_BANK_VERSION } from './summary-data';
import s from './driving.module.css';

export type StudyQuestion = {
  id: number;
  type: string;
  question: string;
  options: string[];
  answers: number[];
  explanation: string;
  image?: string;
  video?: string;
};

const TYPES: Record<string, string> = { all: '전체', text: '문장형', photo: '사진형', illustration: '일러스트형', sign: '안전표지형', video: '동영상형' };
const PAGE_SIZE = 12;

// The official bank contains a single item without a separate explanation.
// The supplemental explanation is based on its supplied question and answer.
const supplementalBasis: Record<number, string> = {
  964: '건물번호판의 평촌길은 도로명이고 30은 건물번호이다. 도로명과 건물번호를 결합해 도로명주소를 읽는다. 건물번호를 상세주소나 도로 시작점과 혼동하지 않는다.',
};

export function studyEvidence(question: StudyQuestion) {
  return {
    id: question.id,
    condition: question.question,
    selected: question.answers.map(number => ({ number, text: question.options[number - 1] })),
    comparisons: question.options.map((text, index) => ({ number: index + 1, text })).filter(option => !question.answers.includes(option.number)),
    basis: question.explanation.trim() || (drivingBank.version === NOTE_BANK_VERSION ? supplementalBasis[question.id] : undefined) || '',
  };
}

export default function StudyEvidence({ questions, onQuestion, open, onToggle }: { questions: StudyQuestion[]; onQuestion: (id: number) => void; open: boolean; onToggle: () => void }) {
  const [type, setType] = useState('all');
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(0);
  const counts = useMemo(() => {
    const result: Record<string, number> = { all: questions.length };
    for (const question of questions) result[question.type] = (result[question.type] ?? 0) + 1;
    return result;
  }, [questions]);
  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    return questions.filter(question => (type === 'all' || question.type === type) && (!term || (/^\d+$/.test(term) ? String(question.id) === term : [question.question, ...question.options, question.explanation].join(' ').toLowerCase().includes(term))));
  }, [questions, type, query]);
  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, pageCount - 1);
  function movePage(next: number) {
    setPage(next);
    requestAnimationFrame(() => document.getElementById('driving-study-evidence')?.scrollIntoView({ block: 'start' }));
  }
  return <section id="driving-study-evidence" className={s.studyEvidence} aria-label="문제은행 전 범위 세부 암기">
    <div className={s.studyEvidenceHeader}><div><h3>세부 암기 · 공식 판단 근거</h3><p>핵심 요약에서 놓치기 쉬운 조건과 비교 선지, 그림·영상을 단원별로 확인하세요.</p></div><button className={s.primary} aria-expanded={open} onClick={onToggle}>{open ? '세부 내용 접기' : `${questions.length.toLocaleString('ko-KR')}문항 근거 펼치기`}</button></div>
    {open && <>
      <div className={s.studyEvidenceFilters}><div aria-label="세부 암기 유형">{Object.entries(TYPES).filter(([key]) => counts[key]).map(([key, label]) => <button key={key} aria-pressed={type === key} className={type === key ? s.active : ''} onClick={() => { setType(key); setPage(0); }}>{label} <small>{counts[key]}</small></button>)}</div><input aria-label="세부 암기 검색" value={query} onChange={event => { setQuery(event.target.value); setPage(0); }} placeholder="공식 문항 번호 또는 내용 검색"/></div>
      <p className={s.studyEvidenceCount} aria-live="polite">{filtered.length.toLocaleString('ko-KR')}문항 · {currentPage + 1} / {pageCount}쪽</p>
      <div className={s.studyEvidenceCards}>{filtered.slice(currentPage * PAGE_SIZE, (currentPage + 1) * PAGE_SIZE).map(question => {
        const evidence = studyEvidence(question);
        const visual = question.type !== 'text';
        return <article className={s.studyEvidenceCard} key={question.id} data-study-question={question.id}>
          <div className={s.studyEvidenceMeta}><span>{TYPES[question.type]} · 공식 {question.id}번</span><button onClick={() => onQuestion(question.id)}>문제 풀기 ↗</button></div>
          <h4>{evidence.condition}</h4>
          {question.image && <img className={s.studyEvidenceImage} src={question.image} alt={`공식 ${question.id}번 ${TYPES[question.type]} 자료`} loading="lazy"/>}
          {question.video && <video className={s.studyEvidenceVideo} controls playsInline preload="none" src={`${drivingBank.videoBase}/${question.id}.mp4`} aria-label={`공식 ${question.id}번 상황 영상`}/>}
          <div className={s.studyEvidenceAnswer}><strong>{visual ? '장면에서 문제 조건에 해당하는 공식 선택지' : '문제 조건에 해당하는 공식 선택지'}</strong><ul>{evidence.selected.map(option => <li key={option.number}>{option.text}</li>)}</ul></div>
          <div className={s.studyEvidenceBasis}><strong>{question.explanation.trim() ? '공식 해설 · 판단 근거' : '보충 해설'}</strong><p>{evidence.basis}</p></div>
          <details className={s.studyEvidenceCompare}><summary>나머지 {evidence.comparisons.length}개 선지와 비교</summary><ul>{evidence.comparisons.map(option => <li key={option.number}><span>{option.number}번</span>{option.text}</li>)}</ul><p>위 문항의 질문 조건에 해당하지 않는 선택지입니다.</p></details>
        </article>;
      })}</div>
      {filtered.length === 0 && <p className={s.studyEvidenceCount}>검색 조건에 맞는 항목이 없습니다.</p>}
      {pageCount > 1 && <div className={s.noteBottom}><button disabled={currentPage === 0} onClick={() => movePage(currentPage - 1)}>‹ 이전 {PAGE_SIZE}개</button><span>{currentPage + 1} / {pageCount}</span><button disabled={currentPage + 1 >= pageCount} onClick={() => movePage(currentPage + 1)}>다음 {PAGE_SIZE}개 ›</button></div>}
    </>}
  </section>;
}
