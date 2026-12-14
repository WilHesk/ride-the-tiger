import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  TYPOGRAPHY_TOKENS,
  PADDING_TOKENS,
  getDefaultDesignConfig,
  normalizeDesignConfig,
  type DesignConfig,
  type TokenDefinition,
} from '../utils/designTokens';

type BreakpointKey = 'mobile' | 'tablet' | 'desktop';
type EditMode = BreakpointKey | 'all';
type CategoryFilter = 'all' | 'typography' | 'padding';

const SITE_CONTENT_KEY = 'rtt_cms_site_content_v1';

const VIEWPORT_WIDTHS: Record<BreakpointKey, number> = {
  mobile: 390,
  tablet: 780,
  desktop: 1280,
};

const PREVIEW_PAGES = [
  { label: 'Home (/)', path: '/' },
  { label: 'Interviews (/interviews)', path: '/interviews' },
  { label: 'Sample Article', path: '/interviews/joe-emery' },
  { label: 'About (/about)', path: '/about' },
];

export default function DesignStudio({
  initialSiteContent,
  sampleArticleSlug = 'joe-emery',
}: {
  initialSiteContent: any;
  sampleArticleSlug?: string;
}) {
  const [design, setDesign] = useState<DesignConfig>(() =>
    normalizeDesignConfig(initialSiteContent?.design)
  );
  const [editMode, setEditMode] = useState<EditMode>('desktop');
  const [previewDevice, setPreviewDevice] = useState<BreakpointKey>('desktop');
  const [category, setCategory] = useState<CategoryFilter>('all');
  const [previewPath, setPreviewPath] = useState<string>('/');
  const [filterByPage, setFilterByPage] = useState<boolean>(false);
  const [saveStatus, setSaveStatus] = useState<string>('');
  const [isSaving, setIsSaving] = useState<boolean>(false);

  const iframeRef = useRef<HTMLIFrameElement | null>(null);
  const previewContainerRef = useRef<HTMLDivElement | null>(null);
  const [containerWidth, setContainerWidth] = useState<number>(640);

  const previewPages = useMemo(
    () =>
      PREVIEW_PAGES.map((p) =>
        p.path === '/interviews/joe-emery'
          ? { ...p, path: `/interviews/${sampleArticleSlug}` }
          : p
      ),
    [sampleArticleSlug]
  );

  // Hydrate latest design config from localStorage & /__cms-sync
  useEffect(() => {
    try {
      const raw = localStorage.getItem(SITE_CONTENT_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed?.design) {
          setDesign(normalizeDesignConfig(parsed.design));
        }
      }
    } catch {
      // ignore
    }

    fetch('/__cms-sync', { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : null))
      .then((cloud) => {
        if (cloud?.ok && cloud.siteContent?.design) {
          setDesign(normalizeDesignConfig(cloud.siteContent.design));
        }
      })
      .catch(() => {});
  }, []);

  // Measure preview container width so 780px/1280px iframes scale cleanly to fit
  useEffect(() => {
    const el = previewContainerRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver((entries) => {
      const rect = entries[0]?.contentRect;
      if (rect && rect.width > 0) {
        setContainerWidth(rect.width);
      }
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Stream live design changes into the preview iframe in real time
  const postDesignToIframe = (nextDesign: DesignConfig) => {
    try {
      iframeRef.current?.contentWindow?.postMessage(
        { type: 'rtt-preview-design', design: nextDesign },
        window.location.origin
      );
    } catch {
      // ignore cross-origin or unmounted errors
    }
  };

  useEffect(() => {
    postDesignToIframe(design);
  }, [design]);

  const handleSelectEditMode = (mode: EditMode) => {
    setEditMode(mode);
    if (mode !== 'all') {
      setPreviewDevice(mode);
    }
  };

  const updateTokenValue = (
    kind: 'typography' | 'padding',
    key: string,
    bp: BreakpointKey,
    val: number
  ) => {
    setSaveStatus('');
    setDesign((prev) => ({
      ...prev,
      [kind]: {
        ...prev[kind],
        [key]: {
          ...prev[kind][key],
          [bp]: val,
        },
      },
    }));
  };

  const resetSingleToken = (
    kind: 'typography' | 'padding',
    def: TokenDefinition
  ) => {
    setSaveStatus('');
    setDesign((prev) => ({
      ...prev,
      [kind]: {
        ...prev[kind],
        [def.key]: { ...def.defaults },
      },
    }));
  };

  const handleResetAll = () => {
    if (
      !window.confirm(
        'Reset all text sizes and padding across Mobile, Tablet, and Desktop back to defaults?'
      )
    ) {
      return;
    }
    const fresh = getDefaultDesignConfig();
    setDesign(fresh);
    setSaveStatus('Reset to defaults (click Save & Publish Design to persist).');
  };

  const handleSaveDesign = async () => {
    setIsSaving(true);
    setSaveStatus('Saving design tokens...');
    try {
      let mergedSiteContent: any = structuredClone(initialSiteContent || {});
      try {
        const localRaw = localStorage.getItem(SITE_CONTENT_KEY);
        if (localRaw) {
          mergedSiteContent = {
            ...mergedSiteContent,
            ...JSON.parse(localRaw),
          };
        }
      } catch {
        // ignore
      }

      mergedSiteContent.design = design;
      localStorage.setItem(SITE_CONTENT_KEY, JSON.stringify(mergedSiteContent));

      await fetch('/__cms-sync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'sync-site-content',
          content: mergedSiteContent,
        }),
      });

      setSaveStatus('Saved & published live across the entire site!');
      const globalToast = document.getElementById('global-studio-toast');
      if (globalToast) {
        globalToast.textContent =
          'Saved & published responsive text sizes and padding!';
      }
    } catch {
      setSaveStatus(
        'Saved in browser cache (could not reach server sync).'
      );
    } finally {
      setIsSaving(false);
    }
  };

  const matchesPageFilter = (def: TokenDefinition) => {
    if (!filterByPage) return true;
    if (def.group === 'Header & Navigation' || def.group === 'Global Layout & Header') {
      return true;
    }
    if (previewPath === '/') {
      return def.pageHint === '/';
    }
    if (previewPath === '/interviews') {
      return def.pageHint === '/interviews';
    }
    if (previewPath === '/about') {
      return def.pageHint === '/about' || def.key === 'pageH1' || def.key === 'pageSubheading' || def.key === 'pageY';
    }
    if (previewPath.startsWith('/interviews/')) {
      return def.pageHint === '/interviews/joe-emery';
    }
    return true;
  };

  const visibleTypography = useMemo(
    () =>
      category === 'padding'
        ? []
        : TYPOGRAPHY_TOKENS.filter(matchesPageFilter),
    [category, filterByPage, previewPath]
  );

  const visiblePadding = useMemo(
    () =>
      category === 'typography'
        ? []
        : PADDING_TOKENS.filter(matchesPageFilter),
    [category, filterByPage, previewPath]
  );

  const groupTokens = (list: TokenDefinition[]) => {
    const map = new Map<string, TokenDefinition[]>();
    for (const item of list) {
      const arr = map.get(item.group) || [];
      arr.push(item);
      map.set(item.group, arr);
    }
    return Array.from(map.entries());
  };

  const viewportWidth = VIEWPORT_WIDTHS[previewDevice];
  const scale = Math.min(1, Math.max(0.25, (containerWidth - 16) / viewportWidth));
  const rawIframeHeight = previewDevice === 'mobile' ? 760 : 900;
  const scaledContainerHeight = Math.round(rawIframeHeight * scale);

  const renderControlRow = (
    kind: 'typography' | 'padding',
    def: TokenDefinition
  ) => {
    const valObj = design[kind][def.key] || def.defaults;
    const isModified =
      valObj.mobile !== def.defaults.mobile ||
      valObj.tablet !== def.defaults.tablet ||
      valObj.desktop !== def.defaults.desktop;

    if (editMode === 'all') {
      const bps: { key: BreakpointKey; short: string }[] = [
        { key: 'mobile', short: 'Mobile' },
        { key: 'tablet', short: 'Tablet' },
        { key: 'desktop', short: 'Desktop' },
      ];
      return (
        <div
          key={`${kind}-${def.key}`}
          className="p-3.5 bg-white border border-gray-300 space-y-2.5"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-black uppercase tracking-wider text-charcoal">
              {def.label}
            </span>
            {isModified && (
              <button
                type="button"
                onClick={() => resetSingleToken(kind, def)}
                className="text-[11px] font-bold text-gray-500 hover:text-tiger-600 underline cursor-pointer"
                title="Reset to default"
              >
                ↺ Reset
              </button>
            )}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            {bps.map((bp) => (
              <div
                key={bp.key}
                className={`p-2 border ${
                  previewDevice === bp.key
                    ? 'border-tiger-500 bg-orange-50/40'
                    : 'border-gray-200 bg-gray-50'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <button
                    type="button"
                    onClick={() => setPreviewDevice(bp.key)}
                    className="text-[10px] font-black uppercase tracking-wider text-gray-600 hover:text-charcoal cursor-pointer"
                  >
                    {bp.short}
                  </button>
                  <div className="flex items-center gap-0.5">
                    <input
                      type="number"
                      min={def.min}
                      max={def.max}
                      step={def.step}
                      value={valObj[bp.key]}
                      onChange={(e) =>
                        updateTokenValue(
                          kind,
                          def.key,
                          bp.key,
                          Math.max(
                            def.min,
                            Math.min(def.max, Number(e.target.value) || def.defaults[bp.key])
                          )
                        )
                      }
                      className="w-14 px-1.5 py-0.5 border border-gray-400 bg-white text-xs font-black text-center text-charcoal"
                    />
                    <span className="text-[10px] font-bold text-gray-500">px</span>
                  </div>
                </div>
                <input
                  type="range"
                  min={def.min}
                  max={def.max}
                  step={def.step}
                  value={valObj[bp.key]}
                  onChange={(e) =>
                    updateTokenValue(kind, def.key, bp.key, Number(e.target.value))
                  }
                  className="w-full accent-[var(--color-tiger-500)] cursor-pointer"
                />
              </div>
            ))}
          </div>
        </div>
      );
    }

    const activeBp: BreakpointKey = editMode;
    const currentVal = valObj[activeBp];

    return (
      <div
        key={`${kind}-${def.key}`}
        className="p-3.5 bg-white border border-gray-300 space-y-2"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="text-xs font-black uppercase tracking-wider text-charcoal block">
              {def.label}
            </span>
            <span className="text-[10px] font-mono text-gray-500">
              Mobile {valObj.mobile}px &middot; Tablet {valObj.tablet}px &middot; Desktop{' '}
              {valObj.desktop}px
            </span>
          </div>
          <div className="flex items-center gap-2">
            {isModified && (
              <button
                type="button"
                onClick={() => resetSingleToken(kind, def)}
                className="text-[11px] font-bold text-gray-500 hover:text-tiger-600 underline cursor-pointer"
                title="Reset to default"
              >
                ↺
              </button>
            )}
            <div className="flex items-center gap-1">
              <input
                type="number"
                min={def.min}
                max={def.max}
                step={def.step}
                value={currentVal}
                aria-label={`${def.label} (${activeBp} px)`}
                onChange={(e) =>
                  updateTokenValue(
                    kind,
                    def.key,
                    activeBp,
                    Math.max(
                      def.min,
                      Math.min(def.max, Number(e.target.value) || def.defaults[activeBp])
                    )
                  )
                }
                className="w-16 px-2 py-1 border-2 border-charcoal bg-white text-charcoal font-black text-xs text-center"
              />
              <span className="text-xs font-bold text-charcoal">px</span>
            </div>
          </div>
        </div>
        <input
          type="range"
          min={def.min}
          max={def.max}
          step={def.step}
          value={currentVal}
          aria-label={`Slide ${def.label} for ${activeBp}`}
          onChange={(e) =>
            updateTokenValue(kind, def.key, activeBp, Number(e.target.value))
          }
          className="w-full accent-[var(--color-tiger-500)] cursor-pointer"
        />
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Top Studio Control Bar */}
      <div className="bg-white border-2 border-charcoal p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-gray-200 pb-4">
          <div>
            <h2 className="text-2xl font-black uppercase tracking-tight text-charcoal m-0">
              Responsive Text Sizes &amp; Padding Studio
            </h2>
            <p className="text-xs text-gray-600 m-0 mt-1">
              Drag any slider to preview changes live at <strong>Mobile</strong>,{' '}
              <strong>Tablet</strong>, or <strong>Desktop</strong> width. Click{' '}
              <strong>Save &amp; Publish Design</strong> when you&apos;re happy.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleResetAll}
              className="px-4 py-2.5 border border-gray-400 bg-white hover:bg-gray-100 text-charcoal text-xs font-bold uppercase tracking-wider cursor-pointer"
            >
              Reset Defaults
            </button>
            <button
              type="button"
              onClick={handleSaveDesign}
              disabled={isSaving}
              className="px-6 py-2.5 bg-tiger-500 hover:bg-tiger-600 text-charcoal text-xs font-black uppercase tracking-wider cursor-pointer shadow-md disabled:opacity-60"
            >
              {isSaving ? 'Saving...' : 'Save & Publish Design →'}
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* Breakpoint Switcher */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-black uppercase tracking-wider text-gray-500 mr-1">
              Screen Size:
            </span>
            {(
              [
                { id: 'mobile', label: 'Mobile (<768px)' },
                { id: 'tablet', label: 'Tablet (768px+)' },
                { id: 'desktop', label: 'Desktop (1024px+)' },
                { id: 'all', label: 'All 3 Side-by-Side' },
              ] as { id: EditMode; label: string }[]
            ).map((btn) => (
              <button
                key={btn.id}
                type="button"
                onClick={() => handleSelectEditMode(btn.id)}
                className={`px-3 py-1.5 text-xs font-bold uppercase tracking-wider border cursor-pointer transition-colors ${
                  editMode === btn.id
                    ? 'bg-charcoal text-tiger-500 border-charcoal'
                    : 'bg-white text-charcoal border-gray-300 hover:border-charcoal'
                }`}
              >
                {btn.label}
              </button>
            ))}
          </div>

          {/* Category Switcher */}
          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                { id: 'all', label: 'All' },
                { id: 'typography', label: 'Logos & Text Sizes' },
                { id: 'padding', label: 'Padding & Spacing' },
              ] as { id: CategoryFilter; label: string }[]
            ).map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setCategory(cat.id)}
                className={`px-3 py-1.5 text-xs font-bold uppercase tracking-wider border cursor-pointer transition-colors ${
                  category === cat.id
                    ? 'bg-tiger-500 text-charcoal border-charcoal'
                    : 'bg-gray-50 text-charcoal border-gray-300 hover:border-charcoal'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>

        {saveStatus && (
          <p className="text-xs font-bold text-tiger-600 m-0 pt-1" aria-live="polite">
            {saveStatus}
          </p>
        )}
      </div>

      {/* Main Two-Column Studio: Controls (Left) + Live Responsive Preview (Right) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* LEFT: Sliders & Inputs */}
        <div className="xl:col-span-5 space-y-5 max-h-[82vh] overflow-y-auto pr-1">
          <div className="flex items-center justify-between bg-gray-100 border border-gray-300 px-3.5 py-2">
            <label className="inline-flex items-center gap-2 text-xs font-bold text-charcoal cursor-pointer">
              <input
                type="checkbox"
                checked={filterByPage}
                onChange={(e) => setFilterByPage(e.target.checked)}
                className="accent-[var(--color-tiger-500)] w-4 h-4"
              />
              <span>Only show controls for the previewed page</span>
            </label>
            <span className="text-[11px] font-mono text-gray-500">
              {visibleTypography.length + visiblePadding.length} controls
            </span>
          </div>

          {visibleTypography.length > 0 && (
            <div className="space-y-4">
              <div className="bg-charcoal text-tiger-500 px-4 py-2 text-xs font-black uppercase tracking-widest">
                Logo Scale &amp; Text Sizes (px)
              </div>
              {groupTokens(visibleTypography).map(([groupName, defs]) => (
                <div key={groupName} className="space-y-2">
                  <h3 className="text-xs font-black uppercase tracking-widest text-gray-600 m-0 pl-1">
                    {groupName}
                  </h3>
                  <div className="space-y-2">
                    {defs.map((def) => renderControlRow('typography', def))}
                  </div>
                </div>
              ))}
            </div>
          )}

          {visiblePadding.length > 0 && (
            <div className="space-y-4">
              <div className="bg-charcoal text-tiger-500 px-4 py-2 text-xs font-black uppercase tracking-widest">
                Padding &amp; Spacing (px)
              </div>
              {groupTokens(visiblePadding).map(([groupName, defs]) => (
                <div key={groupName} className="space-y-2">
                  <h3 className="text-xs font-black uppercase tracking-widest text-gray-600 m-0 pl-1">
                    {groupName}
                  </h3>
                  <div className="space-y-2">
                    {defs.map((def) => renderControlRow('padding', def))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* RIGHT: Live Responsive Site Preview */}
        <div className="xl:col-span-7 xl:sticky xl:top-24 bg-white border-2 border-charcoal p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gray-200 pb-3">
            <div className="flex flex-wrap items-center gap-1.5">
              {previewPages.map((pg) => (
                <button
                  key={pg.path}
                  type="button"
                  onClick={() => setPreviewPath(pg.path)}
                  className={`px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider border cursor-pointer ${
                    previewPath === pg.path
                      ? 'bg-charcoal text-tiger-500 border-charcoal'
                      : 'bg-gray-50 text-charcoal border-gray-300 hover:border-charcoal'
                  }`}
                >
                  {pg.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1.5">
              {(
                [
                  { id: 'mobile', label: '390px' },
                  { id: 'tablet', label: '780px' },
                  { id: 'desktop', label: '1280px' },
                ] as { id: BreakpointKey; label: string }[]
              ).map((vp) => (
                <button
                  key={vp.id}
                  type="button"
                  onClick={() => {
                    setPreviewDevice(vp.id);
                    if (editMode !== 'all') setEditMode(vp.id);
                  }}
                  className={`px-2 py-1 text-[11px] font-mono font-bold border cursor-pointer ${
                    previewDevice === vp.id
                      ? 'bg-tiger-500 text-charcoal border-charcoal'
                      : 'bg-white text-gray-600 border-gray-300'
                  }`}
                >
                  {vp.label}
                </button>
              ))}
            </div>
          </div>

          <div
            ref={previewContainerRef}
            className="w-full bg-gray-200 border border-gray-300 p-2 overflow-hidden flex justify-center"
          >
            <div
              style={{
                width: `${Math.round(viewportWidth * scale)}px`,
                height: `${scaledContainerHeight}px`,
                overflow: 'hidden',
                position: 'relative',
              }}
              className="bg-white shadow-lg border border-gray-400"
            >
              <iframe
                ref={iframeRef}
                key={previewPath}
                src={previewPath}
                title="Live responsive design preview"
                onLoad={() => postDesignToIframe(design)}
                style={{
                  width: `${viewportWidth}px`,
                  height: `${rawIframeHeight}px`,
                  transform: `scale(${scale})`,
                  transformOrigin: 'top left',
                  border: 0,
                }}
              />
            </div>
          </div>

          <p className="text-[11px] text-gray-500 m-0 flex items-center justify-between">
            <span>
              Live previewing <strong>{previewPath}</strong> at{' '}
              <strong>
                {previewDevice.toUpperCase()} ({viewportWidth}px)
              </strong>
              {scale < 1 ? ` · scaled ${Math.round(scale * 100)}% to fit` : ''}
            </span>
            <a
              href={previewPath}
              target="_blank"
              className="font-bold text-tiger-600 underline"
            >
              Open Full Page ↗
            </a>
          </p>
        </div>
      </div>
    </div>
  );
}
