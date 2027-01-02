'use client';
import {useEffect,useMemo,useRef,useState} from 'react';
import Link from 'next/link';
import drivingBank from '@/lib/driving-bank.json';
import s from './driving.module.css';
import SummaryNotes from './SummaryNotes';
import { NOTE_BANK_VERSION } from './summary-data';
import {calculateScore, isCorrect, makeMock, passThreshold, pointValue, LICENSE_OPTIONS, licenseLabel, mockQuestionPool, mockTopic, TOPIC_LABELS} from './scoring';
import {isMastered, MASTERY_STREAK, recordReviewResults, restoreReview, type ReviewHistory, type ReviewSource} from './review';
type Question={id:number;type:string;question:string;options:string[];answers:number[];explanation:string;image?:string;video?:string};
type Attempt={date:string;correct:number;total:number;score?:number;license?:string;fullBank?:boolean};
type Progress={answers:Record<number,boolean>;mocks:Attempt[];review:ReviewHistory};
const categories:Record<string,string>={all:'전체',text:'문장형',photo:'사진형',illustration:'일러스트형',sign:'안전표지형',video:'동영상형'};
const tabs:Record<string,string>={home:'홈',mock:'모의고사',practice:'문제은행',summary:'요약노트',wrong:'오답노트',record:'내 기록'};
const empty:Progress={answers:{},mocks:[],review:{}};
const reviewSources:Record<ReviewSource,string>={mock:'모의고사',practice:'문제은행',review:'오답 복습',legacy:'기존 기록'};
const reviewStatuses={pending:'복습 필요',repeat:'반복 오답',unanswered:'미응답',mastered:'복습 완료',all:'전체 오답 이력'};
type ReviewStatus=keyof typeof reviewStatuses;
const REVIEW_PAGE_SIZE=12;
const storageKey=(version:string)=>version==='20261130'?'gcnote-driving-v1':`gcnote-driving-${version}`;
const currentStorageKey=storageKey(drivingBank.version);
export default function Driving() {
 const [view,setView]=useState('home');
 const [summaryChapter,setSummaryChapter]=useState('quick');
 const [bank,setBank]=useState<Question[]>([]),[error,setError]=useState(false),[progress,setProgress]=useState<Progress>(empty),[ready,setReady]=useState(false);
 const [wrongIds,setWrongIds]=useState<number[]>([]);
 const [reviewStatus,setReviewStatus]=useState<ReviewStatus>('pending'),[reviewSource,setReviewSource]=useState<ReviewSource|'all'>('all'),[reviewSort,setReviewSort]=useState('misses'),[reviewPage,setReviewPage]=useState(0);
 const [reviewResponses,setReviewResponses]=useState<Record<number,number[]>>({}),[reviewInitial,setReviewInitial]=useState<ReviewHistory>({});
 const [category,setCategory]=useState('all'),[topic,setTopic]=useState('all'),[search,setSearch]=useState(''),[index,setIndex]=useState(0),[selection,setSelection]=useState<number[]>([]),[graded,setGraded]=useState(false);
 const [mock,setMock]=useState<Question[]>([]),[responses,setResponses]=useState<Record<number,number[]>>({}),[deadline,setDeadline]=useState(0),[now,setNow]=useState(Date.now()),[finished,setFinished]=useState(false),[license,setLicense]=useState('1'),[includeSpecialty,setIncludeSpecialty]=useState(true);
 const finishLock=useRef(false);
 useEffect(()=>{const initial=new URLSearchParams(window.location.search).get('view');if(initial==='signs'){setView('summary');setSummaryChapter('signs');}else if(initial&&Object.hasOwn(tabs,initial))setView(initial);fetch(drivingBank.questionsUrl).then(r=>{if(!r.ok)throw Error();return r.json()}).then(setBank).catch(()=>setError(true));try{const saved=localStorage.getItem(currentStorageKey);const prior=drivingBank.previousVersion&&localStorage.getItem(storageKey(drivingBank.previousVersion));if(saved||prior){const data:Progress=JSON.parse(saved||prior!);data.review=restoreReview(data.answers,data.review);if(!saved){const retained=new Set<number>(drivingBank.retainedQuestionIds);data.answers=Object.fromEntries(Object.entries(data.answers).filter(([id])=>retained.has(Number(id))));data.review=Object.fromEntries(Object.entries(data.review).filter(([id])=>retained.has(Number(id))));}setProgress(data);}}catch{}setReady(true);},[]);
 useEffect(()=>{if(ready)localStorage.setItem(currentStorageKey,JSON.stringify(progress));},[ready,progress]);
 useEffect(()=>{if(deadline&&!finished){const id=setInterval(()=>setNow(Date.now()),1000);return()=>clearInterval(id);}},[deadline,finished]);
 function finish(){
  if(finished||finishLock.current||!mock.length)return;
  finishLock.current=true;
  const at=new Date().toISOString();
  const results=mock.map(q=>({id:q.id,correct:isCorrect(q,responses[q.id]||[]),choices:responses[q.id]||[]}));
  const correct=results.filter(result=>result.correct).length;
  setFinished(true);
  setProgress(p=>({answers:{...p.answers,...Object.fromEntries(results.map(result=>[result.id,result.correct]))},review:recordReviewResults(p.review,results,'mock',at),mocks:[{date:at,correct,total:mock.length,score:calculateScore(mock,responses),license,fullBank:includeSpecialty||license==='large'||license==='special'},...p.mocks]}));
 }
 useEffect(()=>{if(deadline&&now>=deadline&&!finished&&mock.length)finish();},[now,deadline,finished,mock.length]);
 function navigate(next:string){setWrongIds([]);setReviewResponses({});setReviewInitial({});setReviewStatus('pending');setReviewSource('all');setReviewSort('misses');setReviewPage(0);setView(next);setCategory('all');setTopic('all');setSearch('');setIndex(0);setSelection([]);setGraded(false);window.history.replaceState(null,'',next==='home'?'/운전면허':`/운전면허?view=${next}`);}
 const answered=Object.keys(progress.answers).length,correct=Object.values(progress.answers).filter(Boolean).length;
 const topicsById=useMemo(()=>new Map(bank.map(q=>[q.id,mockTopic(q)])),[bank]);
 const historyQuestions=bank.filter(q=>progress.review[q.id]);
 const pendingQuestions=historyQuestions.filter(q=>!isMastered(progress.review[q.id]));
 const repeatedQuestions=pendingQuestions.filter(q=>progress.review[q.id].misses>=2);
 const unansweredQuestions=pendingQuestions.filter(q=>progress.review[q.id].lastWrongChoices?.length===0);
 const masteredCount=historyQuestions.length-pendingQuestions.length;
 const weakTopics=new Map<string,number>();
 for(const question of pendingQuestions){const key=topicsById.get(question.id)!;weakTopics.set(key,(weakTopics.get(key)??0)+1);}
 const reviewActive=view==='wrong'&&wrongIds.length>0;
 const reviewQuestions=historyQuestions.filter(q=>{
  const entry=progress.review[q.id];
  return (reviewStatus==='all'||reviewStatus==='pending'&&!isMastered(entry)||reviewStatus==='repeat'&&!isMastered(entry)&&entry.misses>=2||reviewStatus==='unanswered'&&!isMastered(entry)&&entry.lastWrongChoices?.length===0||reviewStatus==='mastered'&&isMastered(entry))&&(reviewSource==='all'||entry.sources.includes(reviewSource));
 });
 const viewBank=view==='wrong'?reviewQuestions:bank.filter(q=>view!=='signs'||q.type==='sign');
 const topicCounts=new Map<string,number>();
 for(const question of viewBank){const key=topicsById.get(question.id)!;topicCounts.set(key,(topicCounts.get(key)??0)+1);}
 const topicBank=viewBank.filter(q=>topic==='all'||topicsById.get(q.id)===topic);
 const filtered=topicBank.filter(q=>(category==='all'||q.type===category)&&(!search.trim()||(/^\d+$/.test(search.trim())?String(q.id)===search.trim():[q.question,...q.options].join(' ').includes(search.trim()))));
 const typeCounts=new Map<string,number>();
 for(const question of topicBank)typeCounts.set(question.type,(typeCounts.get(question.type)??0)+1);
 function selectTopic(next:string){setTopic(next);if(category!=='all'&&!viewBank.some(q=>q.type===category&&(next==='all'||topicsById.get(q.id)===next)))setCategory('all');setReviewPage(0);move(0);}
 function clearFilters(){setTopic('all');setCategory('all');setSearch('');setReviewPage(0);move(0);}
 const sortedReview=view==='wrong'?[...filtered].sort((a,b)=>{
  const aa=progress.review[a.id],bb=progress.review[b.id];
  const recent=(bb.lastWrongAt??'').localeCompare(aa.lastWrongAt??'');
  return reviewSort==='recent'?recent||bb.misses-aa.misses||a.id-b.id:bb.misses-aa.misses||recent||a.id-b.id;
 }):[];
 function startReview(questions:Question[]){setWrongIds(questions.map(q=>q.id));setReviewInitial(Object.fromEntries(questions.map(q=>[q.id,progress.review[q.id]])));setReviewResponses({});move(0);}
 function endReview(){setWrongIds([]);setReviewResponses({});setReviewInitial({});setReviewPage(0);move(0);}
 function selectReviewStatus(status:ReviewStatus){setReviewStatus(status);setReviewSource('all');clearFilters();}
 const list=view==='mock'?mock:reviewActive?wrongIds.flatMap(id=>bank.find(q=>q.id===id)??[]):filtered;
 const q=list[Math.min(index,Math.max(0,list.length-1))];
 const reviewedChoices=reviewActive&&q?reviewResponses[q.id]:undefined;
 const picked=view==='mock'&&q?responses[q.id]||[]:reviewedChoices??selection;
 const reviewDone=Object.keys(reviewResponses).length;
 const reviewCorrect=wrongIds.filter(id=>{const question=bank.find(q=>q.id===id);return question&&reviewResponses[id]&&isCorrect(question,reviewResponses[id]);}).length;
 const mockMissed=finished?mock.filter(q=>!isCorrect(q,responses[q.id]||[])):[];
 function choose(n:number){if(graded||reviewedChoices!==undefined||finished&&view==='mock'||!q)return;const next=picked.includes(n)?picked.filter(v=>v!==n):q.answers.length===1?[n]:picked.length<q.answers.length?[...picked,n]:picked;if(view==='mock')setResponses(r=>({...r,[q.id]:next}));else setSelection(next);}
 function move(i:number){setIndex(i);setSelection([]);setGraded(false);}
 function start(){if(!bank.length)return;finishLock.current=false;setMock(makeMock(bank,license,includeSpecialty));setResponses({});setFinished(false);setNow(Date.now());setDeadline(Date.now()+40*60*1000);move(0);}
 function grade(){
  if(!q||graded||reviewedChoices!==undefined||selection.length!==q.answers.length)return;
  const result={id:q.id,correct:isCorrect(q,selection),choices:[...selection]};
  setGraded(true);
  if(reviewActive)setReviewResponses(r=>({...r,[q.id]:result.choices}));
  setProgress(p=>({...p,answers:{...p.answers,[q.id]:result.correct},review:recordReviewResults(p.review,[result],reviewActive?'review':'practice',new Date().toISOString())}));
 }
 const showAnswer=graded||reviewedChoices!==undefined||view==='mock'&&finished;
 const remaining=Math.max(0,Math.ceil((deadline-now)/1000));
 const ordinary=license==='1'||license==='2';
 const poolCount=bank.length?mockQuestionPool(bank,license,includeSpecialty).length:drivingBank.questionCount-(ordinary&&!includeSpecialty?drivingBank.specialtyQuestionIds.length:0);
 const focusCount=drivingBank.questionCount-drivingBank.specialtyQuestionIds.length;
 return <div className={s.app} data-bank-version={drivingBank.version} data-note-version={NOTE_BANK_VERSION}><header className={s.hero}><div><span className={s.free}>자동차 학과시험 · 전 기능 무료</span><h1>운전면허 필기</h1><p>최신 공식 문제은행으로 자신 있게 합격하세요.</p></div><div className={s.road} aria-hidden="true">🚘</div></header><nav className={s.tabs}>{Object.entries(tabs).map(([k,v])=><button key={k} className={view===k?s.active:''} onClick={()=>navigate(k)}>{v}</button>)}</nav>
 {view==='home'&&<><div className={s.metrics}><div><strong>{drivingBank.questionCount.toLocaleString("ko-KR")}</strong>공식 문제은행</div><div><strong>40문항</strong>40분 모의고사</div><div><strong>{answered}</strong>학습 완료</div></div><div className={s.cards}>{[['mock','⏱','실전 모의고사','40문항 · 40분 · 100점 · 유형·주제별 균형 출제'],['practice','📚','주제별 문제은행','유형·주제 선택, 대형·특수 집중 학습'],['summary','📝','시험 전날 요약노트','핵심 법규·숫자·안전표지·대형특수'],['wrong','🔁','오답 복습',`복습 필요 ${pendingQuestions.length}문항 · 반복 오답 집중 학습`]].map(([k,icon,title,desc])=><button key={k} className={k==='mock'?s.mockCard:''} onClick={()=>navigate(k)}><span>{icon}</span><h2>{title}</h2><p>{desc}</p><b>{k==='mock'?'모의고사 시작 →':'시작하기 →'}</b></button>)}</div><section className={s.card}><h2>시험 안내</h2><p>자동차 1종·2종 학과시험은 40문항, 40분입니다. 1종 70점 이상, 2종 60점 이상 합격입니다.</p><p>{drivingBank.effectiveDate} 시행 문제은행 · 한국도로교통공단 공개 자료</p><a href="https://www.safedriving.or.kr/dtGuide/selectDtGuide08.do" target="_blank" rel="noreferrer">공식 시험 안내 ↗</a></section></>}
 {view==='summary'&&<SummaryNotes bank={bank} topics={topicsById} chapterId={summaryChapter} onChapter={id=>{setSummaryChapter(id);requestAnimationFrame(()=>document.getElementById('driving-note-top')?.scrollIntoView({block:'start'}))}} onPractice={key=>{navigate('practice');if(key==='signs')setCategory('sign');else setTopic(key)}} onQuestion={id=>{navigate('practice');setSearch(String(id))}} onMock={()=>navigate('mock')}/>}
 {view==='record'&&<section className={s.card}><h2>내 학습 기록</h2><div className={s.metrics}><div><strong>{answered}/{drivingBank.questionCount}</strong>학습 진도</div><div><strong>{answered?Math.round(correct/answered*100):0}%</strong>정답률</div><div><strong>{pendingQuestions.length}</strong>복습 필요</div></div><h3>모의고사 기록</h3>{progress.mocks.length?progress.mocks.map((a,i)=><p key={i}>{new Date(a.date).toLocaleString('ko-KR')} · {a.correct}/{a.total} 정답 {a.score!==undefined&&`· ${a.score}점 · ${licenseLabel(a.license??'1')} ${a.score>=passThreshold(a.license??'1')?'합격':'불합격'}${a.fullBank===undefined?'':a.fullBank?' · 전체 범위':' · 집중 학습'}`}</p>):<p>아직 응시 기록이 없습니다.</p>}<p>이 기기에 학습 기록을 저장합니다.</p></section>}
 {view==='mock'&&!mock.length&&<section className={s.card}><h2>실전 모의고사</h2><p>40문항 · 40분 · 유형·주제별 균형 출제</p><label>응시 유형 <select value={license} onChange={e=>{setLicense(e.target.value);setIncludeSpecialty(true)}}>{LICENSE_OPTIONS.map(option=><option key={option.value} value={option.value}>{option.label} ({passThreshold(option.value)}점 기준)</option>)}</select></label><div className={s.explanation}><strong>{poolCount.toLocaleString('ko-KR')}문항 출제 범위</strong>{ordinary?<><fieldset className={s.scopePicker}><legend>출제 범위 선택</legend><label><input type="radio" name="driving-scope" checked={includeSpecialty} onChange={()=>setIncludeSpecialty(true)}/> 전체 문제은행 ({drivingBank.questionCount.toLocaleString('ko-KR')}문항)</label><label><input type="radio" name="driving-scope" checked={!includeSpecialty} onChange={()=>setIncludeSpecialty(false)}/> 보통면허 집중 학습 ({focusCount.toLocaleString('ko-KR')}문항)</label></fieldset><p>집중 학습은 대형·특수 관련 문항을 제외한 학습용 범위입니다. 공단은 최신 면허별 세부 출제 범위를 공개하지 않았습니다.</p></>:<p>공통 문항과 대형·특수 관련 문항을 함께 출제합니다.</p>}</div><p>문장형 17문항(2점)·4문항(3점), 사진형 7문항(3점), 일러스트형 6문항(3점), 표지형 5문항(2점), 동영상형 1문항(5점) · 총 100점</p><p className={s.source}>문제은행의 주제별 비중을 기준으로 골고루 무작위 출제합니다. 세부 주제의 실제 시험 배정 비율은 공개되지 않았습니다. <a href="https://mhgo.kr/%EC%9A%B4%EC%A0%84%EB%A9%B4%ED%97%88-%EB%AA%A8%EC%9D%98%EA%B3%A0%EC%82%AC" target="_blank" rel="noreferrer">배점 기준</a></p><button className={s.primary} onClick={start} disabled={!bank.length}>시험 시작</button></section>}
 {view==='wrong'&&!reviewActive&&<section className={s.reviewOverview} aria-label="오답 학습 현황">
  <div className={s.reviewHeading}><div><h2>오답노트</h2><p>연속 {MASTERY_STREAK}번 정답이면 복습 완료 · 다시 틀리면 복습 목록에 추가</p></div>{sortedReview.length>0?<button className={s.primary} onClick={()=>startReview(sortedReview)}>복습 시작 →</button>:<button className={s.primary} onClick={()=>navigate('mock')}>실전 모의고사 →</button>}</div>
  <div className={s.reviewMetrics}>{([['pending',pendingQuestions.length],['repeat',repeatedQuestions.length],['unanswered',unansweredQuestions.length],['mastered',masteredCount]] as const).map(([key,count])=><button key={key} aria-pressed={reviewStatus===key} onClick={()=>selectReviewStatus(key)} className={reviewStatus===key?s.reviewMetricActive:''}><strong>{count}</strong><span>{reviewStatuses[key]}</span></button>)}</div>
  {pendingQuestions.length>0&&<div className={s.weakTopics}><h3>복습이 필요한 주제</h3>{[...weakTopics.entries()].sort((a,b)=>b[1]-a[1]).slice(0,6).map(([key,count])=><button key={key} onClick={()=>{selectReviewStatus('pending');setTopic(key)}}><span>{TOPIC_LABELS[key]}</span><i><b style={{width:`${count/pendingQuestions.length*100}%`}}/></i><strong>{count}문항</strong></button>)}</div>}
  <div className={s.reviewStatusRow}><label>상태<select aria-label="복습 상태" value={reviewStatus} onChange={e=>selectReviewStatus(e.target.value as ReviewStatus)}>{Object.entries(reviewStatuses).map(([key,label])=><option key={key} value={key}>{label}</option>)}</select></label><label>오답 출처<select aria-label="오답 출처" value={reviewSource} onChange={e=>{setReviewSource(e.target.value as ReviewSource|'all');clearFilters()}}><option value="all">전체 출처</option>{Object.entries(reviewSources).map(([key,label])=><option key={key} value={key}>{label}</option>)}</select></label><label>정렬<select aria-label="오답 정렬" value={reviewSort} onChange={e=>{setReviewSort(e.target.value);setReviewPage(0)}}><option value="misses">오답 많은 순</option><option value="recent">최근 오답 순</option></select></label></div>
 </section>}
 {reviewActive&&<section className={s.reviewSession}><div className={s.reviewHeading}><div><h2>오답 복습</h2><p>{reviewDone} / {wrongIds.length}문항 확인 · {reviewCorrect}문항 정답</p></div><button onClick={endReview}>복습 목록으로</button></div><progress max={wrongIds.length} value={reviewDone}/>{reviewDone===wrongIds.length&&<div className={s.reviewComplete}><strong>선택한 문항 복습 완료</strong><button className={s.primary} onClick={endReview}>오답노트 돌아가기 →</button></div>}</section>}
 {(['practice','signs'].includes(view)||view==='wrong'&&!reviewActive)&&<section className={s.filters} aria-label="문제 필터">
  <div className={s.filterControls}>
   <label className={s.topicControl}>주제 선택<select aria-label="주제 선택" value={topic} onChange={e=>selectTopic(e.target.value)}><option value="all">전체 주제 ({viewBank.length.toLocaleString('ko-KR')}문항)</option>{Object.entries(TOPIC_LABELS).filter(([key])=>topicCounts.has(key)).map(([key,label])=><option key={key} value={key}>{label} ({topicCounts.get(key)?.toLocaleString('ko-KR')}문항)</option>)}</select></label>
   <label className={s.searchControl}>검색<input aria-label="문제 검색" placeholder="문항 번호 또는 검색어" value={search} onChange={e=>{setSearch(e.target.value);setReviewPage(0);move(0)}}/></label>
  </div>
  {view!=='signs'&&<div className={s.typeFilters} aria-label="문항 유형">{Object.entries(categories).map(([k,v])=><button key={k} aria-pressed={category===k} disabled={k!=='all'&&!typeCounts.has(k)} className={category===k?s.active:''} onClick={()=>{setCategory(k);setReviewPage(0);move(0)}}>{v} <small>{(k==='all'?topicBank.length:typeCounts.get(k)??0).toLocaleString('ko-KR')}</small></button>)}</div>}
  <div className={s.filterStatus}><strong aria-live="polite">{filtered.length.toLocaleString('ko-KR')}문항</strong>{(topic!=='all'||category!=='all'||search)&&<button onClick={clearFilters}>필터 초기화</button>}</div>
 </section>}
 {view==='wrong'&&!reviewActive&&bank.length>0&&<section className={s.reviewList} aria-label="복습 문제 목록">
  {sortedReview.length>0?<><div className={s.reviewHeading}><div><h2>{reviewStatuses[reviewStatus]} {sortedReview.length}문항</h2><p>문제를 선택하면 해당 문항부터 복습을 시작합니다.</p></div></div><div className={s.reviewRows}>{sortedReview.slice(reviewPage*REVIEW_PAGE_SIZE,(reviewPage+1)*REVIEW_PAGE_SIZE).map(question=>{const entry=progress.review[question.id];return <button key={question.id} onClick={()=>startReview([question,...sortedReview.filter(item=>item.id!==question.id)])}><span className={s.reviewRowNumber}>{question.id}번</span><span className={s.reviewRowBody}><strong>{question.question}</strong><small>{TOPIC_LABELS[topicsById.get(question.id)??'']} · {categories[question.type]} · {entry.sources.map(source=>reviewSources[source]).join(' · ')}</small></span><span className={s.reviewRowBadge}><b>{entry.misses}회 오답</b><small>{isMastered(entry)?'복습 완료':`연속 정답 ${entry.correctStreak}/${MASTERY_STREAK}`}</small></span></button>})}</div>{sortedReview.length>REVIEW_PAGE_SIZE&&<div className={s.actions}><button disabled={reviewPage===0} onClick={()=>setReviewPage(p=>p-1)}>‹ 이전</button><span>{reviewPage+1} / {Math.ceil(sortedReview.length/REVIEW_PAGE_SIZE)}</span><button disabled={(reviewPage+1)*REVIEW_PAGE_SIZE>=sortedReview.length} onClick={()=>setReviewPage(p=>p+1)}>다음 ›</button></div>}</>:<div className={s.reviewEmpty}><h3>{historyQuestions.length===0?'아직 틀린 문제가 없어요.':pendingQuestions.length===0&&reviewStatus==='pending'?'복습할 오답을 모두 마쳤어요!':'조건에 맞는 오답이 없습니다.'}</h3><p>{historyQuestions.length===0?'모의고사와 문제은행에서 틀린 문제는 자동으로 모입니다.':'상태나 주제 필터를 변경해 다른 오답을 확인할 수 있어요.'}</p>{historyQuestions.length===0?<button className={s.primary} onClick={()=>navigate('mock')}>실전 모의고사 시작 →</button>:<button onClick={()=>selectReviewStatus('all')}>전체 오답 이력 보기</button>}</div>}
 </section>}
 {error&&<p role="alert">문제은행을 불러오지 못했습니다. 새로고침해주세요.</p>}
 {!bank.length&&!error&&<p>공식 문제은행 불러오는 중…</p>}
 {(['practice','signs'].includes(view)||reviewActive||view==='mock'&&mock.length>0)&&bank.length>0&&(q?<section className={s.card}><div className={s.qhead}><b>{categories[q.type]} · {Math.min(index+1,list.length)} / {list.length}{view==='mock'&&` · ${pointValue(q)}점`}</b>{view==='mock'&&!finished?<strong>{Math.floor(remaining/60)}:{String(remaining%60).padStart(2,'0')} 남음</strong>:<span>공식 {q.id}번{view!=='mock'&&` · ${TOPIC_LABELS[topicsById.get(q.id)??'']??''}`}</span>}</div>{view==='mock'&&<div className={s.numbers}>{mock.map((item,i)=><button key={item.id} className={i===index?s.active:responses[item.id]?.length?s.marked:''} onClick={()=>move(i)}>{i+1}</button>)}</div>}{view==='mock'&&finished&&<div className={s.result}><b>{calculateScore(mock,responses)} / 100점 · {calculateScore(mock,responses)>=passThreshold(license)?'합격':'불합격'} ({licenseLabel(license)} 기준 {passThreshold(license)}점)</b>{mockMissed.length>0&&<button className={s.primary} onClick={()=>{navigate('wrong');startReview(mockMissed)}}>이번 시험 오답 {mockMissed.length}문항 복습 →</button>}<button onClick={start}>다시 응시</button><button onClick={()=>{setMock([]);setResponses({});setDeadline(0);setFinished(false);move(0)}}>응시 유형 변경</button></div>}<h2>{q.question}</h2><p>정답 {q.answers.length}개 선택</p>{q.image&&<img className={s.questionImage} src={q.image} alt={`공식 문제은행 ${q.id}번 그림 및 문항`}/>} {q.video&&<div><video key={q.id} controls playsInline preload="metadata" src={`${drivingBank.videoBase}/${q.id}.mp4`} className={s.video}/><a href={q.video} target="_blank" rel="noreferrer">공식 영상 열기 / 다운로드 ↗</a></div>}
 <div className={s.options}>{q.options.map((o,i)=><button key={i} onClick={()=>choose(i+1)} disabled={showAnswer} className={showAnswer&&q.answers.includes(i+1)?s.right:showAnswer&&picked.includes(i+1)?s.incorrect:picked.includes(i+1)?s.selected:''}><span>{i+1}</span>{o}</button>)}</div>
 {showAnswer?<div className={s.explanation}><h3>{isCorrect(q,picked)?'정답입니다!':'정답 '+q.answers.join(', ')+'번'}</h3><p>{q.explanation||"공식 문제은행에 별도 해설이 수록되어 있지 않습니다."}</p>{reviewActive&&<div className={s.reviewFeedback}><strong>{isMastered(progress.review[q.id])?'복습 완료':`연속 정답 ${progress.review[q.id].correctStreak}/${MASTERY_STREAK} · 누적 오답 ${progress.review[q.id].misses}회`}</strong>{reviewInitial[q.id]?.lastWrongChoices!==undefined&&<p>지난 오답 {reviewInitial[q.id].lastWrongChoices?.length?reviewInitial[q.id].lastWrongChoices?.map(choice=>`${choice}번 ${q.options[choice-1]}`).join(' / '):'미응답'}</p>}</div>}</div>:view!=='mock'&&<button className={s.primary} disabled={selection.length!==q.answers.length} onClick={grade}>정답 확인</button>}
 <div className={s.actions}><button disabled={index===0} onClick={()=>move(index-1)}>‹ 이전</button>{view==='mock'&&!finished&&<button className={s.primary} onClick={()=>{if(window.confirm('모의고사를 제출하시겠습니까?'))finish()}}>시험 제출</button>}<button disabled={index>=list.length-1} onClick={()=>move(index+1)}>다음 ›</button></div></section>:<section className={s.card}><p>해당 문항이 없습니다.</p>{(topic!=='all'||category!=='all'||search)&&<button className={s.primary} onClick={clearFilters}>전체 문제 보기</button>}</section>)}
 <footer className={s.source}>출처: 한국도로교통공단 <a href={drivingBank.source} target="_blank" rel="noreferrer">공식 문제은행 ({drivingBank.effectiveDate} 시행)</a> · <Link href="/">기출노트 홈</Link></footer></div>;
}
