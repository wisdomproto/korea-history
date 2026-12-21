import type { Question } from "./types";

// 국사편찬위원회 한국사능력검정시험 원문. 공개 자료실의 첨부파일에서 선택지 부분만 추출.
// 41회 고급 p.1,4 · 42회 고급 p.3 · 57회 심화 p.8 · 60회 심화 p.3
const archives: Record<number,string> = {
  41: "https://gosi.lawschool.co.kr/nlawschool/board/infomation/view.asp?bbsCode=38&field=4&keyfield=&keyword=&mnNum=5&mock_type=&num=81016&pageNo=3&s_flag=&s_mid_code=&subMnNum=1",
  42: "https://psat.lawschool.co.kr/nlawschool/board/infomation/view.asp?bbsCode=38&field=4&keyfield=&keyword=&mnNum=5&mock_type=&num=82657&pageNo=1&s_flag=&s_mid_code=&subMnNum=1",
  57: "https://app.lawschool.co.kr/nlawschool/board/infomation/view.asp?bbsCode=35&field=4&keyfield=&keyword=&mnNum=4&mock_type=&num=98764&pageNo=1&s_flag=&s_mid_code=&subMnNum=1",
  60: "https://www.lawschool.co.kr/nlawschool/board/infomation/view.asp?bbsCode=38&field=4&keyfield=&keyword=&mnNum=5&mock_type=&num=101184&pageNo=1&s_flag=&s_mid_code=&subMnNum=1",
};
const photoQuestions = new Set([41004, 41017, 42010, 60010]);

export function originalPaper(id: number) {
  return photoQuestions.has(id) || id === 57032 ? archives[Math.floor(id / 1000)] : undefined;
}

// Use the local evidence only for missing data, including older cached copies of these exams.
export function withMissingChoices(q: Question): Question {
  if (!originalPaper(q.id) || q.choices.some(Boolean) || q.choiceImages?.some(Boolean)) return q;
  if (q.id === 57032) return { ...q, choices: ["㉠", "㉡", "㉢", "㉣", "㉤"] };
  const dir = "/exam-questions/" + Math.floor(q.id / 1000) + "/" + q.questionNumber;
  return { ...q, choiceImages: q.choices.map((_, i) => dir + "-" + (i+1) + ".png") };
}
