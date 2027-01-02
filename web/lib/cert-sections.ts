import type { PoolData } from "./pool-notes";
import beautyNailSections from "./beauty-nail-section-map.json";
import electricianSections from "./electrician-section-map.json";

type Section = { id: string; title: string };
type Curriculum = { width?: number; ends?: number[]; sections: Section[]; order?: (date: string) => number[] };

const sections = (titles: string[]) => titles.map((title, index) => ({ id: `s${index + 1}`, title }));
const curricula: Record<string, Curriculum> = {
  "전산회계-1급": { ends: [8, 12, 15], sections: sections(["재무회계", "원가회계", "세무회계"]) },
  "전산회계-2급": { ends: [15], sections: sections(["회계원리"]) },
  "전산세무-1급": { ends: [5, 10, 15], sections: sections(["재무회계", "원가회계", "세무회계"]) },
  "전산세무-2급": { ends: [5, 10, 15], sections: sections(["재무회계", "원가회계", "세무회계"]) },
  "한식조리기능사": { ends: [15, 30, 50, 60], sections: sections(["식품위생 및 법규", "식품학", "조리이론 및 원가관리", "공중보건"]) },
  "제빵기능사": { ends: [15, 30, 45, 50, 60], sections: sections(["과자류 제조", "빵류 제조", "재료과학", "영양", "식품위생"]) },
  "제과기능사": { ends: [15, 30, 45, 50, 60], sections: sections(["과자류 제조", "빵류 제조", "재료과학", "영양", "식품위생"]) },
  "컴퓨터활용능력-1급": { width: 20, sections: sections(["컴퓨터 일반", "스프레드시트 일반", "데이터베이스 일반"]) },
  "컴퓨터활용능력-2급": { width: 20, sections: sections(["컴퓨터 일반", "스프레드시트 일반"]) },
  "미용사일반": { ends: [20,30,40,50,60], sections: sections(["미용이론", "공중보건학", "소독학", "피부학·화장품학", "공중위생관리법규"]) },
  "미용사피부": { ends: [18,27,34,40,47,55,60], sections: sections(["피부미용학", "피부학", "해부생리학", "피부미용기기학", "화장품학", "공중위생학", "공중위생관리법규"]) },
  "미용사네일": { ends: [7,14,21,28,35,50,60], sections: sections(["공중보건학", "소독학", "피부학", "공중위생관리법규", "화장품학", "네일미용개론", "네일미용기술"]) },
  "정보처리기사": { ends: [40,60,80,100], sections: sections(["소프트웨어 개발", "데이터베이스 구축", "프로그래밍 언어 활용", "정보시스템 구축관리"]) },
  "정보처리산업기사": { width: 20, sections: sections(["데이터베이스", "전자계산기 구조", "시스템 분석 및 설계", "운영체제", "정보통신개론"]) },
  "정보처리기능사": { ends: [20,30,50,60], sections: sections(["전자계산기 일반", "패키지 활용", "PC 운영체제", "정보통신 일반"]) },
  "정보처리기능사-실기베타": { width: 5, sections: sections(["데이터베이스", "신기술 동향", "전산 영어"]) },
  "정보보안기사": { width: 20, sections: sections(["시스템 보안", "네트워크 보안", "애플리케이션 보안", "정보보안 일반", "정보보안 관리 및 법규"]) },
  "정보보안산업기사": { width: 20, sections: sections(["시스템 보안", "네트워크 보안", "애플리케이션 보안", "정보보안 일반"]) },
  "정보처리기사구": { width: 20, sections: sections(["데이터베이스", "전자계산기 구조", "운영체제", "소프트웨어 공학", "데이터 통신"]) },
  "산업안전기사": { width: 20, sections: sections(["산업재해 예방 및 안전보건교육", "인간공학 및 위험성 평가·관리", "기계·기구 및 설비 안전 관리", "전기설비 안전 관리", "화학설비 안전 관리", "건설공사 안전 관리"]) },
  "전기기사": { width: 20, sections: sections(["전기자기학", "전력공학", "전기기기", "회로이론 및 제어공학", "전기설비기술기준"]) },
  "전기기능사": { width: 20, sections: sections(["전기이론", "전기기기", "전기설비"]) },
  "산업안전산업기사": { width: 20, sections: sections(["산업재해 예방 및 안전보건교육", "인간공학 및 위험성 평가·관리", "기계·기구 및 건설공사 안전관리", "전기 및 화학설비 안전 관리"]), order: () => [0,1,2,3,2] },
  "전기공사산업기사": { width: 20, sections: sections(["전기응용", "전력공학", "전기기기", "회로이론", "전기설비기술기준"]) },
  "전기공사기사": { width: 20, sections: sections(["전기응용 및 공사재료", "전력공학", "전기기기", "회로이론 및 제어공학", "전기설비기술기준"]) },
  "전기산업기사": { width: 20, sections: sections(["전기자기학", "전력공학", "전기기기", "회로이론", "전기설비기술기준"]) },
  "소방설비산업기사기계": { width: 20, sections: sections(["소방원론", "소방유체역학", "소방관계법규", "소방기계시설의 구조 및 원리"]) },
  "소방설비산업기사전기": { width: 20, sections: sections(["소방원론", "소방전기일반", "소방관계법규", "소방전기시설의 구조 및 원리"]) },
  "소방설비기사전기분야": { width: 20, sections: sections(["소방원론", "소방전기일반", "소방관계법규", "소방전기시설의 구조 및 원리"]) },
  "소방설비기사기계분야": { width: 20, sections: sections(["소방원론", "소방유체역학", "소방관계법규", "소방기계시설의 구조 및 원리"]) },
  "건설안전산업기사": { ends: [20,40,80,100], sections: sections(["산업재해 예방 및 안전보건교육", "인간공학 및 위험성 평가·관리", "건설재료및시공", "건설공사 안전 관리"]) },
  "건설안전기사": { ends: [40,60,80,100,120], sections: sections(["산업재해 예방 및 안전보건교육", "인간공학 및 위험성 평가·관리", "건설재료", "건설시공", "건설공사 안전 관리"]), order: () => [0,1,3,2,4] },
  "위험물기능사": { ends: [20, 60], sections: sections(["화재예방과 소화방법", "위험물의 화학적 성질 및 취급"]) },
  "위험물산업기사": { width: 20, sections: sections(["물질의 물리·화학적 성질", "화재예방과 소화방법", "위험물 성상 및 취급"]) },
  "공인중개사-1차": { width: 40, sections: sections(["부동산학개론", "민법 및 민사특별법"]) },
  "공인중개사-2차": {
    width: 40,
    sections: sections(["공인중개사법령 및 중개실무", "부동산공법", "부동산공시법령 및 부동산 관련 세법"]),
    order: date => date < "2017-01-01" ? [0, 2, 1] : [0, 1, 2],
  },
};

