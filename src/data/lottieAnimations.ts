import uiUxDesignJson from './lottie/ui-ux-design.json';
import codingStudioJson from './lottie/coding-studio.json';
import speedometerJson from './lottie/speedometer.json';
import rocketLaunchJson from './lottie/rocket-launch.json';
import successConfettiJson from './lottie/success-confetti.json';

export interface LottieAnimationSpec {
  v: string;
  fr: number;
  ip: number;
  op: number;
  w: number;
  h: number;
  nm: string;
  ddd: number;
  assets: unknown[];
  layers: Record<string, unknown>[];
}

export const wireframeLayoutLottie = uiUxDesignJson as unknown as LottieAnimationSpec;
export const codingStudioLottie = codingStudioJson as unknown as LottieAnimationSpec;
export const speedGaugeLottie = speedometerJson as unknown as LottieAnimationSpec;
export const launchRocketLottie = rocketLaunchJson as unknown as LottieAnimationSpec;
export const successCheckLottie = successConfettiJson as unknown as LottieAnimationSpec;
