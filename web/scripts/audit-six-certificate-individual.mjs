import fs from 'node:fs';
import assert from 'node:assert/strict';
import { individualCookingReview } from './cert-korean-cooking-individual.mjs';

const read = name => JSON.parse(fs.readFileSync(new URL(`../.exam-sources/${name}.json`, import.meta.url), 'utf8'));
const accounting = read('accounting-individual-review').files;
const diat = read('diat-individual-review-audit').counts;
const baking = read('baking-independent-audit');
const cooking = individualCookingReview(read('pools/한식조리기능사'));
const accountingVerifiedFields = ['independentlyVerified','blindModelMatch','blindImageVisualChecked','blindTaxLawChecked','blindImageTaxChecked'];
const accountingVerified = accounting.reduce((n,f)=>n+accountingVerifiedFields.reduce((sum,field)=>sum+(f.counts[field]??0),0),0);

const reports = [
  { group: '전산회계·전산세무', total: accounting.reduce((n,f)=>n+f.counts.choices,0), verified:accountingVerified, adjudicated:accounting.reduce((n,f)=>n+(f.counts.adjudicatedMultipleAnswers??0)+(f.counts.adjudicatedWrongKey??0)+(f.counts.adjudicatedSourceAnnotation??0),0), blindModelMatch:accounting.reduce((n,f)=>n+(f.counts.blindModelMatch??0),0) },
  { group: 'DIAT', total: diat.choices, verified:diat.statuses.verified ?? 0, adjudicated:diat.adjudicatedUnverifiedChoices??0 },
  { group: '제과·제빵기능사', total: Object.values(baking.counts).reduce((n,v)=>n+v,0), verified:baking.verifiedWithFourReasons??0, adjudicated:(baking.adjudicatedWithSourceCounts?.conflict??0)+(baking.adjudicatedWithSourceCounts?.ambiguous??0), questionRationaleOnly:baking.counts.verified-(baking.verifiedWithFourReasons??0) },
  { group: '한식조리기능사', total:cooking.checkedChoices+cooking.pending.length*4+cooking.adjudicatedChoices, verified:cooking.checkedChoices, adjudicated:cooking.adjudicatedChoices },
].map(report=>({...report, remaining:report.total-report.verified-(report.adjudicated??0)}));
const total = reports.reduce((n,r)=>n+r.total,0);
const verified = reports.reduce((n,r)=>n+r.verified,0);
const adjudicated = reports.reduce((n,r)=>n+(r.adjudicated??0),0);
assert.equal(total,76260);
console.log(JSON.stringify({reports,total,verified,adjudicated,remaining:total-verified-adjudicated},null,2));
if (process.argv.includes('--require-complete')) assert.equal(verified+adjudicated,total,'Individual option verification incomplete');