export function certificateSections(stem: string): Section[] {
  return curricula[stem]?.sections ?? [];
}

export function certificateSectionFor(pool: Pick<PoolData, "stem" | "dates">, paper: number, number: number) {
  const curriculum = curricula[pool.stem];
  const date = pool.dates[paper]?.[1];
  if (!curriculum || !date || !Number.isInteger(number) || number < 1) return undefined;
  if (pool.stem === "제빵기능사" && pool.dates[paper][0] === "j820090712") return number <= 15 ? "s2" : number <= 30 ? "s3" : number <= 35 ? "s4" : number <= 45 ? "s5" : "s1";
  if (pool.stem === "전산회계-1급" && number === 13) {
    const session = Number(pool.dates[paper][0].slice(5, -2));
    if (session <= 56 && session !== 55 && session !== 27) return "s2";
  }
  if (pool.stem === "전산회계-1급" && number === 9 && ["h111005300", "h111005100", "h111005000", "h111003800"].includes(pool.dates[paper][0])) return "s1";
  if (pool.stem === "전산세무-2급" && pool.dates[paper][0] === "h311003900") {
    if (number === 2) return "s3";
    if (number === 4) return "s2";
    if (number === 9 || number === 15) return "s1";
  }
  if (pool.stem === "미용사네일") {
    const mixed = (beautyNailSections as Record<string, number[]>)[pool.dates[paper][0]];
    if (mixed) return curriculum.sections[mixed[number - 1] - 1]?.id;
  }
  if (pool.stem === "전기기능사") {
    const historical = (electricianSections as Record<string, number[]>)[pool.dates[paper][0]];
    if (historical) return curriculum.sections[historical[number - 1] - 1]?.id;
  }
  if (pool.stem === "정보처리기능사" && pool.dates[paper][0] === "j120010429") {
    const blocks = [
      [1,5,7,10,12,13,14,15,17,19,26,27,31,42,43,48,50,55,56,60],
      [2,11,16,20,21,24,30,39,49,54],
      [3,4,6,9,18,25,28,29,32,34,35,36,40,44,46,47,51,53,58],
      [8,22,23,33,37,38,41,45,52,57,59],
    ];
    return curriculum.sections[blocks.findIndex(block => block.includes(number))]?.id;
  }
  const block = curriculum.ends ? curriculum.ends.findIndex(end => number <= end) : Math.floor((number - 1) / curriculum.width!);
  return curriculum.sections[curriculum.order ? curriculum.order(date)[block] : block]?.id;
}

export function certificateSectionPool(pool: PoolData, section: string): PoolData {
  if (!certificateSections(pool.stem).some(item => item.id === section)) return pool;
  const matches = (paper: number, number: number) => certificateSectionFor(pool, paper, number) === section;
  const concepts: PoolData["concepts"] = pool.concepts.flatMap(([name, notes, refs]) => {
    const selectedRefs = refs.filter(([paper, number]) => matches(paper, number));
    const selectedNotes = notes.filter(note => matches(note[3], note[4]));
    // A concept may have been reviewed already in a different subject section.
    // Reuse its existing study material with the new section's verified citation.
    const reviewedRef=selectedRefs.find(([p])=>pool.reviewedPapers?.includes(pool.dates[p][0]));
    if(reviewedRef&&!selectedNotes.length&&notes.length){
      const [p,n]=reviewedRef;
      selectedNotes.push(...notes.map(note=>{const copy=[...note] as typeof note;copy[3]=p;copy[4]=n;return copy;}));
    }
    return selectedRefs.length ? [[name, selectedNotes, selectedRefs]] : [];
  });
  const unlinked = pool.unlinked.filter(([paper, number]) => matches(paper, number));
  const linked = new Set(concepts.flatMap(([, , refs]) => refs.map(([paper, number]) => `${paper}:${number}`))).size;
  const cards = concepts.flatMap(([, notes]) => notes);
  return { ...pool, concepts, unlinked, meta: { ...pool.meta, questions: linked + unlinked.length, linked, concepts: concepts.length, cards: cards.length, drills: cards.filter(note => note[7] !== "summary").length } };
}
