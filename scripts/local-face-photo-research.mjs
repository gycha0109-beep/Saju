import { spawnSync } from 'node:child_process';
import { mkdir, mkdtemp, readFile, writeFile, rm, stat, rename } from 'node:fs/promises';
import { isAbsolute, resolve, relative, sep } from 'node:path';
import { fileURLToPath, URL } from 'node:url';
import process from 'node:process';
import { createHash } from 'node:crypto';
import { analyzePhotoThreeDivisionsResearch } from '../.face-reading-dist/photo-three-divisions-research.js';
import { FR26_MEDIAPIPE_FACE_LANDMARKER_MODEL } from '../.face-reading-dist/mediapipe-face-landmarker-runtime-fr26.js';
import { consumePhotoMetricEvidence } from '../.face-reading-dist/photo-metric-evidence.js';
import {
  assertPhotoHairlineReview,
  assertPhotoHairlineReviewBinding,
} from '../.face-reading-dist/photo-hairline-review.js';

const root = fileURLToPath(new URL('../', import.meta.url));
const cache = resolve(root, '.cache/face-reading');
const MAX_BYTES = 16 * 1024 * 1024;

// Local output is opt-in, exclusive, and never inside tracked source directories.
function privateOutput(path) {
  const absolute = resolve(path);
  const repoRelative = relative(root, absolute);
  if (
    !isAbsolute(repoRelative) &&
    repoRelative !== '..' &&
    !repoRelative.startsWith(`..${sep}`) &&
    !absolute.startsWith(cache + sep)
  )
    throw new Error('private output must not enter repository source');
  return absolute;
}

