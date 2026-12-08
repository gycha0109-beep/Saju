import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { readFile, writeFile } from 'node:fs/promises';
import { resolve, basename, relative, isAbsolute, sep } from 'node:path';
import { fileURLToPath, URL } from 'node:url';
import process from 'node:process';
import { prepareWorksheet } from './run-multisignal-hairline-review-packet.mjs';
import { assertPhotoHairlineReviewBinding } from '../.face-reading-dist/photo-hairline-review.js';

const root = fileURLToPath(new URL('../', import.meta.url));
function privatePath(path) {
  const full = resolve(path),
    rel = relative(root, full);
  if (
    !isAbsolute(rel) &&
    rel !== '..' &&
    !rel.startsWith(`..${sep}`) &&
    !full.startsWith(resolve(root, '.cache/face-reading') + sep)
  )
    throw new Error('private review output/input must stay outside repository source');
  return full;
}

/** One standalone private review artifact; no new HTTP/API application. */
export async function prepareFacePhotoReview(summaryPath, outputPath, reviewsDirectory) {
  const worksheet = await prepareWorksheet(privatePath(summaryPath));
  const rows = [];
  for (const record of worksheet.records) {
    const detail = JSON.parse(await readFile(record.privateEvidence.candidatePath, 'utf8'));
    const bytes = await readFile(detail.sourcePath);
    if (bytes.length > 16 * 1024 * 1024) throw new Error('private image resource limit');
    // Decode the same encoded raster used by the existing extractor, without
    // browser EXIF auto-rotation changing the coordinate system of human labels.
    const rendered = spawnSync(
      process.env.FACE_READING_PYTHON || (process.platform === 'win32' ? 'python' : 'python3'),
      [
        '-c',
        "import sys,io,json,base64; from PIL import Image; im=Image.open(io.BytesIO(sys.stdin.buffer.read())).convert('RGB'); b=io.BytesIO(); im.save(b,format='PNG'); print(json.dumps({'width':im.width,'height':im.height,'image':base64.b64encode(b.getvalue()).decode('ascii')}))",
      ],
      { input: bytes, maxBuffer: 64 * 1024 * 1024, windowsHide: true },
    );
    if (rendered.error || rendered.status !== 0) throw new Error('private raster preview failed');
    const raster = JSON.parse(rendered.stdout.toString('utf8'));
    const sourceImageSha256 = 'sha256:' + createHash('sha256').update(bytes).digest('hex');
    const candidateBoundarySha256 =
      'sha256:' + createHash('sha256').update(JSON.stringify(detail.boundaryPoints)).digest('hex');
    let humanScopeReview = null;
    if (reviewsDirectory) {
      try {
        const reviewBytes = await readFile(
          resolve(privatePath(reviewsDirectory), record.recordId + '-hairline-review.json'),
        );
        if (reviewBytes.length > 262144) throw new Error('review resource limit');
        humanScopeReview = JSON.parse(reviewBytes.toString('utf8'));
        assertPhotoHairlineReviewBinding(humanScopeReview, {
          sourceImageSha256,
          candidateBoundarySha256,
          width: raster.width,
          height: raster.height,
        });
      } catch (error) {
        if (error.code !== 'ENOENT') throw error;
      }
    }
    const guard = detail.exposureGuardReasons;
    const reason = detail.candidateBoundaryExposed
      ? '후보선 표시 · 정확성은 사람 확인 필요'
      : guard.length
        ? '기존 노출 보호 규칙: ' + guard.join(', ')
        : !detail.rawSignals.faceBasisStable
          ? '얼굴 탐색 기준이 안정적이지 않음'
          : '기존 후보 표시 조건 미충족 · 경계 범위 신호 ' +
            detail.rawSignals.pathCoverage.toFixed(3);
    rows.push({
      id: record.recordId,
      fileName: basename(detail.sourcePath),
      width: raster.width,
      height: raster.height,
      sourceImageSha256,
      candidateBoundarySha256,
      humanScopeReview,
      original: 'data:image/png;base64,' + raster.image,
      overlay: record.privateEvidence.overlayPath
        ? 'data:image/jpeg;base64,' +
          (await readFile(record.privateEvidence.overlayPath)).toString('base64')
        : null,
      candidate: detail.candidateBoundaryExposed,
      state: detail.engineeringPreviewState,
      reason,
      labels: {
        assertionAuthority: 'human_label_assertion',
        visibleOnly: true,
        hairlineY: null,
        browY: null,
        nasalApexY: null,
        lowerFaceY: null,
      },
    });
  }
  const data = JSON.stringify({ worksheet, rows }).replace(/</gu, '\\u003c');
  const template = await readFile(
    new URL('../tools/face-reading/photo-review-template.html', import.meta.url),
    'utf8',
  );
  const page = template.replace('__PRIVATE_REVIEW_DATA__', () => data);
  await writeFile(privatePath(outputPath), page, { flag: 'wx', mode: 0o600 });
  return {
    status: 'private_review_prepared',
    recordCount: rows.length,
    humanReviewGenerated: false,
  };
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    const args = process.argv.slice(2);
    if (
      ![4, 6].includes(args.length) ||
      args[0] !== '--summary' ||
      args[2] !== '--output' ||
      (args.length === 6 && args[4] !== '--reviews-directory')
    )
      throw new Error('arguments');
    process.stdout.write(
      JSON.stringify(await prepareFacePhotoReview(args[1], args[3], args[5])) + '\n',
    );
  } catch {
    process.stderr.write('{"error":"PRIVATE_PHOTO_REVIEW_PREPARATION_FAILED"}\n');
    process.exitCode = 1;
  }
}
