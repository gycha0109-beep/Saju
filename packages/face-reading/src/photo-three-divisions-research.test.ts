import { describe, expect, it } from 'vitest';
import type { PhotoHairlineReview } from './photo-hairline-review.js';
import { renderPhotoResearchReport } from './photo-research-report.js';
import {
  analyzePhotoThreeDivisionsResearch,
  type FacePhotoObservation,
  type FacePhotoImageReferenceLabels,
} from './photo-three-divisions-research.js';

// Deliberately synthetic geometry, never image evidence or a source admission.
function observation(): FacePhotoObservation {
  return {
    schemaVersion: 'face-photo-observation-v1',
    provider: 'mediapipe-python',
    providerVersion: '0.10.35',
    width: 100,
    height: 200,
    faceLandmarks: [
      Array.from({ length: 478 }, (_, index) => ({
        x: 0.1 + (index % 13) / 20,
        y: 0.1 + index / 1000,
        z: 0,
      })),
    ],
    faceBlendshapes: [],
    facialTransformationMatrixes: [],
    hairline: {
      methodId: 'adaptive_skin_edge_texture_continuity',
      methodVersion: '0.4.0',
      state: 'visible_interface_candidate',
      candidateBoundaryExposed: true,
      boundaryPoints: [
        [10, 20],
        [20, 25],
      ],
      humanReviewed: false,
    },
  };
}

const labels: FacePhotoImageReferenceLabels = {
  assertionAuthority: 'human_label_assertion',
  visibleOnly: true,
  hairlineY: 20,
  browY: 70,
  nasalApexY: 110,
  lowerFaceY: 170,
};

