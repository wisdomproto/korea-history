import plates from "./history-plates.json";
import type { Question } from "./types";
import type { ImageAppearance, StudySource } from "./source-types";

// Visually reviewed question images. The five entries correspond to the five
// answer choices; null means no verified match to a registered source.
type SourceKey = number | string;
const choices: Record<number, (SourceKey | null)[]> = {
  81006: [26,17,16,164,56],
  81018: [58,null,null,98,39],
  80003: [47,null,53,43,19],
  80013: [164,null,16,null,17],
  79006: [44,47,null,48,null],
  79011: [null,42,56,17,null],
  78009: [56,null,null,61,null],
  78014: [44,null,52,null,19],
  78026: [112,null,null,null,114],
  77004: [17,164,null,null,56],
  77013: [52,null,166,16,58],
  76004: [37,42,16,26,null],
  76017: [null,null,97,null,97],
  76027: [null,null,112,null,null],
  75003: [17,56,null,50,null],
  75018: [43,46,53,null,19],
  74013: [40,"heritage-goryeo-celadon",null,78,52],
  73006: [null,39,26,null,16],
  73026: [null,null,null,null,100],
  72017: [46,44,52,48,43],
  72023: [null,112,null,99,115],
  71007: [48,44,19,null,46],
  71016: [58,78,166,53,113],
  70027: [null,115,113,112,null],
  69006: [61,56,null,null,null],
  69016: [17,58,"heritage-goryeo-celadon",52,null],
  68010: [null,61,56,null,"heritage-seokguram"],
  68049: [98,null,7,110,168],
  67004: [46,44,null,19,43],
  67016: [60,null,58,38,null],
  66003: [null,56,42,null,17],
  66017: [52,null,53,null,null],
  65004: [16,39,164,56,40],
  65017: [81,null,80,79,null],
  65022: [100,114,null,99,116],
  64004: [null,56,27,40,17],
  64016: [52,58,null,null,null],
  63010: [46,44,43,48,52],
  63046: ["heritage-seokguram",null,null,55,61],
  62005: [19,null,43,null,30],
  60010: [56,null,null,null,55],
  61028: [116,null,null,null,114],
  59006: [26,null,"heritage-seokguram",17,52],
  59015: [56,38,19,80,null],
  57004: [null,55,null,56,null],
  57015: [79,null,null,81,80],
  57020: [54,43,47,44,null],
  56016: [46,48,null,52,53],
  56006: [107,null,null,null,90],
  56033: [116,null,100,114,112],
  56004: [44,null,58,null,null],
  55017: [60,null,null,58,null],
  54024: [null,null,116,100,null],
  54005: [41,41,41,41,null],
  53017: [null,47,53,43,52],
  53009: [null,57,null,38,60],
  53021: [null,110,167,97,null],
  52006: [null,56,null,null,55],
  52014: [null,80,81,null,79],
  51009: [44,47,43,null,null],
  51027: [111,99,113,112,null],
  50014: [null,"heritage-seokguram",null,61,null],
  49027: [97,null,168,110,167],
  48003: [37,164,26,39,null],
  47005: [17,null,39,null,42],
  47015: [58,null,null,38,60],
  47027: [null,116,null,114,100],
  46010: [null,44,null,19,47],
  45012: [98,167,null,168,110],
  44020: [54,44,47,null,43],
  43003: [null,null,56,null,39],
  43010: [30,47,19,52,43],
  43030: [113,null,null,116,114],
  42007: [41,41,41,41,null],
  42010: [44,47,null,53,54],
  42015: [38,58,null,60,null],
  41004: [27,null,null,56,null],
  41017: ["heritage-seokguram",null,53,null,null],
  40008: [null,56,null,27,null],
  40015: [52,53,47,44,null],
  40022: [116,null,100,114,99],
};

const stems: Record<number, SourceKey[]> = {
  68001: [6],
  72017: [53],
  75018: [58],
  79004: ["heritage-daeseong-tombs"],
  75012: ["heritage-yongjang-fortress"],
  68027: [87],
  66022: ["dongnae"],
  74021: ["dispatch"],
  47022: ["guns"],
  49032: ["heritage-russian-legation"],
  80003: [39],
  80013: [78],
};

// A representative artifact, reproduction or site may differ from the exact
// specimen/photo in an exam. Keep those matches explicitly marked.
const sameType = new Set<SourceKey>([
  7,26,37,41,42,55,78,97,98,107,110,164,167,168,
  "heritage-daeseong-tombs","guns",
]);
const appearances = new Map<string, ImageAppearance[]>();

function add(key: SourceKey, questionId: number, choice?: number) {
  const source = typeof key === "number" ? "plate-" + key : key;
  const items = appearances.get(source) ?? [];
  if (items.some(item => item.questionId === questionId && item.choice === choice)) return;
  items.push({questionId, choice, sameType: sameType.has(key)});
  appearances.set(source, items);
}

for (const [id, keys] of Object.entries(choices)) {
  keys.forEach((key, index) => {
    if (key !== null) add(key, Number(id), index + 1);
  });
}
for (const [id, keys] of Object.entries(stems)) {
  keys.forEach(key => add(key, Number(id)));
}

// The credited study-board photos also have manually reviewed image references.
for (const [id, photo] of Object.entries(plates.photos)) {
  const match = /^(\d+)회\s+(\d+)번\s+(?:지문|선지\s+(\d+))$/.exec(photo[6] ?? "");
  if (match) add(Number(id), Number(match[1]) * 1000 + Number(match[2]), match[3] ? Number(match[3]) : undefined);
}

export function withImageAppearances(item: StudySource, questions: ReadonlyMap<number, Question>): StudySource {
  const verified = appearances.get(item.key)?.filter(appearance => {
    const question = questions.get(appearance.questionId);
    if (!question) return false;
    if (!appearance.choice) return !!question.imageUrl;
    return !!(question.choiceImages?.[appearance.choice - 1] || (question.fullQuestionImage && question.imageUrl));
  }).sort((a,b) => b.questionId - a.questionId || (a.choice ?? 0) - (b.choice ?? 0));
  return verified?.length ? {...item, imageAppearances: verified} : item;
}
