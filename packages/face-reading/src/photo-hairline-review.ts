import { FaceAuthorityValidationError } from './validation.js';

export interface PhotoHairlineRegion {
  readonly kind: 'visible_skin_hair_interface' | 'fringe_or_occluded' | 'uncertain';
  readonly x1: number;
  readonly y1: number;
  readonly x2: number;
  readonly y2: number;
}

/** Private human assertions, never FR313/FR318 admission or a corrected detector. */
export interface PhotoHairlineReview {
  readonly schemaVersion: 'face-photo-private-hairline-review-v1';
  readonly assertionAuthority: 'human_review_assertion';
  readonly sourceImageSha256: string;
  readonly candidateBoundarySha256: string;
  readonly methodId: 'adaptive_skin_edge_texture_continuity';
  readonly methodVersion: '0.4.0';
  readonly width: number;
  readonly height: number;
  readonly coordinateFrame: 'encoded_raster_top_left_no_exif_rotation';
  readonly decision: 'partial' | 'rejected' | 'undetermined';
  readonly notes: string;
  readonly regions: readonly PhotoHairlineRegion[];
  readonly wholeHairlineMeasurementAuthorized: false;
}

function fail(): never {
  throw new FaceAuthorityValidationError('Private hairline review or capture binding invalid.');
}

export function assertPhotoHairlineReview(review: PhotoHairlineReview): void {
  if (
    review.schemaVersion !== 'face-photo-private-hairline-review-v1' ||
    review.assertionAuthority !== 'human_review_assertion' ||
    !/^sha256:[a-f0-9]{64}$/u.test(review.sourceImageSha256) ||
    !/^sha256:[a-f0-9]{64}$/u.test(review.candidateBoundarySha256) ||
    review.methodId !== 'adaptive_skin_edge_texture_continuity' ||
    review.methodVersion !== '0.4.0' ||
    review.coordinateFrame !== 'encoded_raster_top_left_no_exif_rotation' ||
    !['partial', 'rejected', 'undetermined'].includes(review.decision) ||
    review.wholeHairlineMeasurementAuthorized !== false ||
    typeof review.notes !== 'string' ||
    review.notes.length > 4000 ||
    !Array.isArray(review.regions) ||
    review.regions.length > 100
  )
    fail();
  for (const size of [review.width, review.height])
    if (!Number.isSafeInteger(size) || size <= 0 || size > 16000) fail();
  for (const r of review.regions) {
    if (!['visible_skin_hair_interface', 'fringe_or_occluded', 'uncertain'].includes(r.kind))
      fail();
    for (const n of [r.x1, r.x2, r.y1, r.y2]) if (!Number.isFinite(n)) fail();
    if (
      r.x1 < 0 ||
      r.y1 < 0 ||
      r.x2 > review.width ||
      r.y2 > review.height ||
      r.x2 <= r.x1 ||
      r.y2 <= r.y1
    )
      fail();
  }
}

export function assertPhotoHairlineReviewBinding(
  review: PhotoHairlineReview,
  actual: {
    sourceImageSha256: string;
    candidateBoundarySha256: string;
    width: number;
    height: number;
  },
): void {
  assertPhotoHairlineReview(review);
  if (
    review.sourceImageSha256 !== actual.sourceImageSha256 ||
    review.candidateBoundarySha256 !== actual.candidateBoundarySha256 ||
    review.width !== actual.width ||
    review.height !== actual.height
  )
    fail();
}

/** Split the original ordered path; never join across occlusion or invent coordinates.
 * Colored rectangles are assertions about scope, not automatically verified anatomy.
 * An unlocalized partial review makes ZERO points eligible. Negative regions win.
 */
export function summarizePhotoHairlineReview(
  points: readonly (readonly [number, number])[],
  review?: PhotoHairlineReview,
) {
  if (review) assertPhotoHairlineReview(review);
  const categories = points.map(([x, y]) => {
    if (review?.decision === 'rejected') return 'rejected' as const;
    const inside =
      review?.regions.filter((r) => x >= r.x1 && x <= r.x2 && y >= r.y1 && y <= r.y2) ?? [];
    if (inside.some((r) => r.kind === 'fringe_or_occluded')) return 'fringe_or_occluded' as const;
    if (inside.some((r) => r.kind === 'uncertain')) return 'uncertain' as const;
    if (
      review?.decision === 'partial' &&
      inside.some((r) => r.kind === 'visible_skin_hair_interface')
    )
      return 'visible_interface_assertion' as const;
    return 'unreviewed' as const;
  });
  let visibleRuns = 0;
  for (let i = 0; i < categories.length; i++)
    if (
      categories[i] === 'visible_interface_assertion' &&
      categories[i - 1] !== 'visible_interface_assertion'
    )
      visibleRuns++;
  return {
    status: review ? 'human_scope_review_recorded' : 'human_scope_review_not_supplied',
    decision: review?.decision ?? 'not_reviewed',
    notes: review?.notes ?? null,
    originalCandidatePointCount: points.length,
    visibleInterfaceAssertedPointCount: categories.filter(
      (k) => k === 'visible_interface_assertion',
    ).length,
    visibleInterfaceContiguousRunCount: visibleRuns,
    fringeOrOccludedPointCount: categories.filter((k) => k === 'fringe_or_occluded').length,
    uncertainPointCount: categories.filter((k) => k === 'uncertain').length,
    rejectedPointCount: categories.filter((k) => k === 'rejected').length,
    unreviewedPointCount: categories.filter((k) => k === 'unreviewed').length,
    spatialScopeProvided: (review?.regions.length ?? 0) > 0,
    originalCandidatePreserved: true,
    regionJudgmentsAreHumanAssertions: true,
    wholeHairlineMeasurementAuthorized: false,
    traditionalAnchorAuthorized: false,
    blockedReasons:
      review?.decision === 'rejected'
        ? ['human_rejected_fringe_outline_is_not_observed_hairline']
        : review
          ? [
              'partial_or_uncertain_review_is_not_whole_hairline_admission',
              ...(review.regions.length === 0 ? ['review_has_no_pixel_region_annotations'] : []),
            ]
          : ['hairline_candidate_not_human_scope_reviewed'],
  } as const;
}