export async function runLocalFacePhotoResearch(args) {
  let imagePath;
  let output;
  let labels;
  let referenceFile;
  let metricFile;
  let hairlineReviewFile;
  for (let index = 0; index < args.length; index++) {
    const arg = args[index];
    const value = args[++index];
    if (value === undefined) throw new Error('missing photo argument');
    if (arg === '--image' && imagePath === undefined) imagePath = resolve(value);
    else if (arg === '--output' && output === undefined) output = privateOutput(value);
    else if (arg === '--image-reference-y' && labels === undefined) labels = JSON.parse(value);
    else if (arg === '--image-reference-file' && referenceFile === undefined)
      referenceFile = privateOutput(value);
    else if (arg === '--metric-evidence' && metricFile === undefined)
      metricFile = privateOutput(value);
    else if (arg === '--hairline-review' && hairlineReviewFile === undefined)
      hairlineReviewFile = privateOutput(value);
    else throw new Error('unsupported photo argument');
  }
  if (imagePath === undefined) throw new Error('image required');
  if ((await stat(imagePath)).size > MAX_BYTES) throw new Error('image resource limit');
  // A single immutable byte snapshot is passed to both local extractors. No
  // previously generated hairline JSON or second image can be joined here.
  const bytes = await readFile(imagePath);
  if (bytes.length === 0 || bytes.length > MAX_BYTES) throw new Error('image resource limit');
  const actualDigest = `sha256:${createHash('sha256').update(bytes).digest('hex')}`;
  let referenceBinding;
  if (referenceFile !== undefined) {
    if (labels !== undefined || (await stat(referenceFile)).size > 262144)
      throw new Error('ambiguous or oversized image references');
    referenceBinding = JSON.parse(await readFile(referenceFile, 'utf8'));
    if (
      referenceBinding.schemaVersion !== 'face-photo-private-image-labels-v1' ||
      referenceBinding.sourceImageSha256 !== actualDigest ||
      referenceBinding.coordinateFrame !== 'encoded_raster_top_left_no_exif_rotation'
    )
      throw new Error('image label capture mismatch');
    labels = referenceBinding.labels;
  }
  let metricEvidence;
  let hairlineReview;
  if (hairlineReviewFile !== undefined) {
    if ((await stat(hairlineReviewFile)).size > 262144)
      throw new Error('hairline review resource limit');
    hairlineReview = JSON.parse(await readFile(hairlineReviewFile, 'utf8'));
    assertPhotoHairlineReview(hairlineReview);
    if (hairlineReview.sourceImageSha256 !== actualDigest)
      throw new Error('hairline review capture mismatch');
  }
  if (metricFile !== undefined) {
    if ((await stat(metricFile)).size > 4 * 1024 * 1024)
      throw new Error('metric evidence resource limit');
    metricEvidence = consumePhotoMetricEvidence(
      JSON.parse(await readFile(metricFile, 'utf8')),
      actualDigest,
    );
  }
  await mkdir(cache, { recursive: true });
  const model = resolve(cache, 'photo-research-face-landmarker.task');
  try {
    await stat(model);
  } catch {
    const response = await globalThis.fetch(FR26_MEDIAPIPE_FACE_LANDMARKER_MODEL);
    if (!response.ok) throw new Error('model unavailable');
    const modelBytes = new Uint8Array(await response.arrayBuffer());
    if (modelBytes.length === 0 || modelBytes.length > 64 * 1024 * 1024)
      throw new Error('model resource limit');
    const pending = resolve(cache, `photo-research-model-${process.pid}.pending`);
    await writeFile(pending, modelBytes, { flag: 'wx', mode: 0o600 });
    await rename(pending, model);
  }
  const work = await mkdtemp(resolve(cache, 'photo-run-'));
  try {
    const snapshot = resolve(work, 'input-image');
    await writeFile(snapshot, bytes, { flag: 'wx', mode: 0o600 });
    const child = spawnSync(
      process.env.FACE_READING_PYTHON || (process.platform === 'win32' ? 'python' : 'python3'),
      [
        resolve(root, 'tools/face-reading/observe_local_photo.py'),
        '--image',
        snapshot,
        '--model',
        model,
        '--work',
        work,
      ],
      {
        cwd: root,
        encoding: 'utf8',
        maxBuffer: 4 * 1024 * 1024,
        timeout: 120000,
        windowsHide: true,
      },
    );
    if (child.error || child.status !== 0)
      throw new Error('private photo inference failed; check documented runtime dependencies');
    const observation = JSON.parse(child.stdout);
    if (
      referenceBinding &&
      (referenceBinding.width !== observation.width ||
        referenceBinding.height !== observation.height)
    )
      throw new Error('image label dimensions mismatch');
    if (hairlineReview) {
      if (observation.faceLandmarks.length !== 1 || !observation.hairline)
        throw new Error('review candidate unavailable');
      assertPhotoHairlineReviewBinding(hairlineReview, {
        sourceImageSha256: actualDigest,
        candidateBoundarySha256:
          'sha256:' +
          createHash('sha256')
            .update(JSON.stringify(observation.hairline.boundaryPoints))
            .digest('hex'),
        width: observation.width,
        height: observation.height,
      });
    }
    const result = analyzePhotoThreeDivisionsResearch(
      observation,
      labels,
      metricEvidence,
      hairlineReview,
    );
    const report = {
      ...result,
      imageLabelCaptureBinding: referenceBinding
        ? 'same_frozen_image_bytes_verified_labels_are_human_assertions'
        : 'no_byte_bound_human_label_file',
      runtimeAssets: {
        modelRef: FR26_MEDIAPIPE_FACE_LANDMARKER_MODEL,
        verificationState: 'reference_pinned_bytes_unverified',
        pythonRuntimeIsFr26JavaScriptRuntime: false,
      },
    };
    if (output !== undefined)
      await writeFile(output, JSON.stringify(report, null, 2) + '\n', { flag: 'wx', mode: 0o600 });
    return report;
  } finally {
    // Only this mkdtemp child may be removed; never any caller-supplied path.
    if (work.startsWith(cache + sep) && relative(cache, work).startsWith('photo-run-'))
      await rm(work, { recursive: true, force: true });
  }
}
