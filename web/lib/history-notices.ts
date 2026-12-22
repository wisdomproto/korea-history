import schedule from "./history-schedule.json";
import type { Announcement } from "./announcements";

const day = 86_400_000;
const md = (s:string) => Number(s.slice(5,7)) + "/" + Number(s.slice(8,10));

export function historyNotices(now:Date, available:number[]):Announcement[] {
  const notices:Announcement[]=[];
  const t=now.getTime();
  const first = schedule.rounds[0];
  if (t < Date.parse(first.start) - 14 * day) {
    notices.push({id:"history-schedule-2027", emoji:"📅", href:schedule.source,
      text:"2027 한능검 일정 공개 · 첫 시험 "+md(first.date)+" · "+md(first.start)+"부터 원서 접수"});
  }
  for(const r of schedule.rounds){
    const start=Date.parse(r.start), end=Date.parse(r.end);
    const extra=Date.parse(r.extra), until=Date.parse(r.until);
    const exam=Date.parse(r.date+"T00:00:00+09:00");
    const label=r.round+"회 한능검";
    const post=(stage:string,text:string,href=schedule.source)=>{
      notices.push({id:"history-"+r.round+"-"+stage,text:label+" · "+text,href,emoji:"📢"});
    };
    if(t<start-14*day || t>=exam+21*day)continue;
    if(t<start)post("soon",md(r.start)+" 오전 10시부터 지역별 접수");
    else if(t<end)post("open","정기 접수 "+md(r.end)+" 17시 마감 · 지역별 일정 확인","https://www.historyexam.go.kr/");
    else if(t<extra)post("extra-soon","취소 좌석 접수 "+md(r.extra)+" "+r.extra.slice(11,13)+"시부터");
    else if(t<until)post("extra","취소 좌석 접수 "+md(r.until)+" 17시 마감","https://www.historyexam.go.kr/");
    else if(t<exam)post("study",md(r.date)+" 시험 D-"+Math.ceil((exam-t)/day)+" · 요약노트로 복습하기","/notes");
    else if(t<exam+12*3600000)post("today","오늘 시험 · 수험표와 신분증을 확인하세요","https://www.historyexam.go.kr/");
    else if(available.includes(r.round))post("ready","심화 기출과 해설이 올라왔어요",`/exam/${r.round}/1`);
    else if(t<exam+3*day)post("waiting","수고하셨어요! 공식 시험자료실 확인하기","https://www.historyexam.go.kr/pst/list.do?bbs=dat");
  }
  return notices.reverse();
}
