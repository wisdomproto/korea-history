// From web/ run node --import tsx --test scripts/imjin.test.ts
import assert from "node:assert/strict";
import { statSync } from "node:fs";
import test from "node:test";
import { getAllExams } from "../lib/data";
import { getNoteById } from "../lib/notes";
import { getImjinData, getStudyNotesIndex } from "../lib/imjin-data";
import { IMJIN_EVENTS, IMJIN_GUIDES, IMJIN_NOTE, SEQUENCE_QUESTIONS, findImjinEvent, imjinEvent } from "../lib/imjin";
import { findMaterial, materials, relatedMaterials } from "../app/notes/imjin/materials";

const { ids, practice } = getImjinData();

test("Only available questions count towards the unit practice set", () => {
  const local = new Set(getAllExams().flatMap(file => file.questions.map(q => q.id)));
  const linked = getNoteById(IMJIN_NOTE)!.relatedQuestionIds;
  assert.deepEqual(new Set(ids), new Set(linked.filter(id => local.has(id))));
  assert.equal(ids.length, new Set(ids).size);
  assert.equal(getStudyNotesIndex().find(n => n.id === IMJIN_NOTE)?.questionCount, ids.length);
});

test("Each explanation matches the original answer key, alternatives and event", () => {
  assert.deepEqual(SEQUENCE_QUESTIONS, [45024, 51023]);
  assert.deepEqual(new Set(practice.map(p => p.question.id)), new Set(Object.keys(IMJIN_GUIDES).map(Number)));
  for (const { question, exam } of practice) {
    const guide = IMJIN_GUIDES[question.id];
    assert.equal(question.id, exam.examNumber * 1000 + question.questionNumber);
    assert.ok(question.imageUrl || question.passage);
    assert.equal(imjinEvent(guide.event)?.question, question.id);
    assert.equal(guide.choices.length, question.choices.length);
    assert.ok(guide.reason);
    guide.choices.forEach((explanation, i) => assert.equal(!explanation, i + 1 === question.correctAnswer));
  }
});

test("Event and material searches lead to existing sources on the matching timeline", () => {
  assert.deepEqual(IMJIN_EVENTS.map(e => e.year), [1592, 1592, 1593, 1597, 1598]);
  assert.equal(findImjinEvent("한산도")?.id, "hansan");
  assert.equal(findImjinEvent("신석기"), undefined);
  assert.equal(findMaterial("난중 일기"), "diary");
  for (const event of IMJIN_EVENTS) {
    assert.equal(findImjinEvent(event.title)?.id, event.id);
    assert.ok(relatedMaterials[event.id].length);
    assert.ok(practice.some(item => item.question.id === event.question));
  }
  for (const [id, item] of Object.entries(materials)) {
    const found = findMaterial(item.title);
    const event = imjinEvent(item.event);
    assert.ok(event && found && relatedMaterials[event.id].includes(found));
    assert.equal(found, id);
    for (const suffix of [".jpg", "-thumb.webp"]) assert.ok(statSync("public/imjin/" + id + suffix).size);
    assert.ok(item.source && item.license.url && item.credit && item.collection);
  }
});
