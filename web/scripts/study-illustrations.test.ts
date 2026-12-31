import assert from 'node:assert/strict';
import fs from 'node:fs';
import zlib from 'node:zlib';
import test from 'node:test';
import index from '../lib/pool-index.json';
import { groupPoolConcepts } from '../lib/pool-units';
import { certificateSections, certificateSectionPool } from '../lib/cert-sections';
import { commonCivilSubjects } from '../lib/common-civil';
import { chapterIllustration, illustrationPath } from '../lib/study-illustrations';
import type { PoolData } from '../lib/pool-notes';

const read = (id: string): PoolData => JSON.parse(zlib.gunzipSync(fs.readFileSync(new URL(`../public/exam-pools/${id}.gz`, import.meta.url))).toString());

test('all reviewed civil, computer, beauty and safety units have a matching illustration asset', () => {
  let units = 0, pools = 0;
  const missing: string[] = [];
  function check(pool: PoolData, section?: string) {
    const grouped = groupPoolConcepts(pool, section ? `${pool.stem.startsWith('미용사') ? '미용' : /^산업안전(?:산업)?기사$/.test(pool.stem) ? '산안' : pool.stem === '전기기능사' ? '전기기능' : ['전기기사', '전기산업기사', '전기공사기사', '전기공사산업기사', '소방설비기사전기분야','소방설비기사기계분야','소방설비산업기사전기','소방설비산업기사기계','위험물산업기사','위험물기능사','건설안전기사','건설안전산업기사','정보처리기사','정보처리기사구','정보처리산업기사','정보처리기능사','정보처리기능사-실기베타','정보보안기사','정보보안산업기사'].includes(pool.stem) ? pool.stem : /^공인중개사-/.test(pool.stem) ? '중개' : '컴활'}-${section}` : undefined);
    for (const unit of grouped.length ? grouped : [{title: '전체 개념'}]) {
      units++;
      const picture = chapterIllustration(pool.stem, unit.title, section);
      if (!picture) missing.push(`${pool.stem} ${unit.title}`);
      else if (!fs.existsSync(new URL(`../public${illustrationPath(picture)}`, import.meta.url))) missing.push(illustrationPath(picture));
    }
    pools++;
  }
  for (const [stem, meta] of Object.entries(index)) {
    if (/^컴퓨터활용능력-[12]급$|^미용사(?:일반|피부|네일)$|^산업안전(?:산업)?기사$|^공인중개사-[12]차$|^전기기능사$|^전기기사$|^전기산업기사$|^전기공사기사$|^전기공사산업기사$|^소방설비기사(?:전기|기계)분야$|^소방설비산업기사(?:전기|기계)$|^위험물(?:산업기사|기능사)$|^건설안전(?:산업)?기사$|^정보처리(?:산업)?기사(?:구)?$|^정보처리기능사(?:-실기베타)?$|^정보보안(?:산업)?기사$/.test(stem)) {
      const pool = read(meta.id);
      for (const section of certificateSections(stem)) check(certificateSectionPool(pool, section.id), section.title);
    } else if (/공무원|^psat-|^군무원|^경찰|^소방공개|^해양경찰/.test(stem) && meta.cards) check(read(meta.id));
  }
  for (const group of commonCivilSubjects()) {
    if (fs.existsSync(new URL(`../public/exam-pools/${group.id}.gz`, import.meta.url))) check(read(group.id));
  }
  console.log(`${pools} pools/sections, ${units} units`);
  assert.deepEqual([...new Set(missing)], []);
});
