import { useState } from 'react';
import drivingBank from '@/lib/driving-bank.json';
import { NOTE_BANK_VERSION, NOTE_CHAPTERS } from './summary-data';
import { NOTE_SUPPLEMENTS } from './summary-supplements';
import StudyEvidence, { studyEvidence, type StudyQuestion } from './StudyEvidence';
import s from './driving.module.css';

type Props = {
  bank: StudyQuestion[];
  topics: Map<number, string>;
  chapterId: string;
  onChapter: (id: string) => void;
  onPractice: (topic: string) => void;
  onQuestion: (id: number) => void;
  onMock: () => void;
};

const signExamples = [
  { id: 881, title: '철길건널목', detail: '주의표지 · 전방 위험 예고' },
  { id: 901, title: '위험물 적재차량 통행금지', detail: '규제표지 · 통행 제한' },
  { id: 911, title: '양측방통행', detail: '지시표지 · 통행 방법' },
  { id: 921, title: '회전교차로', detail: '지시표지 · 반시계 방향 통행' },
  { id: 931, title: '보행자우선도로', detail: '지시표지와 노면표시' },
  { id: 961, title: '고속도로 기점', detail: '안내표지 · 위치 확인' },
];

export default function SummaryNotes({ bank, topics, chapterId, onChapter, onPractice, onQuestion, onMock }: Props) {
  const [expandedChapter, setExpandedChapter] = useState<string | null>(null);
  const index = Math.max(0, NOTE_CHAPTERS.findIndex(chapter => chapter.id === chapterId));
  const chapter = NOTE_CHAPTERS[index];
  const exactEdition = drivingBank.version === NOTE_BANK_VERSION;
  const questionsById = new Map(bank.map(question => [question.id, question]));
  const chapterCounts = new Map<string, number>();
  for (const question of bank) {
    const topic = question.type === 'sign' ? 'signs' : topics.get(question.id) ?? '';
    chapterCounts.set(topic, (chapterCounts.get(topic) ?? 0) + 1);
  }
  const count = chapterCounts.get(chapter.id) ?? 0;
  const sections = [...chapter.sections, ...(NOTE_SUPPLEMENTS[chapter.id] ?? [])];
  const chapterQuestions = bank.filter(question => chapter.id === (question.type === 'sign' ? 'signs' : topics.get(question.id)));

  return <section id="driving-note-top" className={s.noteLayout} aria-label="운전면허 요약노트">
    <aside className={s.noteContents}>
      <h2>시험 전날 요약노트</h2>
      <p>공식 문제은행 {bank.length ? bank.length.toLocaleString('ko-KR') : '전체'}문항 · {NOTE_CHAPTERS.length}개 단원</p>
      <nav aria-label="요약노트 목차">{NOTE_CHAPTERS.map((item, i) => <button key={item.id} aria-current={item.id === chapter.id ? 'page' : undefined} className={item.id === chapter.id ? s.noteSelected : ''} onClick={() => onChapter(item.id)}><span>{String(i + 1).padStart(2, '0')}</span><strong>{item.title}</strong>{i > 0 && <small>{bank.length ? chapterCounts.get(item.id) ?? 0 : '–'}</small>}</button>)}</nav>
    </aside>
    <article className={s.noteBody}>
      <div className={s.noteHeader}>
        <span>{index + 1} / {NOTE_CHAPTERS.length} 단원</span>
        <h2>{chapter.title}</h2>
        <div className={s.noteHeaderActions}>
          <label className={s.noteMobileSelect}>단원 이동<select aria-label="요약노트 단원" value={chapter.id} onChange={event => onChapter(event.target.value)}>{NOTE_CHAPTERS.map(item => <option key={item.id} value={item.id}>{item.title}</option>)}</select></label>
          {chapter.id === 'quick' ? <button className={s.primary} onClick={onMock}>실전 모의고사 시작 →</button> : <>{count > 0 && <button className={s.noteEvidenceJump} onClick={() => {setExpandedChapter(chapter.id);requestAnimationFrame(()=>document.getElementById('driving-study-evidence')?.scrollIntoView({block:'start'}));}}>세부 암기 {count}문항 ↓</button>}<button className={s.primary} onClick={() => onPractice(chapter.id)} disabled={!count}>{bank.length ? `관련 문제 ${count}문항 풀기 →` : '관련 문제 불러오는 중…'}</button></>}
        </div>
      </div>
      {!exactEdition && <p className={s.noteVersion}>요약노트 기준 문제은행은 2026년 11월 30일판입니다. 최신 문제의 개별 번호와 변경된 규정은 문제은행에서 확인하세요.</p>}
      {sections.map(section => <section className={s.noteSection} key={section.title}>
        <h3>{section.title}</h3>
        <dl>{section.rows.map(item => <div className={s.noteRow} key={item.title}>
          <dt>{item.title}</dt><dd><p>{item.detail}</p>
            {exactEdition && item.ids.length > 0 && <div className={s.noteRefs} aria-label={`${item.title} 관련 공식 문제`}>{item.ids.filter(id => questionsById.has(id)).map(id => <button key={id} onClick={() => onQuestion(id)} aria-label={`공식 ${id}번 문제 풀기`}>{id}번 ↗</button>)}</div>}
          </dd>
        </div>)}</dl>
      </section>)}
      {chapter.id === 'signs' && exactEdition && <section className={s.noteSection}>
        <h3>공식 문제은행 표지 그림</h3>
        <div className={s.noteSigns}>{signExamples.map(example => { const question = questionsById.get(example.id); return question?.image && <button key={example.id} onClick={() => onQuestion(example.id)}><img src={question.image} alt={`${example.title} 공식 문제 그림`} loading="lazy"/><strong>{example.title}</strong><small>{example.detail}</small><span>{example.id}번 문제 풀기 ↗</span></button>; })}</div>
        <details className={s.noteSignCollection}><summary>안전표지 전체 {bank.filter(question => question.type === 'sign').length}문항 그림·공식 해설</summary><div className={s.noteSigns}>{bank.filter(question => question.type === 'sign' && question.image).map(question => <div className={s.noteSignItem} key={question.id}><button onClick={() => onQuestion(question.id)}><img src={question.image} alt={`공식 ${question.id}번 안전표지 그림`} loading="lazy"/><strong>{question.id}번 문제 풀기 ↗</strong></button><details><summary>{question.explanation.trim()?'공식 해설 보기':'보충 해설 보기'}</summary><p>{studyEvidence(question).basis}</p></details></div>)}</div></details>
      </section>}
      {chapter.id !== 'quick' && chapterQuestions.length > 0 && <StudyEvidence key={chapter.id} questions={chapterQuestions} onQuestion={onQuestion} open={expandedChapter===chapter.id} onToggle={()=>setExpandedChapter(current=>current===chapter.id?null:chapter.id)}/>}
      <div className={s.noteBottom}>
        <button disabled={index === 0} onClick={() => onChapter(NOTE_CHAPTERS[index - 1].id)}>‹ 이전 단원</button>
        {index < NOTE_CHAPTERS.length - 1 ? <button className={s.primary} onClick={() => onChapter(NOTE_CHAPTERS[index + 1].id)}>다음 단원 →</button> : <button className={s.primary} onClick={onMock}>실전 모의고사 시작 →</button>}
      </div>
      <p className={s.source}>내용 근거 <a href={drivingBank.source} target="_blank" rel="noreferrer">공식 문제은행</a> · <a href="https://www.law.go.kr/법령/도로교통법" target="_blank" rel="noreferrer">도로교통법</a> · <a href="https://www.law.go.kr/법령/도로교통법시행규칙" target="_blank" rel="noreferrer">시행규칙</a></p>
    </article>
  </section>;
}
