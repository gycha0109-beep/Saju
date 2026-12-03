
import { writeFileSync } from 'node:fs';
import { basename } from 'node:path';
import process from 'node:process';
import {EXPERT_DOMAIN_REGISTRY,EXPERT_CHAPTER_REGISTRY,expertProductChapterRegistry,prepareExpertReading,runExpertReading} from '../dist/reading/expert-reading-registry.js';
import {prepareExpertCompatibilityPerson} from '../dist/reading/expert-compatibility-context.js';
import {renderExpertIntegratedResearchHtml,describeExpertIntegratedReading} from '../dist/preview/natal-five-domain-multifactor-reader.js';

// Fixed synthetic research samples, not actual customers or a production issue route.
const [out='expert-integrated-preview.html',domainArg='all',chapterArg='all',pairArg='pair',scope='research',monthArg='1']=process.argv.slice(2);
if(!basename(out).startsWith('expert-integrated-')||!out.endsWith('.html')||!['pair','single'].includes(pairArg)||!['research','product'].includes(scope)||!Number.isInteger(Number(monthArg))||Number(monthArg)<1||Number(monthArg)>120)throw new Error('Usage: expert-integrated-*.html all|domain.ids|none all|chapter.ids|none pair|single [research|product] [months 1-120]');
const pick=(arg,registry)=>arg==='all'?registry.map(x=>x.id):arg==='none'?[]:arg.split(',').filter(Boolean);
const domains=pick(domainArg,EXPERT_DOMAIN_REGISTRY),chapters=pick(chapterArg,scope==='product'?expertProductChapterRegistry():EXPERT_CHAPTER_REGISTRY);
const referenceDateTime='2026-12-01T00:00:00.000Z';
const period={startMonth:{year:1986,month:2},monthCount:Number(monthArg)};
const birth={calendarType:'solar',date:{year:1974,month:2,day:6},time:{known:true,hour:4,minute:30},sexForTraditionalCalculation:'male'};
const person=prepareExpertReading('synthetic-first',birth,referenceDateTime,period);
const comparison=pairArg==='pair'?{target:prepareExpertCompatibilityPerson('synthetic-second',{calendarType:'solar',date:{year:1987,month:5,day:29},time:{known:true,hour:22,minute:30},sexForTraditionalCalculation:'female'},referenceDateTime,period),
 request:{requestId:'expert-integrated-synthetic-demo',subjectPersonRef:'synthetic-first',targetPersonRef:'synthetic-second',referenceDateTime,period,relationshipContext:'romantic_partner'}}:undefined;
const result=runExpertReading(person,{domains,chapters,includeNatal:domainArg==='all',includeShinsal:domainArg==='all',...(comparison?{comparison}:{}),...(scope==='product'?{product:{}}:{})});
writeFileSync(out,renderExpertIntegratedResearchHtml(result),{encoding:'utf8',flag:'wx'});
process.stdout.write(describeExpertIntegratedReading(result)+'\n\n선택 분야 '+result.domains.length+'개 / 선택 챕터 '+result.chapters.length+'개 / 궁합 '+(result.originals.comparison?'연결':'미요청')+' / 상품 발급 및 판매 HOLD\n');
