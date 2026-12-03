import { describe, it, expect } from 'vitest';
import { calculateCanonicalSajuSnapshot } from '../src/calculation/calculation-engine.js';
import { PRODUCTION_DEFAULT_CALCULATION_POLICY } from '../src/production/production-calculation-policy.js';
import { buildExpertNatalResearchAssessment } from '../src/interpretation/expert-natal-research-assessment.js';
import { buildExpertTemporalIntegratedYongshin, type ExpertTemporalPillarLayerV1 } from '../src/reading/expert-temporal-integrated-yongshin.js';
import { assessTemporalActualEffects, intersectTemporalLayers } from '../src/reading/expert-temporal-actual-effects.js';
import { getHiddenStemMembership } from '../src/calculation/hidden-stems.js';
import { getEarthlyBranchElement, getEarthlyBranchYinYang, getHeavenlyStemElement, getHeavenlyStemYinYang } from 'manseryeok';
import type { EarthlyBranch, HeavenlyStem, PillarFact } from '../src/contracts/calculation.js';
import { resolveWoodBureauWaterRootFunction } from '../src/interpretation/natal-clash-root-effect.js';

const now = new Date('2026-11-30T00:00:00Z');
function chart(i:number) {
  const snapshot=calculateCanonicalSajuSnapshot({
    calendarType:'solar',date:{year:1948+(i*13)%59,month:1+(i*7)%12,day:1+(i*11)%27},
    time:{known:true,hour:(i*5)%24,minute:(i*17)%60},sexForTraditionalCalculation:i%2===0?'male':'female',
  },PRODUCTION_DEFAULT_CALCULATION_POLICY,{now});
  const assessment=buildExpertNatalResearchAssessment(snapshot,{now});
  return {snapshot,assessment};
}
const pairs=(a:string,b:string,values:readonly string[])=>values.some(p=>p===a+b||p===b+a);
describe('Temporal actual path effects',()=>{
  it('checks 84 independent dated charts against explicit branch contact tables and original evidence',()=>{
    const ids=new Set<string>();
    const counts:Record<string,number>={};
    const effects:Record<string,number>={};
    let overlaps=0,disjoint=0;
    for(let i=0;i<84;i++){
      const {snapshot,assessment}=chart(i);
      const before=JSON.stringify(assessment);
      const year=2024+i%7,month=1+(i*5)%12;
      const result=buildExpertTemporalIntegratedYongshin({snapshot,assessment,targetYear:year,targetMonth:month,
        referenceDateTime:year+'-'+String(month).padStart(2,'0')+'-15T12:00:00+09:00'});
      ids.add(snapshot.snapshotId);
      expect(JSON.stringify(assessment)).toBe(before);
      for(const [index,s] of result.scenarios.entries()){
        const original=assessment.scenarios[index]!;
        expect(s.natalBaseline).toBe(original.integratedYongshin);
        for(const layer of [...s.dayun.layers,s.annual,...s.monthly]){
          const e=layer.actualEffects;
          expect(e.productReleaseAuthorized).toBe(false);
          expect(layer.patternEffects.breakOrTransformationConfirmed).toBe(false);
          expect(layer.patternEffects.natalReclassificationAuthorized).toBe(false);
          expect(layer.patternEffects.baselineClaimIds).toEqual([original.patternJudgment.claim.claimId,original.jonggyeokUse.claim.claimId]);
          expect(layer.patternEffects.geju.breakConfirmed).toBe(false);
          expect(layer.patternEffects.jonggyeok.typeReclassificationAuthorized).toBe(false);
          expect(layer.fuyiEffects.baseline.claimId).toBe(original.fuyiUse.claim.claimId);
          expect(layer.fuyiEffects.baselineClaimIds).toContain(original.fuyiUse.claim.claimId);
          expect(layer.fuyiEffects.yongshinReselected).toBe(false);
          expect(layer.fuyiEffects.natalMutationAuthorized).toBe(false);
          expect(e.methods.map(m=>m.method)).toEqual(['geju','fuyi','tiaohou','bingyak','tongguan','jonggyeok']);
          expect(e.methods.map(m=>m.baselineClaimId)).toEqual(original.integratedYongshin.methods.map(m=>m.claimId));
          for(const [slot,pillar] of Object.entries(original.pillars)){
            if(!pillar)continue;
            const a=pillar.branch.value,b=layer.layer.pillar.branch.value;
            const local=e.contacts.filter(c=>c.nodes.length===2&&c.nodes.includes('natal:'+slot)&&c.nodes.includes(layer.layer.layerId));
            expect(local.some(c=>c.kind==='harm')).toBe(pairs(a,b,['자미','축오','인사','묘진','신해','유술']));
            expect(local.some(c=>c.kind==='punishment')).toBe(pairs(a,b,['인사','사신','신인','축술','술미','미축','자묘']));
            expect(local.some(c=>c.kind==='scoped_break')).toBe(pairs(a,b,['자유','축진','묘오','미술']));
            expect(local.some(c=>c.kind==='general_break_disputed')).toBe(pairs(a,b,['인해','사신']));
          }
          for(const c of e.contacts){counts[c.kind]=(counts[c.kind]??0)+1;expect(c.effect).toBe('not_established');}
          for(const root of e.roots){
            effects[root.state]=(effects[root.state]??0)+1;
            expect(getHiddenStemMembership(original.pillars[root.slot]!.branch.value)).toContain(root.stem);
            expect(root.intrinsicRootMembershipChanged).toBe(false);
            expect(root.relationIds.every(id=>e.contacts.some(c=>c.id===id))).toBe(true);
            if(root.state==='strengthened'||root.state==='partially_strengthened')expect(root.supportLayerIds.length).toBeGreaterThan(0);
            if(root.state==='rescued' || root.reason==='exact_exposed_stem_function_limited')expect(root.settlementIds.length).toBeGreaterThan(0);
            if(root.reason==='wood_command_and_sole_water_root_diversion')expect(root.state).toBe('limited');
            if(root.state==='weakened')expect(['isolated_clash_with_rooted_seasonal_controller','water_command_and_wood_diversion']).toContain(root.reason);
            if(root.relationIds.length>0&&root.settlementIds.length===0&&root.state!=='weakened'&&root.reason!=='wood_command_and_sole_water_root_diversion')expect(root.state).toBe('withheld');
          }
        }
        for(const interaction of [...s.dayunAnnualInteractions,...s.annualMonthlyInteractions]){
        if(interaction.activeInterval.status==='overlap'){
          expect(interaction.patternEffects?.layerIds).toEqual([interaction.leftLayerId,interaction.rightLayerId]);
          expect(interaction.fuyiEffects?.layerIds).toEqual([interaction.leftLayerId,interaction.rightLayerId]);
        }else{
          expect(interaction.patternEffects).toBeNull();
          expect(interaction.fuyiEffects).toBeNull();
        }
      }
      for(const t of s.timepoints){
          if(t.activeInterval.status==='overlap'){
            overlaps++;
            expect(t.actualEffects?.layerIds).toEqual([...(t.dayunLayerId?[t.dayunLayerId]:[]),t.annualLayerId,t.monthlyLayerId]);
            expect(t.patternEffects?.layerIds).toEqual(t.actualEffects?.layerIds);
            expect(t.fuyiEffects?.layerIds).toEqual(t.actualEffects?.layerIds);
            expect(Date.parse(t.activeInterval.endExclusive)).toBeGreaterThan(Date.parse(t.activeInterval.start));
          }else{
            disjoint++;
            expect(t.actualEffects).toBeNull();
            expect(t.patternEffects).toBeNull();
            expect(t.fuyiEffects).toBeNull();
          }
          expect(t.natalYongshinReselected).toBe(false);
        }
      }
    }
    expect(ids.size).toBe(84);
    for(const kind of ['harm','punishment','scoped_break','general_break_disputed','branch_clash','branch_three_combination','directional_group'])expect(counts[kind]).toBeGreaterThan(0);
    expect(effects.withheld).toBeGreaterThan(0);
    expect(overlaps).toBeGreaterThan(0);
    expect(disjoint).toBeGreaterThan(0);
    expect((effects.strengthened??0)+(effects.partially_strengthened??0)+(effects.limited??0)+(effects.rescued??0)).toBeGreaterThan(0);
    console.log('ACTUAL_EFFECT_CORPUS',JSON.stringify({charts:ids.size,contacts:counts,rootStates:effects,overlaps,disjoint}));
  },120000);

  it('reuses the source-local Hai water root diversion only when the new wood bureau is uncontested',()=>{
    const {snapshot,assessment}=chart(2);
    const result=buildExpertTemporalIntegratedYongshin({snapshot,assessment,targetYear:2026,targetMonth:9,referenceDateTime:'2026-09-15T12:00:00+09:00'});
    const layer=result.scenarios[0]!.annual.layer;
    const base=assessment.scenarios[0]!;
    // Controlled structural fixtures: these are not claimed as calendar-derived birth charts.
    const pillar=(stem:HeavenlyStem,branch:EarthlyBranch):PillarFact=>({
      stem:{value:stem,hanja:({'을':'乙','계':'癸','신':'辛','기':'己'} as Record<string,string>)[stem]!,element:getHeavenlyStemElement(stem),yinYang:getHeavenlyStemYinYang(stem)},
      branch:{value:branch,hanja:({'해':'亥','묘':'卯','미':'未','유':'酉','축':'丑'} as Record<string,string>)[branch]!,element:getEarthlyBranchElement(branch),yinYang:getEarthlyBranchYinYang(branch)},
    });
    const temporal=(id:string,p:PillarFact):ExpertTemporalPillarLayerV1=>({...layer,layerId:id,pillar:p,hiddenStems:getHiddenStemMembership(p.branch.value)});
    const fixture={...base,pillars:{year:pillar('을','묘'),month:pillar('을','해'),day:pillar('계','묘'),hour:pillar('을','묘')},clashRootEffects:undefined};
    const settlement={status:'resolved' as const,observations:[]};
    const incoming=temporal('wood-completion',pillar('을','미'));
    const settled=assessTemporalActualEffects(fixture,[incoming],settlement);
    const waterRoot=settled.roots.find(r=>r.slot==='month'&&r.element==='수')!;
    expect(waterRoot.state).toBe('weakened');
    expect(waterRoot.reason).toBe('water_command_and_wood_diversion');
    expect(waterRoot.sourceRefs.length).toBeGreaterThan(0);
    const competing=assessTemporalActualEffects(fixture,[incoming,temporal('clash',pillar('신','유'))],settlement);
    expect(competing.roots.find(r=>r.id===waterRoot.id)?.state).toBe('withheld');
    expect(resolveWoodBureauWaterRootFunction({monthBranch:'묘',onlyWaterRoot:true,competingWaterStems:false})?.supportFunction).toBe('significantly_limited');
    expect(resolveWoodBureauWaterRootFunction({monthBranch:'묘',onlyWaterRoot:false,competingWaterStems:false})).toBeUndefined();

    const clashFixture={...base,pillars:{year:pillar('기','축'),month:pillar('기','축'),day:pillar('을','묘'),hour:pillar('기','축')},clashRootEffects:undefined};
    const opposing=temporal('opposing',pillar('신','유'));
    const clash=assessTemporalActualEffects(clashFixture,[opposing],settlement);
    expect(clash.roots.find(r=>r.slot==='day'&&r.stem==='을')?.reason).toBe('isolated_clash_with_rooted_seasonal_controller');
    const competingClash=assessTemporalActualEffects(clashFixture,[opposing,temporal('competing',pillar('을','해'))],settlement);
    expect(competingClash.roots.find(r=>r.slot==='day'&&r.stem==='을')?.state).toBe('withheld');
  });

  it('does not synthesize disjoint time intervals, including offsetless Seoul timestamps',()=>{
    const {snapshot,assessment}=chart(2);
    const result=buildExpertTemporalIntegratedYongshin({snapshot,assessment,targetYear:2026,targetMonth:9,referenceDateTime:'2026-09-15T12:00:00+09:00'});
    const layer=result.scenarios[0]!.annual.layer;
    const a:ExpertTemporalPillarLayerV1={...layer,startLocalDateTime:'2026-09-01T00:00:00',endExclusiveLocalDateTime:'2026-09-07T00:00:00'};
    const b:ExpertTemporalPillarLayerV1={...layer,startLocalDateTime:'2026-09-06T15:00:00Z',endExclusiveLocalDateTime:'2026-09-30T00:00:00'};
    expect(intersectTemporalLayers([a,b]).status).toBe('disjoint');
    expect(intersectTemporalLayers([a,{...b,startLocalDateTime:'2026-09-06T14:59:00Z'}])).toEqual({
      status:'overlap',start:'2026-09-06T14:59:00.000Z',endExclusive:'2026-09-06T15:00:00.000Z',
    });
  });

  it('holds a contact-only root rather than inventing loss when no functional settlement is provided',()=>{
    const {snapshot,assessment}=chart(4);
    const r=buildExpertTemporalIntegratedYongshin({snapshot,assessment,targetYear:2026,targetMonth:9,referenceDateTime:'2026-09-15T12:00:00+09:00'});
    const s=r.scenarios[0]!;
    const layer=s.monthly[0]!.layer;
    const e=assessTemporalActualEffects(assessment.scenarios[0]!,[layer],{status:'unavailable',reasonCode:'test_missing_settlement',observations:[]});
    expect(e.roots.some(x=>x.relationIds.length>0)).toBe(true);
    for(const root of e.roots.filter(x=>x.relationIds.length>0)){
      expect(['withheld','weakened','limited']).toContain(root.state);
      if(root.state==='limited')expect(root.reason).toBe('wood_command_and_sole_water_root_diversion');
      expect(root.intrinsicRootMembershipChanged).toBe(false);
    }
  });
});
