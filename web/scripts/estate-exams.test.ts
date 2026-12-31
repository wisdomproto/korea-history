import assert from 'node:assert/strict';
import test from 'node:test';
import fs from 'node:fs';
import { estateExam, mergeEstateExams } from '../lib/estate-exams';
import { adaptCbtQuestion } from '../lib/cbt-adapter';

test('official 2025 and 2026 A-form exams have image questions, five choices, and answer attribution', () => {
  for (const part of [1,2]) {
    const stem=`공인중개사-${part}차`;
    const manifest=mergeEstateExams(stem,null)!;
    assert.equal(manifest.exams.length,2);
    assert.equal(manifest.category.questionCount,part===1?160:240);
    for (const entry of manifest.exams) {
      const paper=estateExam(stem,entry.exam_id)!;
      assert.equal(paper.questions.length,part===1?80:120);
      assert.deepEqual(paper.questions.map(q=>q.number),Array.from({length:paper.questions.length},(_,i)=>i+1));
      for (const q of paper.questions) {
        assert.equal(q.choices.length,5);
        assert.equal(q.choices.filter(c=>c.is_correct).length,1);
        assert.equal(q.choices.find(c=>c.is_correct)?.number,q.correct_answer);
        assert.ok(q.sourceUrl?.includes('q-net.or.kr'));
        assert.ok(q.answerSource?.includes('q-net.or.kr'));
        assert.ok(q.originalText);
        assert.ok(fs.existsSync(new URL(`../public${q.images?.[0].url}`,import.meta.url)));
      }
      const adapted=adaptCbtQuestion(paper.questions[0],1);
      assert.equal(adapted.fullQuestionImage,true);
      assert.equal(adapted.choiceCount,5);
      assert.equal(adapted.points,2.5);
    }
  }
  assert.equal(estateExam('산업안전기사','g120261031'),null);
});
