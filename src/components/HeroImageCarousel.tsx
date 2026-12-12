import React, { useCallback, useEffect, useRef, useState } from 'react';

export type CarouselInterview = {
  slug: string;
  title: string;
  interviewee: string;
  role: string;
  company?: string;
  readTime?: string;
  coverImage: string;
  coverImageAlt: string;
  order?: number;
};

const INTERVIEWS_STORAGE_KEY = 'rtt_cms_interviews_v1';
const SITE_CONTENT_STORAGE_KEY = 'rtt_cms_site_content_v1';
const TRANSITION_MS = 850;

function clampHoldSeconds(val: unknown, fallback = 5): number {
  const num = Number(val);
  if (!Number.isFinite(num) || num <= 0) return fallback;
  return Math.max(1, Math.min(60, Math.round(num * 10) / 10));
}

function normalizeCloudInterviews(rawList: any[]): CarouselInterview[] {
  return rawList
    .filter((item) => item && item.slug && item.title)
    .sort((a, b) => (Number(a.order) || 10) - (Number(b.order) || 10))
    .map((item) => {
      const interviewee = item.interviewee || 'Featured Creative';
      const coverImage =
        (typeof item.coverImage === 'string' && item.coverImage.trim()) ||
        `/headshots/${interviewee}.webp`;
      return {
        slug: item.slug,
        title: item.title,
        interviewee,
        role: item.role || 'Copywriter',
        company: item.company || '',
        readTime: item.readTime || '',
        coverImage,
        coverImageAlt: item.coverImageAlt || `Cover image for ${interviewee}`,
        order: item.order,
      };
    });
}

