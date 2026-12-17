import test from 'node:test';
import assert from 'node:assert/strict';
import {
  codingStudioLottie,
  launchRocketLottie,
  speedGaugeLottie,
  successCheckLottie,
  wireframeLayoutLottie,
} from './lottieAnimations';

test('all LottieFiles JSON animations have valid dimensions, frame bounds, layers, and zero external image dependencies', () => {
  const specs = [
    wireframeLayoutLottie,
    codingStudioLottie,
    speedGaugeLottie,
    launchRocketLottie,
    successCheckLottie,
  ];

  for (const spec of specs) {
    assert.ok(spec.w > 0 && spec.h > 0, `${spec.nm} must have positive dimensions`);
    assert.ok(spec.fr >= 24, `${spec.nm} must have smooth frame rate`);
    assert.ok(spec.op > spec.ip, `${spec.nm} outPoint must exceed inPoint`);
    assert.ok(Array.isArray(spec.layers) && spec.layers.length > 0, `${spec.nm} must contain layers`);

    const externalImageAssets = (spec.assets ?? []).filter(
      (asset): asset is { p?: string } =>
        typeof asset === 'object' && asset !== null && typeof (asset as { p?: unknown }).p === 'string' && (asset as { p: string }).p.length > 0
    );
    assert.equal(externalImageAssets.length, 0, `${spec.nm} must remain self-contained pure vector`);
  }
});
