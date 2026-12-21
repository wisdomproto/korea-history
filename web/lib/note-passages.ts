import type { HistoryEvent } from "./history-events";

// Only existing text may be used as an excerpt or a link target. A year alone
// cannot disambiguate rows, especially in the Korean War and modern history.
export const comparable = (s: string) => s.toLowerCase().replace(/[^a-z0-9가-힣]/g, "");

const aliases: Record<string, string[]> = {
  "n312-1450": ["농민 수공업자 상인", "신분 구조"],
  "gyeongguk": ["경국대전", "서얼 첩에게서", "문과 응시 불가"],
  "n307-1575": ["이조전랑", "동인 vs 서인"],
  "n712-1987-4": ["제9차 헌법 개정", "1987년 10월 27일", "5년 단임"],
  "n104-400": ["신라에 원군", "왜구 격퇴"],
  "n706-1950": ["미지상군 참전"], "n706-1950-2": ["작전 지휘권 이양"],
  "n706-1950-4": ["인천상륙작전"], "n706-1950-5": ["서울 수복"],
  "n706-1950-6": ["평양 탈환"], "n706-1951": ["서울 함락 및 후퇴"],
  "n706-1951-1": ["서울 재탈환"], "n706-1953-1": ["한미상호방위조약"],
  "n104-475": ["개로왕", "한성 함락"], "n104-475-1": ["웅진 천도"],
  "n707-1960": ["3·15 부정선거"], "n712-1987-3": ["6·29 선언"],
};

export function notePassages(html: string, events: HistoryEvent[]) {
  const body = html.replace(/<div class="note">([\s\S]*?)<\/div>/gi, "<p>$1</p>");
  const rows = Array.from(body.matchAll(/<(tr|li|p|h[2-5])\b[^>]*>([\s\S]*?)<\/\1>/gi), m => {
    const text = m[2].replace(/<\/t[hd]>/gi, " · ").replace(/<[^>]*>/g," ")
      .replace(/&nbsp;|&#160;/gi," ").replace(/&amp;/g,"&").replace(/&quot;/g,'"')
      .replace(/\s+/g," ").replace(/ · $/,"").trim();
    return {text, key: comparable(text)};
  }).filter(row => row.key.length >= 3 && row.text.length <= 270);
  const passages: Record<string,string> = {};
  for (const event of events) {
    const title = comparable(event.title);
    const reign = event.title.match(/^([가-힣]+왕) 즉위$/)?.[1];
    const keys = new Set([...(aliases[event.id] ?? event.keywords),
      ...event.title.split(/(?:의 |과 |와 |에서 |·|《|》| 세계유산| 세계기록유산| 인류무형)/)]
      .map(comparable).filter(k => k.length >= 3 && !/^(대통령|고구려|조선시대|광개토대왕|장수왕|일본군|고려시대|위원회|독립운동|임시정부|한반도|경복궁|동북9성|직선제|대통령직선제|연해주|한양천도와)$/.test(k)));
    let best = 0;
    for (const row of rows) {
      if (/즉위$/.test(event.title) && !row.key.includes(String(event.year))) continue;
      const matches = [...keys].filter(k => row.key.includes(k));
      const length = Math.max(0, ...matches.map(k => k.length));
      const dated = event.year >= 100 && row.key.includes(String(event.year));
      const accession = dated && reign && row.key.startsWith(reign + event.year);
      if (!accession && !row.key.includes(title) && length < (dated ? 3 : 4) && matches.length < 2) continue;
      if (!dated && !event.dateLabel && /(?:^|\D)(?:1\d{3}|20\d\d)(?:년|[.·\s])/.test(row.text)) continue;
      const score = (dated ? 5 : 0) + length + matches.length + (row.key.includes(title) ? 8 : 0) - row.text.length / 160;
      if (score > best) {
        passages[event.id] = row.text;
        best = score;
      }
    }
  }
  return passages;
}
