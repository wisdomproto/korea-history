import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';

const read = path => JSON.parse(fs.readFileSync(new URL(path, import.meta.url), 'utf8'));
const pools = read('../lib/pool-index.json');
const manifest = read('../lib/study-visual-index.json');

test('both computer skills grades have source figures with explanations', () => {
  for (const stem of ['컴퓨터활용능력-1급', '컴퓨터활용능력-2급']) {
    const catalog = read(`../public/study-visuals/${pools[stem].id}.json`);
    assert.ok(Object.keys(catalog).length > 0, stem);
    assert.equal(Object.keys(catalog).length, manifest[pools[stem].id]);
    assert.ok(Object.values(catalog).flat().some(example => example.paths.length && example.explanation.length > 16));
  }
});

test('civil and certificate visual catalogs use source question references and valid image paths', () => {
  assert.ok(Object.keys(manifest).length > 2);
  for (const [id, count] of Object.entries(manifest)) {
    const catalog = read(`../public/study-visuals/${id}.json`);
    assert.equal(Object.keys(catalog).length, count, id);
    for (const [reference, figures] of Object.entries(catalog)) {
      assert.match(reference, /^[\w-]+:\d+$/);
      assert.ok(figures.length > 0);
      for (const figure of figures) {
        assert.ok(figure.topic && figure.explanation && figure.paths.length);
        for (const path of figure.paths) {
          assert.match(path, /^\/(?:cbt-images|civil-exams|estate-exams)\/[\w./()-]+$/);
          assert.ok(!path.includes('..'));
          if(path.startsWith('/estate-exams/'))assert.ok(fs.existsSync(new URL(`../public${path}`,import.meta.url)));
        }
      }
    }
  }
});