describe('one-photo research observation and source-specific three-divisions report', () => {
  it('keeps automatic local material hints separate from anatomical and human review evidence', () => {
    const input = observation();
    const local = {
      schemaVersion: 'hairline-local-edge-scope-hints-v1',
      pointStates: ['locally_supported_material_edge', 'ambiguous_material_edge'],
      anatomicalHairlineAdjudicated: false,
      originalCandidateUnchanged: true,
    } as const;
    const result = analyzePhotoThreeDivisionsResearch({
      ...input,
      hairline: { ...input.hairline!, localEdgeEvidence: local },
    });
    expect(result.hairline?.localEdgeEvidence).toMatchObject({
      locallySupportedMaterialEdgePointCount: 1,
      ambiguousMaterialEdgePointCount: 1,
      anatomicalHairlineAdjudicated: false,
      supportedMaterialEdgeMayStillBeFringe: true,
    });
    expect(result.hairline?.scopeReview.visibleInterfaceAssertedPointCount).toBe(0);
    expect(result.stages.B.complete).toBe(false);
    expect(() =>
      analyzePhotoThreeDivisionsResearch({
        ...input,
        hairline: { ...input.hairline!, localEdgeEvidence: { ...local, pointStates: [] } },
      }),
    ).toThrow();
  });
  it.each(['partial', 'rejected'] as const)(
    'keeps middle/lower image gaps with %s hairline, without a full upper span or personal interpretation',
    (decision) => {
      const review: PhotoHairlineReview = {
        schemaVersion: 'face-photo-private-hairline-review-v1',
        assertionAuthority: 'human_review_assertion',
        sourceImageSha256: `sha256:${'a'.repeat(64)}`,
        candidateBoundarySha256: `sha256:${'b'.repeat(64)}`,
        methodId: 'adaptive_skin_edge_texture_continuity',
        methodVersion: '0.4.0',
        width: 100,
        height: 200,
        coordinateFrame: 'encoded_raster_top_left_no_exif_rotation',
        decision,
        notes: 'synthetic review only',
        regions: [],
        wholeHairlineMeasurementAuthorized: false,
      };
      const result = analyzePhotoThreeDivisionsResearch(observation(), labels, undefined, review);
      expect(result.imageLabelDiagnostics?.lengths).toEqual({ upper: null, middle: 40, lower: 60 });
      expect(result.imageLabelDiagnostics?.relativeOrder).toBeNull();
      expect(result.stages).toMatchObject({
        A: { complete: true },
        B: { complete: false },
        C: { complete: false },
      });
      expect(result.hairline?.candidatePointCount).toBe(2);
      expect(result.hairline?.scopeReview.visibleInterfaceAssertedPointCount).toBe(0);
      expect(result.mayiCandidates.every((c) => c.evaluation.output === null)).toBe(true);
      const text = renderPhotoResearchReport(result);
      expect(text).toContain('| 상부 | 보류 | 보류 |');
      expect(text).toContain('| 중부 | 40 | 보류 |');
      expect(text).toContain('| 下停長 | 少吉祥 | 보류:');
      expect(text).toContain('methodology_mismatch');
      expect(text).toContain('method.mayi.face_three_divisions.fr261@0.3.0');
      expect(text).not.toContain('sha256:');
    },
  );
  it('runs existing provider probes and retains numerical observations without inventing traditional anchors', () => {
    const result = analyzePhotoThreeDivisionsResearch(observation());
    expect(result.imageObservation.status).toBe('processed');
    expect(result.stages.A.complete).toBe(true);
    expect(result.stages.B.complete).toBe(false);
    expect(result.stages.C.complete).toBe(false);
    expect(result.mayiCandidates).toHaveLength(5);
    expect(
      result.mayiCandidates.every(
        (c) => c.evaluation.outcome === 'unavailable' && c.evaluation.output === null,
      ),
    ).toBe(true);
    expect(result.providerMeasurements?.eyebrowProviderComponents).toHaveLength(2);
    expect(result.providerMeasurements?.faceOvalInferior.pixelY).toBeGreaterThan(0);
    expect(result.hairline?.imagePixelYRange).toEqual([20, 25]);
    expect(result.anchors.every((anchor) => !anchor.governedReferenceAvailable)).toBe(true);
    expect(result.threeDivisions.lengths).toEqual({ upper: null, middle: null, lower: null });
    expect(result.methodology.ref).toBe('method.mayi.face_three_divisions.fr261@0.3.0');
  });

  it('calculates caller-labelled image gaps and ratios separately; never runs Shenxiang rules on Mayi labels', () => {
    const result = analyzePhotoThreeDivisionsResearch(observation(), labels);
    expect(result.imageLabelDiagnostics?.lengths).toEqual({ upper: 50, middle: 40, lower: 60 });
    expect(result.imageLabelDiagnostics?.relativeOrder?.normalizedShares).toEqual({
      upper: 1 / 3,
      middle: 40 / 150,
      lower: 0.4,
    });
    expect(result.rules).toHaveLength(5);
    expect(
      result.rules.every(
        (rule) => rule.status === 'not_executed' && rule.reason === 'methodology_mismatch',
      ),
    ).toBe(true);
    expect(result.semantic.claims).toEqual([]);
    expect(result.threeDivisions.normalizedShares).toBeNull();
    expect(Object.values(result.authorityBoundary).every((value) => value === false)).toBe(true);
  });

  it('preserves measurable partial gaps without filling a missing hairline', () => {
    const result = analyzePhotoThreeDivisionsResearch(observation(), {
      ...labels,
      hairlineY: null,
    });
    expect(result.imageLabelDiagnostics?.lengths).toEqual({ upper: null, middle: 40, lower: 60 });
    expect(result.imageLabelDiagnostics?.relativeOrder).toBeNull();
  });

  it.each([0, 2])('withholds the face operation for %i detected faces', (count) => {
    const input = observation();
    const result = analyzePhotoThreeDivisionsResearch(
      {
        ...input,
        faceLandmarks: Array.from({ length: count }, () => input.faceLandmarks[0]!),
        hairline: null,
      },
      labels,
    );
    expect(result.imageObservation.status).toBe('unavailable');
    expect(result.imageLabelDiagnostics).toBeNull();
    expect(result.providerMeasurements).toBeNull();
  });

  it('does not serialize raw landmarks, boundary points, image paths or image digests', () => {
    const result = JSON.stringify(analyzePhotoThreeDivisionsResearch(observation()));
    for (const key of [
      'faceLandmarks',
      'boundaryPoints',
      'sourcePath',
      'sourceCaptureDigest',
      'diagnosticBoundaryPoints',
    ])
      expect(result).not.toContain(`"${key}"`);
    expect(result).toContain('passage.mayi.fr261.contiguous_three_divisions');
  });

  it.each([NaN, Infinity, -1, 201])('rejects invalid labelled coordinates %s', (bad) => {
    expect(() =>
      analyzePhotoThreeDivisionsResearch(observation(), { ...labels, browY: bad }),
    ).toThrow();
  });

  it('rejects reversed lines instead of taking absolute distances', () => {
    expect(() =>
      analyzePhotoThreeDivisionsResearch(observation(), { ...labels, browY: 10 }),
    ).toThrow();
  });

  it('rejects re-labelled model versions and suppressed-state boundary leakage', () => {
    const input = observation();
    expect(() =>
      analyzePhotoThreeDivisionsResearch({ ...input, providerVersion: '1.2.0' } as never),
    ).toThrow();
    expect(() =>
      analyzePhotoThreeDivisionsResearch({
        ...input,
        hairline: { ...input.hairline!, state: 'partially_visible_or_occluded' },
      }),
    ).toThrow();
  });
});
