import { useEffect, useRef } from 'react';
import lottie, { AnimationItem } from 'lottie-web';
import type { LottieAnimationSpec } from '../data/lottieAnimations';

export interface LottiePlayerProps {
  animationData: LottieAnimationSpec | Record<string, unknown>;
  loop?: boolean;
  autoplay?: boolean;
  speed?: number;
  className?: string;
  ariaLabel?: string;
}

export default function LottiePlayer({
  animationData,
  loop = true,
  autoplay = true,
  speed = 1,
  className = 'h-12 w-12',
  ariaLabel,
}: LottiePlayerProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const animRef = useRef<AnimationItem | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let instance: AnimationItem | null = null;
    try {
      instance = lottie.loadAnimation({
        container,
        renderer: 'svg',
        loop: prefersReduced ? false : loop,
        autoplay: prefersReduced ? false : autoplay,
        animationData: structuredClone(animationData),
      });
      instance.setSpeed(speed);
      if (prefersReduced) {
        const total = Math.max(0, instance.totalFrames - 1);
        instance.goToAndStop(loop ? Math.round(total * 0.5) : total, true);
      }
      animRef.current = instance;
    } catch {
      // Keep UI clean if animation initialization fails in restricted runtimes
    }

    return () => {
      instance?.destroy();
      animRef.current = null;
    };
  }, [animationData, autoplay, loop, speed]);

  return (
    <div
      ref={containerRef}
      role={ariaLabel ? 'img' : undefined}
      aria-label={ariaLabel}
      aria-hidden={ariaLabel ? undefined : true}
      className={`select-none pointer-events-none ${className}`}
    />
  );
}
