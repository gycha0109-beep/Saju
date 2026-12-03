import type { CanonicalSajuSnapshot } from '../contracts/calculation.js';
import type { ReadingRequest } from '../contracts/reading.js';
import type { InterpretationClaim, EvidenceIndexEntry } from '../contracts/interpretation.js';
import { runInterpretation } from '../interpretation/interpretation-engine.js';
import { buildReadingCompositionEvidence } from './reading-intent-composition.js';
import { buildTemporalReadingContext } from './temporal-reading-context.js';
import { buildAnnualInterpretationFacts } from './annual-interpretation-facts.js';
import { buildMonthlyInterpretationFacts, type MonthlySegmentId } from './monthly-interpretation-facts.js';
import type { ExpertTemporalChronology } from './expert-temporal-chronology.js';
import { sortedUnique } from './expert-temporal-final-relations.js';
import { createGeneralAnnualReadingCandidateRegistry } from '../research/general-annual-reading-candidate.js';
import { GENERAL_ANNUAL_CLAIM_NARRATIVE_PROFILES } from '../research/general-annual-narrative-profiles.js';
import { createGeneralMonthlyReadingCandidateRegistry } from '../research/general-monthly-reading-candidate.js';
import { GENERAL_MONTHLY_CLAIM_NARRATIVE_PROFILES } from '../research/general-monthly-narrative-profiles.js';
import { createWealthAnnualReadingCandidateRegistry } from '../research/wealth-annual-reading-candidate.js';
import { WEALTH_ANNUAL_CLAIM_NARRATIVE_PROFILES } from '../research/wealth-annual-narrative-profiles.js';
import { createWealthMonthlyReadingCandidateRegistry } from '../research/wealth-monthly-reading-candidate.js';
import { WEALTH_MONTHLY_CLAIM_NARRATIVE_PROFILES } from '../research/wealth-monthly-narrative-profiles.js';
import { createCareerAnnualReadingCandidateRegistry } from '../research/career-annual-reading-candidate.js';
import { CAREER_ANNUAL_CLAIM_NARRATIVE_PROFILES } from '../research/career-annual-narrative-profiles.js';
import { createCareerMonthlyReadingCandidateRegistry } from '../research/career-monthly-reading-candidate.js';
import { CAREER_MONTHLY_CLAIM_NARRATIVE_PROFILES } from '../research/career-monthly-narrative-profiles.js';
import { createBusinessAnnualReadingCandidateRegistry } from '../research/business-annual-reading-candidate.js';
import { BUSINESS_ANNUAL_CLAIM_NARRATIVE_PROFILES } from '../research/business-annual-narrative-profiles.js';
import { createBusinessMonthlyReadingCandidateRegistry } from '../research/business-monthly-reading-candidate.js';
import { BUSINESS_MONTHLY_CLAIM_NARRATIVE_PROFILES } from '../research/business-monthly-narrative-profiles.js';
import { createRelationshipAnnualReadingCandidateRegistry } from '../research/relationship-annual-reading-candidate.js';
import { RELATIONSHIP_ANNUAL_CLAIM_NARRATIVE_PROFILES } from '../research/relationship-annual-narrative-profiles.js';
import { createRelationshipMonthlyReadingCandidateRegistry } from '../research/relationship-monthly-reading-candidate.js';
import { RELATIONSHIP_MONTHLY_CLAIM_NARRATIVE_PROFILES } from '../research/relationship-monthly-narrative-profiles.js';
const sources={
  general:{annual:[createGeneralAnnualReadingCandidateRegistry,GENERAL_ANNUAL_CLAIM_NARRATIVE_PROFILES],monthly:[createGeneralMonthlyReadingCandidateRegistry,GENERAL_MONTHLY_CLAIM_NARRATIVE_PROFILES]},
  wealth:{annual:[createWealthAnnualReadingCandidateRegistry,WEALTH_ANNUAL_CLAIM_NARRATIVE_PROFILES],monthly:[createWealthMonthlyReadingCandidateRegistry,WEALTH_MONTHLY_CLAIM_NARRATIVE_PROFILES]},
  career:{annual:[createCareerAnnualReadingCandidateRegistry,CAREER_ANNUAL_CLAIM_NARRATIVE_PROFILES],monthly:[createCareerMonthlyReadingCandidateRegistry,CAREER_MONTHLY_CLAIM_NARRATIVE_PROFILES]},
  business:{annual:[createBusinessAnnualReadingCandidateRegistry,BUSINESS_ANNUAL_CLAIM_NARRATIVE_PROFILES],monthly:[createBusinessMonthlyReadingCandidateRegistry,BUSINESS_MONTHLY_CLAIM_NARRATIVE_PROFILES]},
  relationship:{annual:[createRelationshipAnnualReadingCandidateRegistry,RELATIONSHIP_ANNUAL_CLAIM_NARRATIVE_PROFILES],monthly:[createRelationshipMonthlyReadingCandidateRegistry,RELATIONSHIP_MONTHLY_CLAIM_NARRATIVE_PROFILES]},
} as const;
type Domain=keyof typeof sources;
type Scenario=ExpertTemporalChronology['scenarios'][number];
/** Existing request-scoped T9 themes, not new actual-effect or domain-outcome rules. */
export function bindExistingDomainPeriodThemes(snapshot:CanonicalSajuSnapshot,domain:Domain,scenario:Scenario){
  const cache=new Map<string,ReturnType<typeof runInterpretation>>();
  const claims=new Map<string,InterpretationClaim>(),evidence=new Map<string,EvidenceIndexEntry>();
  const themes: {scope:'annual'|'monthly';start:string;endExclusive:string;occurrenceKey:string;stemKey:string;tenGod:string;claimId:string;profileId:string;headline:string;summary:string;qualifier:string;frameId:string;actualRecordKeys:readonly string[];actualClaimIds:readonly string[];meaning:'existing_theme_not_function_verdict'}[]=[];
  for(const f of scenario.frames)for(const l of f.layers){
    if(l.kind==='dayun')continue;
    const annual=/^annual:(\d{4})$/u.exec(l.periodKey??'');
    const monthly=/^monthly:(\d{4})-(\d{2}):(before_jeol|after_jeol)$/u.exec(l.periodKey??'');
    if(l.kind==='annual'&&!annual||l.kind==='monthly'&&!monthly)continue;
    const year=Number((annual??monthly)![1]),month=monthly?Number(monthly[2]):undefined;
    const scope=l.kind;
    const request:ReadingRequest={requestId:'expert-domain:'+domain+':'+scope+':'+year+':'+(month??''),intent:{domain,temporalScope:scope,...(domain==='relationship'?{relationshipScope:'general' as const}:{})},
      targetPeriod:scope==='annual'?{scope,year,timeZone:'Asia/Seoul',referenceDateTime:scenario.request.referenceDateTime,resolution:'relative_current'}:
        {scope,year,month:month!,timeZone:'Asia/Seoul',referenceDateTime:scenario.request.referenceDateTime,resolution:'relative_current'}};
    const context=buildTemporalReadingContext(request);
    if(!context)continue;
    const facts=context.scope==='annual'?buildAnnualInterpretationFacts(snapshot,context):buildMonthlyInterpretationFacts(snapshot,context);
    const segment=facts.scope==='monthly'?facts.segmentsById[monthly![3] as MonthlySegmentId]:undefined;
    const pillar=facts.scope==='annual'?facts.annualPillar:segment!.monthlyPillar;
    const tenGod=facts.scope==='annual'?facts.annualStemTenGod:segment!.monthlyStemTenGod;
    if(pillar.stem+pillar.branch!==l.pillar)throw new Error('T9 theme and exact period pillar mismatch');
    const [create,profiles]=sources[domain][scope];
    const registry=create();
    const key=request.requestId;
    let execution=cache.get(key);
    if(!execution){execution=runInterpretation(snapshot,registry,{requestId:key,temporalFacts:{...facts},now:new Date(scenario.request.referenceDateTime)});cache.set(key,execution);}
    const selection=buildReadingCompositionEvidence(snapshot,execution,registry,request).selection;
    for(const c of execution.claims){
      if(c.state!=='active'||c.scenarioRef!==undefined||!selection.targetClaimIds.includes(c.claimId)||c.taxonomy.tier!=='T9'||c.taxonomy.category!==domain)continue;
      const v=c.value as {semanticKey?:string;tenGod?:string;segmentId?:string;activationKind?:string};
      if(v.tenGod!==tenGod||v.activationKind!==(scope==='annual'?'annual_stem_ten_god':'monthly_segment_stem_ten_god')||scope==='monthly'&&v.segmentId!==segment!.segmentId)continue;
      const p=profiles.filter(p=>p.claimType===c.claimType&&v.semanticKey!==undefined&&p.semanticKeys?.includes(v.semanticKey));
      if(p.length!==1)continue;
      const profile=p[0]!,headline=profile.templates?.find(t=>t.templateKey==='headline'&&t.language==='ko')?.text,summary=profile.templates?.find(t=>t.templateKey==='summary'&&t.language==='ko')?.text;
      if(!headline||!summary||!profile.mandatoryQualifier)continue;
      for(const cl of execution.claims)claims.set(cl.claimId,cl);
      for(const [id,e] of Object.entries(execution.evidenceIndex))evidence.set(id,e);
      const stemKey=l.occurrenceKey+':stem:'+pillar.stem;
      const actualRecords=f.records.filter(r=>r.target===stemKey&&r.certainty!=='withheld');
      const actualRecordKeys=sortedUnique(actualRecords.map(r=>r.key));
      const actualClaimIds=sortedUnique([scenario.claim.claimId,...actualRecords.flatMap(r=>r.claimIds)]);
      themes.push({scope,start:f.start,endExclusive:f.endExclusive,occurrenceKey:l.occurrenceKey,stemKey,tenGod,claimId:c.claimId,profileId:profile.profileId,headline,summary,qualifier:profile.mandatoryQualifier,frameId:f.id,actualRecordKeys,actualClaimIds,meaning:'existing_theme_not_function_verdict'});
    }
  }
  return {themes,claims:[...claims.values()],evidence:[...evidence.values()]};
}