export default function HeroImageCarousel({
  interviews: initialInterviews,
  heading: initialHeading = 'Inside the Messy Middle',
  holdSeconds: initialHoldSeconds = 5,
}: {
  interviews: CarouselInterview[];
  heading?: string;
  holdSeconds?: number;
}) {
  const [items, setItems] = useState<CarouselInterview[]>(initialInterviews);
  const [heading, setHeading] = useState<string>(initialHeading);
  const [holdSeconds, setHoldSeconds] = useState<number>(
    clampHoldSeconds(initialHoldSeconds, 5)
  );

  const [currentIndex, setCurrentIndex] = useState(0);
  const [prevIndex, setPrevIndex] = useState<number | null>(null);
  const [direction, setDirection] = useState<'next' | 'prev'>('next');
  const [transitionKey, setTransitionKey] = useState(0);
  const [isTransitioning, setIsTransitioning] = useState(false);

  const [isHoverPaused, setIsHoverPaused] = useState(false);
  const [userPaused, setUserPaused] = useState(false);
  const [progress, setProgress] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);

  const elapsedMsRef = useRef(0);
  const transitionTimerRef = useRef<number | null>(null);
  const touchStartXRef = useRef<number | null>(null);

  const baseItems = items.length > 0 ? items : initialInterviews;
  const total = baseItems.length;

  // Detect prefers-reduced-motion
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const handler = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener?.('change', handler);
    return () => mq.removeEventListener?.('change', handler);
  }, []);

  // Hydrate latest interviews + admin hold duration & heading from localStorage + /__cms-sync
  useEffect(() => {
    const applySiteConfig = (sc: any) => {
      if (!sc?.home) return;
      if (typeof sc.home.carouselHeading === 'string' && sc.home.carouselHeading.trim()) {
        setHeading(sc.home.carouselHeading.trim());
      }
      if (sc.home.carouselHoldSeconds !== undefined && sc.home.carouselHoldSeconds !== '') {
        setHoldSeconds(clampHoldSeconds(sc.home.carouselHoldSeconds, initialHoldSeconds));
      }
    };

    try {
      const savedInterviews = localStorage.getItem(INTERVIEWS_STORAGE_KEY);
      if (savedInterviews) {
        const parsed = JSON.parse(savedInterviews);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setItems(normalizeCloudInterviews(parsed));
        }
      }
      const savedSite = localStorage.getItem(SITE_CONTENT_STORAGE_KEY);
      if (savedSite) {
        applySiteConfig(JSON.parse(savedSite));
      }
    } catch {
      // ignore storage errors
    }

    fetch('/__cms-sync', { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : null))
      .then((cloud) => {
        if (!cloud || !cloud.ok) return;
        if (Array.isArray(cloud.interviews) && cloud.interviews.length > 0) {
          try {
            localStorage.setItem(
              INTERVIEWS_STORAGE_KEY,
              JSON.stringify(cloud.interviews)
            );
          } catch {
            // ignore
          }
          setItems(normalizeCloudInterviews(cloud.interviews));
        }
        if (cloud.siteContent) {
          applySiteConfig(cloud.siteContent);
        }
      })
      .catch(() => {});
  }, [initialHoldSeconds]);

  // Keep currentIndex valid if interviews list shrinks
  useEffect(() => {
    if (total > 0 && currentIndex >= total) {
      setCurrentIndex(0);
      setPrevIndex(null);
      elapsedMsRef.current = 0;
      setProgress(0);
    }
  }, [total, currentIndex]);

  const goToIndex = useCallback(
    (targetIdx: number, dir: 'next' | 'prev') => {
      if (total <= 1) return;
      const normalized = ((targetIdx % total) + total) % total;
      if (normalized === currentIndex) return;

      if (transitionTimerRef.current !== null) {
        window.clearTimeout(transitionTimerRef.current);
      }

      setPrevIndex(currentIndex);
      setCurrentIndex(normalized);
      setDirection(dir);
      setTransitionKey((k) => k + 1);
      elapsedMsRef.current = 0;
      setProgress(0);

      if (reducedMotion) {
        setPrevIndex(null);
        setIsTransitioning(false);
      } else {
        setIsTransitioning(true);
        transitionTimerRef.current = window.setTimeout(() => {
          setPrevIndex(null);
          setIsTransitioning(false);
        }, TRANSITION_MS);
      }
    },
    [currentIndex, total, reducedMotion]
  );

  const handleNext = useCallback(() => {
    goToIndex(currentIndex + 1, 'next');
  }, [currentIndex, goToIndex]);

  const handlePrev = useCallback(() => {
    goToIndex(currentIndex - 1, 'prev');
  }, [currentIndex, goToIndex]);

  // Clean up transition timeout on unmount
  useEffect(() => {
    return () => {
      if (transitionTimerRef.current !== null) {
        window.clearTimeout(transitionTimerRef.current);
      }
    };
  }, []);

  // Hold timer: pauses smoothly on hover/focus/manual pause & while animating
  useEffect(() => {
    if (total <= 1 || reducedMotion) {
      setProgress(0);
      return;
    }

    const holdMs = holdSeconds * 1000;
    let rafId: number | null = null;
    let lastTick: number | null = null;

    const tick = (now: number) => {
      if (lastTick === null) lastTick = now;
      const dt = Math.min(now - lastTick, 100);
      lastTick = now;

      if (!isHoverPaused && !userPaused && !isTransitioning) {
        elapsedMsRef.current += dt;
        const pct = Math.min(100, (elapsedMsRef.current / holdMs) * 100);
        setProgress(pct);

        if (elapsedMsRef.current >= holdMs) {
          elapsedMsRef.current = 0;
          setProgress(0);
          handleNext();
          return;
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, [
    total,
    holdSeconds,
    isHoverPaused,
    userPaused,
    isTransitioning,
    reducedMotion,
    handleNext,
  ]);

  if (total === 0) return null;

  const activeItem = baseItems[currentIndex] || baseItems[0];
  const outgoingItem = prevIndex !== null ? baseItems[prevIndex] : null;

  const renderSlide = (
    item: CarouselInterview,
    roleClass: string,
    key: string,
    isInteractive: boolean
  ) => (
    <a
      key={key}
      href={`/interviews/${item.slug}`}
      tabIndex={isInteractive ? 0 : -1}
      aria-hidden={!isInteractive || undefined}
      className={`group block absolute inset-0 w-full h-full overflow-hidden focus:outline-none focus:ring-2 focus:ring-inset focus:ring-tiger-500 ${roleClass}`}
    >
      <img
        src={item.coverImage}
        alt={isInteractive ? item.coverImageAlt : ''}
        className="w-full h-full object-cover group-hover:scale-105 group-hover:brightness-110 transition-all duration-700"
        loading="eager"
        width={1200}
        height={628}
      />

      {/* Gradient scrim for crisp overlay text legibility */}
      <div className="absolute inset-0 bg-gradient-to-t from-[#141921]/95 via-[#141921]/35 to-transparent pointer-events-none" />

      {/* Floating top-right CTA badge */}
      <div className="absolute top-4 right-4 sm:top-6 sm:right-6 z-10">
        <span className="inline-flex items-center gap-2 bg-tiger-500 group-hover:bg-offwhite text-charcoal text-xs font-black uppercase tracking-widest px-4 py-2 shadow-xl transition-colors duration-200">
          Read Interview
          <span
            aria-hidden="true"
            className="inline-block transition-transform duration-200 group-hover:translate-x-0.5"
          >
            &rarr;
          </span>
        </span>
      </div>

      {/* Bottom overlayed interview metadata & title */}
      <div className="absolute inset-x-0 bottom-0 p-5 sm:p-8 lg:p-10 z-10 flex flex-col justify-end">
        <div className="flex flex-wrap items-center gap-2 mb-2">
          <span className="bg-charcoal/85 border border-tiger-500/60 text-tiger-500 text-xs font-black uppercase tracking-widest px-2.5 py-0.5">
            {item.interviewee}
          </span>
          {item.role && (
            <span className="text-xs sm:text-sm font-semibold text-gray-200">
              {item.role}
              {item.company ? ` · ${item.company}` : ''}
            </span>
          )}
        </div>
        <h3
          data-rtt-text="carouselSlideTitle"
          className="text-xl sm:text-3xl lg:text-4xl font-black uppercase tracking-tight leading-[1.05] text-offwhite group-hover:text-tiger-500 transition-colors max-w-3xl m-0 drop-shadow-md"
        >
          {item.title}
        </h3>
      </div>
    </a>
  );

  const incomingAnimClass =
    isTransitioning && !reducedMotion
      ? direction === 'next'
        ? 'rtt-slide-in-from-right'
        : 'rtt-slide-in-from-left'
      : '';

  const outgoingAnimClass =
    isTransitioning && !reducedMotion
      ? direction === 'next'
        ? 'rtt-slide-out-to-left'
        : 'rtt-slide-out-to-right'
      : '';

  return (
    <section
      aria-label="Featured interviews spotlight carousel"
      data-rtt-pad="carouselY"
      className="bg-charcoal text-offwhite py-14 sm:py-16 border-y-4 border-tiger-500 relative z-10 shadow-xl"
      onMouseEnter={() => setIsHoverPaused(true)}
      onMouseLeave={() => setIsHoverPaused(false)}
      onFocus={() => setIsHoverPaused(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
          setIsHoverPaused(false);
        }
      }}
    >
      <div data-rtt-pad="containerX" className="container mx-auto px-6 max-w-5xl">
        {/* Header & Controls */}
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-black uppercase tracking-widest text-tiger-500 mb-1.5">
              Featured Interviews &middot;{' '}
              <span className="font-mono">
                {String(currentIndex + 1).padStart(2, '0')} /{' '}
                {String(total).padStart(2, '0')}
              </span>
            </p>
            <h2
              data-cms-text="home.carouselHeading"
              data-rtt-text="carouselHeading"
              className="text-2xl sm:text-3xl font-black uppercase tracking-tight text-offwhite m-0"
            >
              {heading}
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Previous interview"
              disabled={total <= 1}
              className="w-10 h-10 flex items-center justify-center border border-white/25 hover:border-tiger-500 hover:bg-tiger-500 hover:text-charcoal text-offwhite transition-colors cursor-pointer disabled:opacity-40"
            >
              &larr;
            </button>
            <button
              type="button"
              onClick={handleNext}
              aria-label="Next interview"
              disabled={total <= 1}
              className="w-10 h-10 flex items-center justify-center border border-white/25 hover:border-tiger-500 hover:bg-tiger-500 hover:text-charcoal text-offwhite transition-colors cursor-pointer disabled:opacity-40"
            >
              &rarr;
            </button>
            <button
              type="button"
              onClick={() => setUserPaused((p) => !p)}
              aria-label={
                userPaused ? 'Resume slideshow' : 'Pause slideshow'
              }
              className="h-10 px-3.5 text-xs font-bold uppercase tracking-widest border border-white/25 hover:border-tiger-500 text-gray-200 hover:text-tiger-500 transition-colors cursor-pointer"
            >
              {userPaused ? 'Play' : 'Pause'}
            </button>
            <a
              href="/interviews"
              className="hidden sm:inline-flex items-center h-10 px-4 bg-tiger-500 hover:bg-tiger-600 text-charcoal text-xs font-black uppercase tracking-widest transition-colors ml-1"
            >
              All Interviews &rarr;
            </a>
          </div>
        </div>

        {/* Single-Slide Spotlight Stage (1200x628 landscape framing) */}
        <div
          className="relative w-full overflow-hidden bg-black border-2 border-white/15 hover:border-tiger-500/80 shadow-2xl transition-colors duration-300"
          style={{ aspectRatio: '1200 / 628' }}
          onTouchStart={(e) => {
            touchStartXRef.current = e.touches[0]?.clientX ?? null;
          }}
          onTouchEnd={(e) => {
            if (touchStartXRef.current === null) return;
            const endX = e.changedTouches[0]?.clientX ?? touchStartXRef.current;
            const delta = endX - touchStartXRef.current;
            touchStartXRef.current = null;
            if (Math.abs(delta) > 45) {
              if (delta < 0) handleNext();
              else handlePrev();
            }
          }}
        >
          {/* Outgoing slide gliding out with ease-in-out */}
          {outgoingItem &&
            renderSlide(
              outgoingItem,
              `z-10 ${outgoingAnimClass}`,
              `out-${outgoingItem.slug}-${transitionKey}`,
              false
            )}

          {/* Incoming / active slide gliding in with ease-in-out */}
          {renderSlide(
            activeItem,
            `z-20 ${incomingAnimClass}`,
            `in-${activeItem.slug}-${transitionKey}`,
            true
          )}

          {/* Hold-duration progress bar along the bottom edge */}
          {total > 1 && !reducedMotion && (
            <div
              aria-hidden="true"
              className="absolute inset-x-0 bottom-0 h-1 bg-white/15 z-30 pointer-events-none"
            >
              <div
                className="h-full bg-tiger-500 transition-none"
                style={{ width: `${progress}%` }}
              />
            </div>
          )}
        </div>

        {/* Slide Indicator Pills */}
        {total > 1 && (
          <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-2" role="tablist" aria-label="Choose interview slide">
              {baseItems.map((item, idx) => {
                const isActive = idx === currentIndex;
                return (
                  <button
                    key={item.slug}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    aria-label={`Show interview with ${item.interviewee}`}
                    title={`${item.interviewee} — ${item.title}`}
                    onClick={() =>
                      goToIndex(idx, idx > currentIndex ? 'next' : 'prev')
                    }
                    className={`h-2.5 transition-all duration-300 cursor-pointer ${
                      isActive
                        ? 'w-10 bg-tiger-500'
                        : 'w-2.5 bg-white/30 hover:bg-white/60'
                    }`}
                  />
                );
              })}
            </div>

            <p className="text-[11px] uppercase tracking-widest text-gray-400 m-0">
              {userPaused
                ? 'Paused'
                : isHoverPaused
                  ? 'Paused on hover'
                  : `Auto-advances every ${holdSeconds}s`}
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
