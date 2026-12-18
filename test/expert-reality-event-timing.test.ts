import {describe,it,expect} from 'vitest';
import {classifyRealityContact,selectRealityHighlights,type RealityTiming} from '../src/reading/expert-reality-event-timing.js';
describe('reality event dictionary',()=>{
 it('uses the exact distinct participants of the named interaction',()=>{
  expect(classifyRealityContact('combine',['편재'],['비견'])).toBe('cashflow');
  expect(classifyRealityContact('generation',['식신'],['정재'])).toBe('cashflow');
  expect(classifyRealityContact('punishment',['비견'],['정관'])).toBe('renegotiate');
  expect(classifyRealityContact('clash',['정재'],['겁재'])).toBe('renegotiate');
  expect(classifyRealityContact('combine',['정인'],['정관'])).toBe('settlement');
  expect(classifyRealityContact('clash',['정인'],['정관'])).toBeUndefined();
  expect(classifyRealityContact('combine',['정인','정관'],['비견'])).toBeUndefined();
 });
 it('does not count one solar month twice when it crosses two calendar months',()=>{
  const basis:RealityTiming={code:'cashflow',month:'2027-05',pillar:'을사',occurrence:'solar-05',cycle:'monthly',sourcePillar:'을사',from:'2027-05-05T20:25:00Z',untilExclusive:'2027-06-05T21:26:00Z',reason:'x',conclusion:'x',action:'x',factRefs:[],rank:8};
  expect(selectRealityHighlights([basis,{...basis,code:'settlement',month:'2027-06'}])).toHaveLength(1);
 });
});

it('does not project customer prose from withheld or unverified coverage',async()=>{
 const {projectExpertReality}=await import('../src/reading/expert-reality-projection.js');
 for(const coverage of ['withheld','partial','unsupported'] as const){
  const panel={id:'wealth.invest',title:'투자',coverage,claimIds:['existing'],sourceRefs:[],paragraphs:['원문']};
  expect(projectExpertReality({} as Parameters<typeof projectExpertReality>[0],panel)).toBe(panel);
 }
});

it('passes officer and orthodox wealth clashes, output combinations, break and harm as distinct observations',async()=>{
 const {keepEditorialContact}=await import('../src/reading/expert-reality-event-timing.js');
 for(const role of ['정관','편관','정재'] as const)expect(keepEditorialContact('clash',[role],['정인'])).toBe(true);
 for(const role of ['식신','상관'] as const)expect(keepEditorialContact('combine',['정인'],[role])).toBe(true);
 for(const kind of ['harm','break'] as const)expect(keepEditorialContact(kind,[],[])).toBe(true);
 expect(keepEditorialContact('clash',['비견'],['정인'])).toBe(false);
});

it('keeps confirmed details even in a partial panel and produces a complete editorial outline without mutating the source',async()=>{
 const {projectExpertReality}=await import('../src/reading/expert-reality-projection.js');
 type Inputs=Parameters<typeof projectExpertReality>;
 const panel={id:'wealth.invest',title:'투자',coverage:'partial' as const,claimIds:['review'],sourceRefs:[],paragraphs:['보존할 원래 근거']};
 const prepared={person:{birth:{time:{known:false}},assessment:{scenarios:[]}}} as unknown as Inputs[0];
 const review={coverage:'partial',claim:{upstreamClaimRefs:['source']},axes:[{paths:[{claimIds:['source'],active:true,tenGod:'정재'}],records:[],changes:[],pendingRecords:[]}],edges:[]} as unknown as NonNullable<Inputs[2]>;
 const result=projectExpertReality(prepared,panel,review);
 expect(result.paragraphs.map(p=>p.match(/^\[([^\]]+)\]/u)?.[1])).toEqual(['결론','왜','시기','행동','주의']);
 expect(result.paragraphs[1]).toContain('쌓고 관리하는 자원');
 expect(panel.paragraphs).toEqual(['보존할 원래 근거']);
 expect(result.claimIds).toEqual(panel.claimIds);
 expect(projectExpertReality(prepared,panel,review,'pair')).toBe(panel);
 expect(projectExpertReality(prepared,{...panel,coverage:'withheld'},review).paragraphs).toEqual(panel.paragraphs);
});
