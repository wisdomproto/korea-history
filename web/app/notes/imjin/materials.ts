import type { ImjinId } from "@/lib/imjin-links";

const commons = (filename: string) => "https://commons.wikimedia.org/wiki/File:" + encodeURIComponent(filename);
const publicDomain = { label: "퍼블릭 도메인", url: "https://creativecommons.org/publicdomain/mark/1.0/" };

export const materials = {
  guns: {
    event: "hansan", terms: ["화포", "총통", "발사체", "천자총통"],
    compare: "사진에서 조선 수군의 무기를 살펴본 뒤, 기출의 지명과 사건을 단서로 어느 해전이 이 시기에 들어갈지 생각해 보세요.",
    title: "조선의 화포와 발사체", type: "실물 사료", date: "조선 시대",
    alt: "국립진주박물관 진열대에 전시된 총통과 기다란 화살 모양의 발사체",
    prompt: "포구와 그 옆의 긴 발사체를 찾아보세요.",
    detail: "총통은 화약의 힘으로 발사체를 쏘는 무기다. 크기와 형태가 다른 화포를 비교하며 조선 수군이 넓은 바다에서 여러 전선을 펼친 이유를 생각해 보자.",
    caution: "당시 화포의 형태를 보여 주는 전시 사진이다. 사진 속 유물이 한산도 해전에 사용됐는지는 확인되지 않았다.",
    collection: "국립진주박물관 전시", credit: "Kang Byeong Kee · 2008",
    source: commons("Cheonjachongtong-etc.jpg"),
    license: { label: "CC BY 3.0", url: "https://creativecommons.org/licenses/by/3.0/" },
    info: "https://www.museum.go.kr/MUSEUM/contents/M0502000000.do?relicId=4635&schM=view",
  },
  diary: {
    event: "hansan", terms: ["난중일기", "임진장초"],
    compare: "사진은 이순신이 남긴 문헌입니다. 시험 자료에서 전쟁의 시기를 짐작할 수 있는 인물과 장소를 찾아보세요.",
    title: "난중일기와 임진장초", type: "문헌 사료", date: "1592~1598년",
    alt: "임진장초라고 적힌 표지와 붓으로 쓴 글이 펼쳐진 이순신 기록물 사진",
    prompt: "왼쪽 표지에 쓰인 ‘壬辰狀草’를 살펴보세요.",
    detail: "이순신이 전쟁 중 직접 남긴 일기가 『난중일기』다. 『임진장초』에는 조정에 전황을 알린 장계를 따로 옮겨 적었다. 같은 인물이 사적으로 쓴 일기와 공식 보고에 어떤 차이가 있을까?",
    caution: "이순신의 여러 기록물을 함께 찍은 사진이다. 펼쳐진 면을 특정 해전 당일의 일기로 단정할 수 없다.",
    collection: "아산 현충사", credit: "문화재청",
    source: commons("이순신_난중일기_및_서간첩_임진장초.jpg"), license: publicDomain,
    info: "https://www.heritage.go.kr/heri/cul/culSelectDetail.do?VdkVgwKey=11%2C00760000%2C34&pageNo=1_1_1_0",
  },
  dongnae: {
    event: "imjin", terms: ["동래부순절도", "변박"],
    compare: "그림은 성을 지킨 사람들을, 기출은 의병과 승병을 소개합니다. 이들은 어느 전쟁에서 활약했을까요?",
    title: "동래부순절도", type: "회화 사료", date: "1760년",
    alt: "성을 둘러싼 군대와 성 안의 전투를 위에서 내려다본 구도로 그린 동래부순절도",
    prompt: "성벽 안팎의 병사들은 각각 어디에 모여 있을까요?",
    detail: "1592년 송상현과 동래 사람들이 일본군에 맞선 장면이다. 화면 아래 성문에서 성벽을 따라 시선을 옮기며 공격하는 쪽과 방어하는 쪽을 찾아보자.",
    caution: "임진왜란이 일어난 뒤 168년이 지난 1760년에 변박이 그렸다. 당시 전투를 후대에 어떻게 기억했는지 보여 준다.",
    collection: "육군사관학교 육군박물관", credit: "변박",
    source: commons("동래부순절도_(東萊府殉節圖).jpg"), license: publicDomain,
    info: "https://www.heritage.go.kr/heri/cul/culSelectDetail.do?ccbaCpno=1121103920000&pageNo=1_1_1_0",
  },
  pyongyang: {
    event: "pyongyang-recovery", terms: ["평양성 전투도", "평양성 탈환도"],
    compare: "그림 속 성문과 기출의 가상 뉴스가 같은 전투를 다룹니다. 성을 되찾은 주체와 다음에 벌어질 일을 생각해 보세요.",
    title: "평양성 전투도", type: "회화 사료", date: "제작 연대 미상",
    alt: "평양성의 성문과 성벽 앞에 기마병과 보병이 깃발을 들고 모여 있는 그림",
    prompt: "깃발 아래 기마병들의 움직임을 따라가 보세요.",
    detail: "1593년 조선과 명의 연합군이 평양성을 되찾은 전투를 그렸다. 가운데 성문을 기준으로 병사들이 어느 방향에서 접근하는지 살펴보자.",
    caution: "1593년은 전투가 일어난 해다. 그림에 묘사된 병력의 수나 배치를 실제 규모로 해석하기는 어렵다.",
    collection: "국립중앙박물관", credit: "작자 미상",
    source: commons("Siege_of_Pyongyang_1593_01.jpg"), license: publicDomain,
    info: "https://jinju.museum.go.kr/kor/html/sub04/0402.html?GotoPage=3&mode=V&no=1bad8aa9467c821a472ddf742e39c8b7",
  },
  dispatch: {
    event: "noryang", terms: ["최희량", "전황 보고서", "임란첩보서목"],
    compare: "이 보고서는 1598년에 썼습니다. 기출의 평양성 탈환과 이 보고서 사이에 있었던 해전을 찾아보세요.",
    title: "최희량의 전황 보고서", type: "문헌 사료", date: "1598년",
    alt: "최희량의 임란첩보서목에 붉은 관인과 붓으로 쓴 글씨가 남아 있는 모습",
    prompt: "문서 위 붉은 인장과 손으로 쓴 표시를 찾아보세요.",
    detail: "흥양 현감 최희량이 이순신과 전라 감사에게 올린 보고 문서다. 일본군을 물리친 일과 수군에 배, 무기, 군량을 지원한 내용이 담겼다. 이순신의 확인 서명인 수결도 남아 있다.",
    caution: "노량 해전보다 앞선 1598년 3~7월의 기록이다. 전쟁 막바지 수군을 뒷받침한 보급 체계를 살펴볼 수 있다.",
    collection: "국립나주박물관 관리", credit: "Grampus · 2013",
    source: commons("최희량임란첩보서목_(660호).jpg"),
    license: { label: "CC BY-SA 3.0", url: "https://creativecommons.org/licenses/by-sa/3.0/" },
    info: "https://jinju.museum.go.kr/kor/html/sub04/0402.html?mode=V&no=6c3422ab14882d1898d6a1ac118b14e0",
  },
};
export type MaterialId = keyof typeof materials;
export function findMaterial(query: string) {
  const term = query.replace(/\s+/g, "");
  if (term.length < 2) return;
  return (Object.keys(materials) as MaterialId[]).find(id => {
    const source = materials[id];
    return [source.title, ...source.terms].some(t => t.replace(/\s+/g, "") === term);
  });
}

export const relatedMaterials: Record<ImjinId, MaterialId[]> = {
  imjin: ["dongnae", "diary"],
  hansan: ["guns", "diary"],
  "pyongyang-recovery": ["pyongyang"],
  myeongnyang: ["diary", "guns"],
  noryang: ["dispatch", "diary"],
};
