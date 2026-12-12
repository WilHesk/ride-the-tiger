import React, { useEffect, useRef, useState } from 'react';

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
  heading = 'Inside the Messy Middle',
}: {
  interviews: CarouselInterview[];
  heading?: string;
}) {
  const [items, setItems] = useState<CarouselInterview[]>(initialInterviews);
  const [isPaused, setIsPaused] = useState(false);
  const [userPaused, setUserPaused] = useState(false);

  const scrollerRef = useRef<HTMLDivElement | null>(null);
  const singleSetRef = useRef<HTMLDivElement | null>(null);
  const rafRef = useRef<number | null>(null);
  const lastTimeRef = useRef<number | null>(null);
  const isManualScrollingRef = useRef(false);
  const manualScrollTimerRef = useRef<number | null>(null);

  // Hydrate latest interviews from localStorage + /__cms-sync so newly added articles auto-populate
  useEffect(() => {
    try {
      const saved = localStorage.getItem(INTERVIEWS_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setItems(normalizeCloudInterviews(parsed));
        }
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
      })
      .catch(() => {});
  }, []);

  // Ensure one logical half-track is wide enough for seamless infinite looping even with 1–2 articles
  const baseItems = items.length > 0 ? items : initialInterviews;
  const repeatFactor = baseItems.length > 0 ? Math.max(1, Math.ceil(4 / baseItems.length)) : 1;
  const halfTrackItems: CarouselInterview[] = [];
  for (let r = 0; r < repeatFactor; r++) {
    halfTrackItems.push(...baseItems);
  }

  // Smooth infinite marquee animation with automatic pause on hover/focus & reduced-motion support
  useEffect(() => {
    const scroller = scrollerRef.current;
    if (!scroller || halfTrackItems.length === 0) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    const SPEED_PX_PER_SEC = 52;

    const tick = (now: number) => {
      if (lastTimeRef.current === null) {
        lastTimeRef.current = now;
      }
      const dt = Math.min((now - lastTimeRef.current) / 1000, 0.1);
      lastTimeRef.current = now;

      if (!isPaused && !userPaused && !isManualScrollingRef.current) {
        const loopWidth = singleSetRef.current?.offsetWidth || scroller.scrollWidth / 2;
        if (loopWidth > 0) {
          scroller.scrollLeft += SPEED_PX_PER_SEC * dt;
          if (scroller.scrollLeft >= loopWidth) {
            scroller.scrollLeft -= loopWidth;
          }
        }
      }

      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      lastTimeRef.current = null;
    };
  }, [isPaused, userPaused, halfTrackItems.length]);

  const handleStep = (direction: -1 | 1) => {
    const scroller = scrollerRef.current;
    if (!scroller) return;
    const loopWidth = singleSetRef.current?.offsetWidth || scroller.scrollWidth / 2;
    const stepPx = Math.min(540, Math.max(300, scroller.clientWidth * 0.65));

    isManualScrollingRef.current = true;
    if (manualScrollTimerRef.current !== null) {
      window.clearTimeout(manualScrollTimerRef.current);
    }

    // Wrap cleanly before scrolling backward past 0
    if (direction === -1 && scroller.scrollLeft < stepPx && loopWidth > 0) {
      scroller.scrollLeft += loopWidth;
    }

    scroller.scrollBy({
      left: direction * stepPx,
      behavior: 'smooth',
    });

    manualScrollTimerRef.current = window.setTimeout(() => {
      if (loopWidth > 0 && scroller.scrollLeft >= loopWidth) {
        scroller.scrollLeft -= loopWidth;
      }
      isManualScrollingRef.current = false;
    }, 650);
  };

  if (baseItems.length === 0) return null;

  const renderCard = (item: CarouselInterview, key: string, ariaHidden = false) => (
    <a
      key={key}
      href={`/interviews/${item.slug}`}
      tabIndex={ariaHidden ? -1 : 0}
      aria-hidden={ariaHidden || undefined}
      className="group relative block shrink-0 w-[84vw] sm:w-[460px] lg:w-[540px] bg-black border-2 border-white/15 hover:border-tiger-500 overflow-hidden shadow-2xl transition-colors duration-300 focus:outline-none focus:ring-2 focus:ring-tiger-500"
      style={{ aspectRatio: '1200 / 628' }}
    >
      <img
        src={item.coverImage}
        alt={ariaHidden ? '' : item.coverImageAlt}
        className="w-full h-full object-cover group-hover:scale-105 group-hover:brightness-110 transition-all duration-700"
        loading="eager"
        width={1200}
        height={628}
      />

      {/* Editorial scrim for legible overlay text */}
      <div className="absolute inset-0 bg-gradient-to-t from-[#161b23]/95 via-[#161b23]/45 to-transparent pointer-events-none transition-opacity duration-300" />

      {/* Top-right floating article link pill */}
      <div className="absolute top-3.5 right-3.5 z-10">
        <span className="inline-flex items-center gap-1.5 bg-tiger-500 group-hover:bg-offwhite text-charcoal text-[11px] font-black uppercase tracking-widest px-3 py-1.5 shadow-lg transition-colors duration-200">
          Read Interview
          <span
            aria-hidden="true"
            className="inline-block transition-transform duration-200 group-hover:translate-x-0.5"
          >
            &rarr;
          </span>
        </span>
      </div>

      {/* Bottom overlay caption & headline */}
      <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6 z-10 flex flex-col justify-end">
        <div className="flex items-center gap-2 mb-1.5">
          <span className="text-xs font-black uppercase tracking-widest text-tiger-500">
            {item.interviewee}
          </span>
          {item.role && (
            <>
              <span className="text-white/40 text-xs">&middot;</span>
              <span className="text-xs font-medium text-gray-300 truncate">
                {item.role}
              </span>
            </>
          )}
        </div>
        <h3 className="text-lg sm:text-xl font-black uppercase tracking-tight leading-snug text-offwhite group-hover:text-tiger-500 transition-colors line-clamp-2 m-0">
          {item.title}
        </h3>
      </div>
    </a>
  );

  return (
    <section
      aria-label="Featured interviews gallery"
      className="bg-charcoal text-offwhite py-14 sm:py-16 border-y-4 border-tiger-500 relative z-10 shadow-xl overflow-hidden"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onFocus={() => setIsPaused(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
          setIsPaused(false);
        }
      }}
    >
      {/* Top header bar with controls */}
      <div className="container mx-auto px-6 max-w-5xl mb-7 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-black uppercase tracking-widest text-tiger-500 mb-1.5">
            Latest Conversations &middot; {baseItems.length}{' '}
            {baseItems.length === 1 ? 'Interview' : 'Interviews'}
          </p>
          <h2
            data-cms-text="home.carouselHeading"
            className="text-2xl sm:text-3xl font-black uppercase tracking-tight text-offwhite m-0"
          >
            {heading}
          </h2>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => handleStep(-1)}
            aria-label="Previous interview"
            className="w-10 h-10 flex items-center justify-center border border-white/25 hover:border-tiger-500 hover:bg-tiger-500 hover:text-charcoal text-offwhite transition-colors cursor-pointer"
          >
            &larr;
          </button>
          <button
            type="button"
            onClick={() => handleStep(1)}
            aria-label="Next interview"
            className="w-10 h-10 flex items-center justify-center border border-white/25 hover:border-tiger-500 hover:bg-tiger-500 hover:text-charcoal text-offwhite transition-colors cursor-pointer"
          >
            &rarr;
          </button>
          <button
            type="button"
            onClick={() => setUserPaused((p) => !p)}
            aria-label={userPaused ? 'Resume carousel animation' : 'Pause carousel animation'}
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

      {/* Animated carousel track with subtle edge fades */}
      <div className="relative">
        <div
          aria-hidden="true"
          className="pointer-events-none hidden md:block absolute inset-y-0 left-0 w-16 bg-gradient-to-r from-[#232A36] to-transparent z-20"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none hidden md:block absolute inset-y-0 right-0 w-16 bg-gradient-to-l from-[#232A36] to-transparent z-20"
        />

        <div
          ref={scrollerRef}
          className="flex overflow-x-auto no-scrollbar select-none"
          style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
        >
          {/* Set A (measured for seamless wrap) */}
          <div ref={singleSetRef} className="flex gap-6 pr-6 pl-6 shrink-0">
            {halfTrackItems.map((item, idx) =>
              renderCard(item, `set-a-${item.slug}-${idx}`, false)
            )}
          </div>

          {/* Set B (duplicate for infinite seamless scroll) */}
          <div className="flex gap-6 pr-6 shrink-0" aria-hidden="true">
            {halfTrackItems.map((item, idx) =>
              renderCard(item, `set-b-${item.slug}-${idx}`, true)
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
