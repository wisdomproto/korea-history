import assert from 'node:assert/strict';
import { test } from 'node:test';
import express from 'express';
import { getChannelKey } from './services/content-constants.js';
import { ExamService, type ExamFile } from './services/exam.service.js';
import { ImageService } from './services/image.service.js';
import { PdfImportService } from './services/pdf-import.service.js';
import questionRoutes from './routes/question.routes.js';
import imageRoutes from './routes/image.routes.js';
import pdfRoutes from './routes/pdf-import.routes.js';

test('content channels resolve only to supported collections', () => {
  assert.equal(getChannelKey('longform'), 'longForm');
  assert.equal(getChannelKey('shortform'), 'shortForm');
  for (const key of ['blog', 'instagram', 'threads']) assert.equal(getChannelKey(key), key);
  for (const key of ['content', 'baseArticle', 'constructor', 'unknown']) assert.equal(getChannelKey(key), null);
});

test('editor routes preserve image removal and uploaded file contents', async t => {
  const file: ExamFile = {
    exam: { id: 1, examNumber: 1, examDate: '2026-01-01', examType: 'advanced', totalQuestions: 1, timeLimitMinutes: 80, isFree: true },
    questions: [{
      id: 1001, examId: 1, questionNumber: 1, content: 'sample', choices: ['a', 'b', 'c', 'd', 'e'],
      correctAnswer: 1, points: 1, era: '삼국', category: '문화', difficulty: 1, imageUrl: 'before.png',
    }],
  };
  t.mock.method(ExamService, 'getById', async () => file);
  const save = t.mock.method(ExamService, 'save', async () => file);
  const upload = t.mock.method(ImageService, 'save', async () => 'saved.png');
  const parse = t.mock.method(PdfImportService, 'parse', async () => []);
  const app = express();
  app.use(express.json());
  app.use('/questions', questionRoutes);
  app.use('/images', imageRoutes);
  app.use('/pdf', pdfRoutes);
  const server = app.listen(0, '127.0.0.1');
  t.after(() => { server.close(); });
  await new Promise(resolve => server.once('listening', resolve));
  const address = server.address();
  assert(address && typeof address !== 'string');
  const base = 'http://127.0.0.1:' + address.port;

  const update = await fetch(base + '/questions/1001', {
    method: 'PUT', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ examId: 1, imageUrl: '' }),
  });
  assert.equal(update.status, 200);
  assert.equal(save.mock.callCount(), 1);
  assert.equal('imageUrl' in file.questions[0], false);

  for (const [route, field, filename] of [
    ['/images/upload', 'image', 'sample.png'], ['/pdf/parse', 'pdf', 'sample.pdf'],
  ]) {
    const missing = await fetch(base + route, { method: 'POST', body: new FormData() });
    assert.equal(missing.status, 400);
    const form = new FormData();
    form.append(field, new Blob([filename]), filename);
    const res = await fetch(base + route, { method: 'POST', body: form });
    assert.equal(res.status, 200);
    await res.text();
  }
  assert.deepEqual(upload.mock.calls[0].arguments[0], Buffer.from('sample.png'));
  assert.deepEqual(parse.mock.calls[0].arguments[0], Buffer.from('sample.pdf'));
});
