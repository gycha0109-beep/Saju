import {randomUUID} from 'node:crypto';
import {loadPinnedProjection} from '/app/scripts/family-pilot-private-source.mjs';
if(process.env.K_SERVICE||process.env.CLOUD_RUN_JOB)throw Error('LOCAL_ONLY');
process.chdir('/myeongha-pilot-3460');
const build=await loadPinnedProjection();
const lease={subjectId:randomUUID(),readingId:randomUUID(),attemptId:randomUUID(),birthRevisionId:randomUUID(),
 productId:'romance.base',sourceRequestHash:'a'.repeat(64)};
const q={lease,subject:{personRef:lease.subjectId,birthRevisionId:lease.birthRevisionId,
 birth:{calendarType:'solar',date:{year:1990,month:1,day:1},time:{known:true,hour:12,minute:0},sexForTraditionalCalculation:'male'}},
 referenceDateTime:'2026-12-19T00:00:00.000Z',period:{startMonth:{year:2026,month:12},monthCount:12},
 domains:['romance'],chapters:['romance.new','romance.develop']};
const output=build(q);
if(output.chapterProvenance.length!==2||JSON.parse(output.preparedSourceBytes).productId!==lease.productId)throw Error('PROJECTION');
console.log('SYNTHETIC_PROJECTION_OK');
