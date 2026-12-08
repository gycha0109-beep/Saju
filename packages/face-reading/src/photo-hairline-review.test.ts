import { describe, expect, it } from 'vitest';
import {
  assertPhotoHairlineReviewBinding,
  summarizePhotoHairlineReview,
  type PhotoHairlineReview,
} from './photo-hairline-review.js';

// Synthetic path and regions only; never evidence of a reviewed real person.
const points = [
  [1, 5],
  [2, 5],
  [3, 5],
  [4, 5],
  [5, 5],
] as const;
const review = (): PhotoHairlineReview => ({
  schemaVersion: 'face-photo-private-hairline-review-v1',
  assertionAuthority: 'human_review_assertion',
  sourceImageSha256: `sha256:${'a'.repeat(64)}`,
  candidateBoundarySha256: `sha256:${'b'.repeat(64)}`,
  methodId: 'adaptive_skin_edge_texture_continuity',
  methodVersion: '0.4.0',
  width: 10,
  height: 10,
  coordinateFrame: 'encoded_raster_top_left_no_exif_rotation',
  decision: 'partial',
  notes: 'synthetic test only',
  regions: [],
  wholeHairlineMeasurementAuthorized: false,
});
describe('preserved candidate with spatial human review scope', () => {
  it('does not invent pixel scope from a coarse partial review', () => {
    expect(summarizePhotoHairlineReview(points, review())).toMatchObject({
      decision: 'partial',
      visibleInterfaceAssertedPointCount: 0,
      unreviewedPointCount: 5,
      spatialScopeProvided: false,
      wholeHairlineMeasurementAuthorized: false,
    });
    expect(points).toEqual([
      [1, 5],
      [2, 5],
      [3, 5],
      [4, 5],
      [5, 5],
    ]);
  });
  it('excludes occlusion/uncertainty even inside positive regions and keeps runs apart', () => {
    const r = {
      ...review(),
      regions: [
        { kind: 'visible_skin_hair_interface', x1: 0, x2: 6, y1: 4, y2: 6 },
        { kind: 'fringe_or_occluded', x1: 2.5, x2: 3.5, y1: 4, y2: 6 },
        { kind: 'uncertain', x1: 3.5, x2: 4.5, y1: 4, y2: 6 },
      ],
    } as const;
    expect(summarizePhotoHairlineReview(points, r)).toMatchObject({
      visibleInterfaceAssertedPointCount: 3,
      visibleInterfaceContiguousRunCount: 2,
      fringeOrOccludedPointCount: 1,
      uncertainPointCount: 1,
      wholeHairlineMeasurementAuthorized: false,
      traditionalAnchorAuthorized: false,
    });
    expect(summarizePhotoHairlineReview(points, { ...r, decision: 'rejected' })).toMatchObject({
      rejectedPointCount: 5,
      visibleInterfaceAssertedPointCount: 0,
    });
  });
  it('binds a review to exact image, candidate version/geometry and raster dimensions', () => {
    const r = review(),
      actual = {
        sourceImageSha256: r.sourceImageSha256,
        candidateBoundarySha256: r.candidateBoundarySha256,
        width: r.width,
        height: r.height,
      };
    expect(() => assertPhotoHairlineReviewBinding(r, actual)).not.toThrow();
    for (const changed of [
      { sourceImageSha256: r.candidateBoundarySha256 },
      { candidateBoundarySha256: r.sourceImageSha256 },
      { width: 11 },
    ])
      expect(() => assertPhotoHairlineReviewBinding(r, { ...actual, ...changed })).toThrow();
    expect(() =>
      summarizePhotoHairlineReview(points, { ...r, methodVersion: '0.5.0' } as never),
    ).toThrow();
    expect(() =>
      summarizePhotoHairlineReview(points, {
        ...r,
        wholeHairlineMeasurementAuthorized: true,
      } as never),
    ).toThrow();
    expect(() =>
      summarizePhotoHairlineReview(points, {
        ...r,
        regions: [{ kind: 'uncertain', x1: 0, x2: 11, y1: 1, y2: 4 }],
      }),
    ).toThrow();
  });
});
