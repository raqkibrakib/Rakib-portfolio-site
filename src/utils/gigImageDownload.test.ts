import test from 'node:test';
import assert from 'node:assert/strict';
import {
  FIVERR_GIG_EXPORT_HEIGHT,
  FIVERR_GIG_EXPORT_WIDTH,
  buildGigDownloadFilename,
  computeCoverCropRect,
  sanitizeDownloadSlug,
} from './gigImageDownload';

test('computeCoverCropRect preserves aspect ratio without distortion for wider sources', () => {
  const rect = computeCoverCropRect(1376, 768, FIVERR_GIG_EXPORT_WIDTH, FIVERR_GIG_EXPORT_HEIGHT);
  assert.equal(rect.sy, 0);
  assert.equal(rect.sh, 768);
  assert.ok(rect.sx > 0);
  assert.ok(Math.abs(rect.sw / rect.sh - FIVERR_GIG_EXPORT_WIDTH / FIVERR_GIG_EXPORT_HEIGHT) < 0.001);
});

test('computeCoverCropRect preserves aspect ratio without distortion for taller sources', () => {
  const rect = computeCoverCropRect(1000, 1000, 1280, 769);
  assert.equal(rect.sx, 0);
  assert.equal(rect.sw, 1000);
  assert.ok(rect.sy > 0);
  assert.ok(Math.abs(rect.sw / rect.sh - 1280 / 769) < 0.001);
});

test('sanitizeDownloadSlug and buildGigDownloadFilename produce clean HD filenames', () => {
  assert.equal(sanitizeDownloadSlug('Build Responsive WordPress!'), 'build-responsive-wordpress');
  assert.equal(sanitizeDownloadSlug('***'), 'fiverr-gig-banner');
  assert.equal(
    buildGigDownloadFilename('gig-responsive-wp', 'jpg'),
    'gig-responsive-wp-hd-1280x769.jpg'
  );
  assert.equal(
    buildGigDownloadFilename('gig-landing-page', 'png'),
    'gig-landing-page-hd-1280x769.png'
  );
});
