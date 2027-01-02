import drivingBank from '@/lib/driving-bank.json';
import { NOTE_BANK_VERSION, NOTE_CHAPTERS, type NoteCrop, type NoteMedia } from './summary-data';
import { SIGN_GROUPS } from './summary-signs';
import s from './driving.module.css';

type NoteQuestion = { id: number; type: string; image?: string; video?: string };
type Props = {
  bank: NoteQuestion[];
  topics: Map<number, string>;
  chapterId: string;
  onChapter: (id: string) => void;
  onPractice: (topic: string) => void;
  onQuestion: (id: number) => void;
  onMock: () => void;
};

/** Display just the figure panel from the existing source question image. */
function CroppedFigure({ src, alt, crop, height = 240 }: { src: string; alt: string; crop: NoteCrop; height?: number }) {
  const [x, y, width, imageHeight, originalWidth, originalHeight] = crop;
  return <div className={s.noteCrop} style={{ aspectRatio: `${width}/${imageHeight}`, width: `min(100%, ${height * width / imageHeight}px)` }}>
    <img src={src} alt={alt} loading="lazy" style={{ width: `${originalWidth / width * 100}%`, height: `${originalHeight / imageHeight * 100}%`, left: `${-x / width * 100}%`, top: `${-y / imageHeight * 100}%` }}/>
  </div>;
}

function NoteExamples({ media, questions }: { media: NoteMedia[]; questions: Map<number, NoteQuestion> }) {
  const figures = media.filter(item => questions.get(item.id)?.image && item.crop);
  const videos = media.filter(item => questions.get(item.id)?.video);
  const renderExample = (item: NoteMedia) => {
    const question = questions.get(item.id);
    if (!question) return null;
    return <figure className={s.noteExample} key={item.id}>
      {question.image && item.crop && <CroppedFigure src={question.image} alt={item.caption} crop={item.crop}/>}
      {question.video && <video className={s.noteVideo} controls playsInline preload="none" src={`${drivingBank.videoBase}/${item.id}.mp4`} aria-label={item.caption}/>}
      <figcaption>{item.caption}</figcaption>
    </figure>;
  };
  return <>
    <div className={s.noteExamples}>{[...figures, ...videos.slice(0, 1)].map(renderExample)}</div>
    {videos.length > 1 && <details className={s.noteReferenceGroup}>
      <summary>추가 영상 상황 {videos.length - 1}개</summary>
      <div className={s.noteExamples}>{videos.slice(1).map(renderExample)}</div>
    </details>}
  </>;
}

export default function SummaryNotes({ bank, topics, chapterId, onChapter, onPractice, onQuestion, onMock }: Props) {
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
          {chapter.id === 'quick' ? <button className={s.primary} onClick={onMock}>실전 모의고사 시작 →</button> : <button className={s.primary} onClick={() => onPractice(chapter.id)} disabled={!count}>{bank.length ? `관련 문제 ${count}문항 풀기 →` : '관련 문제 불러오는 중…'}</button>}
        </div>
      </div>
      {!exactEdition && <p className={s.noteVersion}>요약노트 기준 문제은행은 {NOTE_BANK_VERSION.slice(0,4)}년 {Number(NOTE_BANK_VERSION.slice(4,6))}월 {Number(NOTE_BANK_VERSION.slice(6,8))}일판입니다. 최신 문제의 개별 번호와 변경된 규정은 문제은행에서 확인하세요.</p>}
      {chapter.sections.map(section => <section className={s.noteSection} key={section.title}>
        <h3>{section.title}</h3>
        <dl>{section.rows.map(item => <div className={s.noteRow} key={item.title}>
          <dt>{item.title}</dt><dd>
            <div className={s.noteFacts}>{item.detail.split(/(?<=\.)\s+/).map((sentence, i) => <p key={i}>{sentence}</p>)}</div>
            {exactEdition && item.media && <NoteExamples media={item.media} questions={questionsById}/>}
            {exactEdition && item.ids.length > 0 && <details className={s.noteReferenceGroup}><summary>관련 기출 {item.ids.length}문항</summary><div className={s.noteRefs} aria-label={`${item.title} 관련 공식 문제`}>{item.ids.filter(id => questionsById.has(id)).map(id => <button key={id} onClick={() => onQuestion(id)} aria-label={`공식 ${id}번 문제 풀기`}>{id}번 ↗</button>)}</div></details>}
          </dd>
        </div>)}</dl>
      </section>)}
      {chapter.id === 'signs' && exactEdition && <section className={s.noteSection} aria-label="안전표지 그림 암기">
        <h3>표지·노면 그림 한눈에 보기</h3>
        {SIGN_GROUPS.map(group => <details key={group.title} className={s.noteSignCollection}>
          <summary>{group.title} <span>{group.notes.length}개 자료</span></summary>
          <div className={s.noteSigns}>{group.notes.map(note => {
            const question = questionsById.get(note.id);
            return question?.image && <figure className={s.noteSignItem} key={note.id} data-sign-note={note.id}>
              <CroppedFigure src={question.image} alt={note.title} crop={note.crop} height={145}/>
              <figcaption><strong>{note.title}</strong><p>{note.detail}</p><button onClick={() => onQuestion(note.id)} aria-label={`공식 ${note.id}번 표지 문제 풀기`}>{note.id}번 ↗</button></figcaption>
            </figure>;
          })}</div>
        </details>)}
      </section>}
      <div className={s.noteBottom}>
        <button disabled={index === 0} onClick={() => onChapter(NOTE_CHAPTERS[index - 1].id)}>‹ 이전 단원</button>
        {index < NOTE_CHAPTERS.length - 1 ? <button className={s.primary} onClick={() => onChapter(NOTE_CHAPTERS[index + 1].id)}>다음 단원 →</button> : <button className={s.primary} onClick={onMock}>실전 모의고사 시작 →</button>}
      </div>
      <p className={s.source}>내용 근거 <a href={drivingBank.source} target="_blank" rel="noreferrer">공식 문제은행</a> · <a href="https://www.law.go.kr/법령/도로교통법" target="_blank" rel="noreferrer">도로교통법</a> · <a href="https://www.law.go.kr/법령/도로교통법시행규칙" target="_blank" rel="noreferrer">시행규칙</a></p>
    </article>
  </section>;
}
