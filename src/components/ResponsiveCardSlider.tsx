import { ReactNode, useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface ResponsiveCardSliderProps {
  itemsCount: number;
  ariaLabel: string;
  desktopGridClass: string;
  trackClassName?: string;
  resetKey?: string | number;
  testId?: string;
  children: ReactNode;
}

export default function ResponsiveCardSlider({
  itemsCount,
  ariaLabel,
  desktopGridClass,
  trackClassName = '',
  resetKey,
  testId,
  children,
}: ResponsiveCardSliderProps) {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  const syncActiveSlide = useCallback(() => {
    const track = trackRef.current;
    if (!track || track.children.length === 0) return;
    const currentScroll = track.scrollLeft;
    let closestIndex = 0;
    let minDistance = Number.POSITIVE_INFINITY;

    for (let i = 0; i < track.children.length; i++) {
      const child = track.children[i] as HTMLElement;
      const targetOffset = Math.max(0, child.offsetLeft - track.offsetLeft - 8);
      const distance = Math.abs(targetOffset - currentScroll);
      if (distance < minDistance) {
        minDistance = distance;
        closestIndex = i;
      }
    }

    setActiveIndex(closestIndex);
  }, []);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    track.scrollTo({ left: 0, behavior: 'auto' });
    setActiveIndex(0);
  }, [resetKey, itemsCount]);

  const scrollToSlide = (targetIndex: number) => {
    const track = trackRef.current;
    if (!track || track.children.length === 0) return;
    const clamped = Math.max(0, Math.min(track.children.length - 1, targetIndex));
    const child = track.children[clamped] as HTMLElement | undefined;
    if (!child) return;
    track.scrollTo({
      left: Math.max(0, child.offsetLeft - track.offsetLeft - 8),
      behavior: 'smooth',
    });
    setActiveIndex(clamped);
  };

  const hasMultipleSlides = itemsCount > 1;

  return (
    <div data-testid={testId} className="relative">
      <div
        ref={trackRef}
        role="region"
        aria-label={ariaLabel}
        onScroll={syncActiveSlide}
        className={`flex items-stretch overflow-x-auto snap-x snap-mandatory scroll-smooth no-scrollbar gap-4 px-2 py-4 -mx-2 -my-4 lg:overflow-visible lg:p-0 lg:m-0 ${desktopGridClass} ${trackClassName}`}
      >
        {children}
      </div>

      {hasMultipleSlides && (
        <div className="mt-4 flex items-center justify-between gap-3 lg:hidden">
          <div className="flex items-center gap-1.5" role="tablist" aria-label={`${ariaLabel} slides`}>
            {Array.from({ length: itemsCount }).map((_, idx) => {
              const isActive = idx === activeIndex;
              return (
                <button
                  key={idx}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  aria-label={`Slide ${idx + 1} of ${itemsCount}`}
                  onClick={() => scrollToSlide(idx)}
                  className={`h-2 rounded-full transition-all ${
                    isActive
                      ? 'w-6 bg-[#E21B70]'
                      : 'w-2 bg-slate-300 hover:bg-slate-400'
                  }`}
                />
              );
            })}
          </div>

          <div className="flex items-center gap-2">
            <span className="text-[11px] font-mono font-semibold text-slate-500 tabular-nums mr-1">
              {activeIndex + 1} / {itemsCount}
            </span>
            <button
              type="button"
              onClick={() => scrollToSlide(activeIndex - 1)}
              disabled={activeIndex <= 0}
              aria-label="Previous card"
              className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 shadow-2xs transition-colors hover:border-[#E21B70] hover:text-[#E21B70] disabled:opacity-40 disabled:pointer-events-none"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => scrollToSlide(activeIndex + 1)}
              disabled={activeIndex >= itemsCount - 1}
              aria-label="Next card"
              className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 shadow-2xs transition-colors hover:border-[#E21B70] hover:text-[#E21B70] disabled:opacity-40 disabled:pointer-events-none"
            >
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
