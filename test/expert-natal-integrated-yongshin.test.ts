import { describe, expect, test } from 'vitest';
import {
  classifyExpertNatalYongshinRelationship,
  type IntegratedYongshinCandidate,
  type IntegratedYongshinMethodEvidence,
} from '../src/interpretation/expert-natal-integrated-yongshin.js';

function method(
  name: 'geju' | 'fuyi',
  candidates: readonly IntegratedYongshinCandidate[],
): IntegratedYongshinMethodEvidence {
  return {
    method: name,
    label: name,
    scope: name,
    status: 'available',
    claimId: name + '-claim',
    methodologyRef: { id: 'M-' + name, version: '1.0.0' },
    sourceRefs: ['SRC-' + name],
    factRefs: ['pillars.day'],
    candidates,
    holds: [],
  };
}

function candidate(
  methodName: 'geju' | 'fuyi',
  direction: IntegratedYongshinCandidate['direction'],
  certainty: IntegratedYongshinCandidate['certainty'],
  role: string,
  pathKey: string,
  state = 'effective',
): IntegratedYongshinCandidate {
  return {
    method: methodName,
    direction,
    certainty,
    element: '목',
    role,
    action: direction,
    paths: [{
      id: pathKey,
      key: pathKey,
      slot: 'day',
      component: 'stem',
      stem: '갑',
      element: '목',
      state,
      role,
      relationIds: [],
      notes: [],
    }],
    conditions: [],
    risks: [],
  };
}

describe('six-method yongshin relationship classification', () => {
  test('requires the same effective path and role for a common direction', () => {
    const result = classifyExpertNatalYongshinRelationship(
      method('geju', [candidate('geju', 'favorable', 'confirmed', 'sangsin', 'day:stem:갑')]),
      method('fuyi', [candidate('fuyi', 'favorable', 'confirmed', 'sangsin', 'day:stem:갑')]),
    );
    expect(result.relation).toBe('common_direction');
    expect(result.sharedFavorableElements).toEqual(['목']);
  });

  test('classifies separate confirmed roles as complementary', () => {
    const result = classifyExpertNatalYongshinRelationship(
      method('geju', [candidate('geju', 'favorable', 'confirmed', 'sangsin', 'month:stem:갑')]),
      method('fuyi', [candidate('fuyi', 'favorable', 'confirmed', 'resource', 'year:branch:인')]),
    );
    expect(result.relation).toBe('complementary');
  });

  test('does not call same-path opposite readings a conflict when roles differ', () => {
    const result = classifyExpertNatalYongshinRelationship(
      method('geju', [candidate('geju', 'favorable', 'confirmed', 'sangsin', 'day:stem:갑')]),
      method('fuyi', [candidate('fuyi', 'unfavorable', 'confirmed', 'resource', 'day:stem:갑')]),
    );
    expect(result.relation).toBe('conditional_coexistence');
  });

  test('requires the same role and effective path before declaring actual opposition', () => {
    const result = classifyExpertNatalYongshinRelationship(
      method('geju', [candidate('geju', 'favorable', 'confirmed', 'shared_action', 'day:stem:갑')]),
      method('fuyi', [candidate('fuyi', 'unfavorable', 'confirmed', 'shared_action', 'day:stem:갑')]),
    );
    expect(result.relation).toBe('actual_opposition');
    expect(result.matchedPaths[0]).toMatchObject({
      leftRole: 'shared_action',
      rightRole: 'shared_action',
      leftPathState: 'effective',
      rightPathState: 'effective',
    });
  });

  test('withholds the relationship when neither method has comparable action evidence', () => {
    const result = classifyExpertNatalYongshinRelationship(
      method('geju', []),
      method('fuyi', []),
    );
    expect(result.relation).toBe('withheld');
  });
});
