export type ResponsiveValue = {
  mobile: number;
  tablet: number;
  desktop: number;
};

export type DesignConfig = {
  typography: Record<string, ResponsiveValue>;
  padding: Record<string, ResponsiveValue>;
};

export type TokenDefinition = {
  key: string;
  label: string;
  group: string;
  pageHint: "/" | "/interviews" | "/interviews/joe-emery" | "/about";
  min: number;
  max: number;
  step: number;
  defaults: ResponsiveValue;
};

export const TYPOGRAPHY_TOKENS: TokenDefinition[] = [
  // Header & Nav
  {
    key: "headerLogoHeight",
    label: "Header Wide Logo Height / Scale",
    group: "Header & Navigation",
    pageHint: "/",
    min: 18,
    max: 110,
    step: 2,
    defaults: { mobile: 30, tablet: 38, desktop: 44 },
  },
  {
    key: "navLinks",
    label: "Navbar Menu Links",
    group: "Header & Navigation",
    pageHint: "/",
    min: 10,
    max: 24,
    step: 1,
    defaults: { mobile: 13, tablet: 14, desktop: 14 },
  },
  // Home Page
  {
    key: "homeBadge",
    label: "Home Top Badge",
    group: "Home Hero",
    pageHint: "/",
    min: 9,
    max: 22,
    step: 1,
    defaults: { mobile: 11, tablet: 12, desktop: 12 },
  },
  {
    key: "homeHeroH1",
    label: "Home Hero Headline (H1)",
    group: "Home Hero",
    pageHint: "/",
    min: 28,
    max: 128,
    step: 2,
    defaults: { mobile: 48, tablet: 72, desktop: 96 },
  },
  {
    key: "homeHeroSub",
    label: "Home Hero Intro Paragraph",
    group: "Home Hero",
    pageHint: "/",
    min: 14,
    max: 36,
    step: 1,
    defaults: { mobile: 18, tablet: 22, desktop: 24 },
  },
  {
    key: "carouselHeading",
    label: "Carousel Section Heading",
    group: "Home Carousel",
    pageHint: "/",
    min: 18,
    max: 56,
    step: 1,
    defaults: { mobile: 24, tablet: 30, desktop: 32 },
  },
  {
    key: "carouselSlideName",
    label: "Carousel Interviewee Name",
    group: "Home Carousel",
    pageHint: "/",
    min: 18,
    max: 64,
    step: 1,
    defaults: { mobile: 26, tablet: 34, desktop: 40 },
  },
  {
    key: "carouselSlideTitle",
    label: "Carousel Article Headline",
    group: "Home Carousel",
    pageHint: "/",
    min: 14,
    max: 44,
    step: 1,
    defaults: { mobile: 18, tablet: 22, desktop: 24 },
  },
  {
    key: "homeThemesHeading",
    label: "Four Questions Section Heading",
    group: "Home Four Questions",
    pageHint: "/",
    min: 22,
    max: 64,
    step: 1,
    defaults: { mobile: 30, tablet: 36, desktop: 40 },
  },
  {
    key: "homeThemeCardTitle",
    label: "Theme Card Heading",
    group: "Home Four Questions",
    pageHint: "/",
    min: 16,
    max: 38,
    step: 1,
    defaults: { mobile: 20, tablet: 22, desktop: 24 },
  },
  {
    key: "homeThemeCardBody",
    label: "Theme Card Description",
    group: "Home Four Questions",
    pageHint: "/",
    min: 13,
    max: 26,
    step: 1,
    defaults: { mobile: 16, tablet: 17, desktop: 18 },
  },
  // Interviews & Page Headers
  {
    key: "pageH1",
    label: "Page Heading (Interviews / About H1)",
    group: "Interviews & About Pages",
    pageHint: "/interviews",
    min: 28,
    max: 84,
    step: 1,
    defaults: { mobile: 36, tablet: 44, desktop: 48 },
  },
  {
    key: "pageSubheading",
    label: "Page Italic Subheading",
    group: "Interviews & About Pages",
    pageHint: "/interviews",
    min: 15,
    max: 36,
    step: 1,
    defaults: { mobile: 18, tablet: 22, desktop: 24 },
  },
  {
    key: "cardTitle",
    label: "Interview Card Title",
    group: "Interviews & About Pages",
    pageHint: "/interviews",
    min: 16,
    max: 36,
    step: 1,
    defaults: { mobile: 20, tablet: 22, desktop: 24 },
  },
  {
    key: "cardExcerpt",
    label: "Interview Card Excerpt",
    group: "Interviews & About Pages",
    pageHint: "/interviews",
    min: 13,
    max: 24,
    step: 1,
    defaults: { mobile: 15, tablet: 16, desktop: 16 },
  },
  // Article Page
  {
    key: "articleTitle",
    label: "Article Headline (H1)",
    group: "Interview Article Page",
    pageHint: "/interviews/joe-emery",
    min: 28,
    max: 96,
    step: 2,
    defaults: { mobile: 40, tablet: 56, desktop: 72 },
  },
  {
    key: "articleQuote",
    label: "Article Pull Quote",
    group: "Interview Article Page",
    pageHint: "/interviews/joe-emery",
    min: 16,
    max: 48,
    step: 1,
    defaults: { mobile: 22, tablet: 30, desktop: 36 },
  },
  {
    key: "articleSubheading",
    label: "Article Body Subheadings (H2/H3)",
    group: "Interview Article Page",
    pageHint: "/interviews/joe-emery",
    min: 18,
    max: 48,
    step: 1,
    defaults: { mobile: 24, tablet: 28, desktop: 30 },
  },
  {
    key: "articleBody",
    label: "Article Body Paragraphs",
    group: "Interview Article Page",
    pageHint: "/interviews/joe-emery",
    min: 14,
    max: 28,
    step: 1,
    defaults: { mobile: 16, tablet: 18, desktop: 18 },
  },
  // About & Footer
  {
    key: "aboutHeading",
    label: "About Section Headings (H2)",
    group: "About & Footer",
    pageHint: "/about",
    min: 20,
    max: 48,
    step: 1,
    defaults: { mobile: 24, tablet: 28, desktop: 30 },
  },
  {
    key: "aboutBody",
    label: "About Body Copy",
    group: "About & Footer",
    pageHint: "/about",
    min: 14,
    max: 26,
    step: 1,
    defaults: { mobile: 16, tablet: 18, desktop: 18 },
  },
  {
    key: "footerHeading",
    label: "Footer Newsletter Heading",
    group: "About & Footer",
    pageHint: "/",
    min: 20,
    max: 48,
    step: 1,
    defaults: { mobile: 24, tablet: 28, desktop: 30 },
  },
  {
    key: "footerBody",
    label: "Footer Newsletter Copy",
    group: "About & Footer",
    pageHint: "/",
    min: 13,
    max: 24,
    step: 1,
    defaults: { mobile: 15, tablet: 16, desktop: 16 },
  },
  {
    key: "brandLogoHeight",
    label: "Footer Stacked Logo Size",
    group: "About & Footer",
    pageHint: "/",
    min: 44,
    max: 180,
    step: 4,
    defaults: { mobile: 72, tablet: 88, desktop: 104 },
  },
  {
    key: "aboutLogoHeight",
    label: "About Page Center Logo Size",
    group: "About & Footer",
    pageHint: "/about",
    min: 80,
    max: 360,
    step: 8,
    defaults: { mobile: 152, tablet: 208, desktop: 248 },
  },
];

export const PADDING_TOKENS: TokenDefinition[] = [
  {
    key: "containerX",
    label: "Page Left & Right Gutter Padding",
    group: "Global Layout & Header",
    pageHint: "/",
    min: 8,
    max: 80,
    step: 2,
    defaults: { mobile: 20, tablet: 24, desktop: 24 },
  },
  {
    key: "headerY",
    label: "Top Navbar Top & Bottom Padding",
    group: "Global Layout & Header",
    pageHint: "/",
    min: 8,
    max: 48,
    step: 2,
    defaults: { mobile: 18, tablet: 24, desktop: 24 },
  },
  {
    key: "homeHeroTop",
    label: "Home Hero Top Padding",
    group: "Home Sections",
    pageHint: "/",
    min: 16,
    max: 220,
    step: 4,
    defaults: { mobile: 56, tablet: 80, desktop: 128 },
  },
  {
    key: "homeHeroBottom",
    label: "Home Hero Bottom Padding",
    group: "Home Sections",
    pageHint: "/",
    min: 16,
    max: 220,
    step: 4,
    defaults: { mobile: 56, tablet: 80, desktop: 128 },
  },
  {
    key: "carouselY",
    label: "Carousel Banner Top & Bottom Padding",
    group: "Home Sections",
    pageHint: "/",
    min: 16,
    max: 160,
    step: 4,
    defaults: { mobile: 44, tablet: 56, desktop: 64 },
  },
  {
    key: "homeThemesY",
    label: "Four Questions Section Vertical Padding",
    group: "Home Sections",
    pageHint: "/",
    min: 24,
    max: 220,
    step: 4,
    defaults: { mobile: 64, tablet: 96, desktop: 128 },
  },
  {
    key: "homeThemeCardPad",
    label: "Theme Card Inner Padding",
    group: "Home Sections",
    pageHint: "/",
    min: 12,
    max: 72,
    step: 2,
    defaults: { mobile: 24, tablet: 32, desktop: 40 },
  },
  {
    key: "pageY",
    label: "Interviews & About Vertical Padding",
    group: "Inner Pages & Articles",
    pageHint: "/interviews",
    min: 20,
    max: 160,
    step: 4,
    defaults: { mobile: 48, tablet: 64, desktop: 80 },
  },
  {
    key: "articleHeaderTop",
    label: "Article Header Top Padding",
    group: "Inner Pages & Articles",
    pageHint: "/interviews/joe-emery",
    min: 20,
    max: 200,
    step: 4,
    defaults: { mobile: 48, tablet: 80, desktop: 128 },
  },
  {
    key: "articleHeaderBottom",
    label: "Article Header Bottom Padding",
    group: "Inner Pages & Articles",
    pageHint: "/interviews/joe-emery",
    min: 20,
    max: 200,
    step: 4,
    defaults: { mobile: 48, tablet: 80, desktop: 128 },
  },
  {
    key: "articleBodyY",
    label: "Article Body Vertical Padding",
    group: "Inner Pages & Articles",
    pageHint: "/interviews/joe-emery",
    min: 20,
    max: 160,
    step: 4,
    defaults: { mobile: 48, tablet: 64, desktop: 80 },
  },
  {
    key: "footerY",
    label: "Footer Top & Bottom Padding",
    group: "Global Layout & Header",
    pageHint: "/",
    min: 20,
    max: 140,
    step: 4,
    defaults: { mobile: 48, tablet: 56, desktop: 64 },
  },
];

export function getDefaultDesignConfig(): DesignConfig {
  const typography: Record<string, ResponsiveValue> = {};
  for (const t of TYPOGRAPHY_TOKENS) {
    typography[t.key] = { ...t.defaults };
  }
  const padding: Record<string, ResponsiveValue> = {};
  for (const p of PADDING_TOKENS) {
    padding[p.key] = { ...p.defaults };
  }
  return { typography, padding };
}

export function normalizeDesignConfig(raw?: Partial<DesignConfig> | null): DesignConfig {
  const defaults = getDefaultDesignConfig();
  const out: DesignConfig = {
    typography: { ...defaults.typography },
    padding: { ...defaults.padding },
  };

  if (raw?.typography && typeof raw.typography === "object") {
    for (const def of TYPOGRAPHY_TOKENS) {
      const incoming = raw.typography[def.key];
      if (incoming && typeof incoming === "object") {
        out.typography[def.key] = {
          mobile: clampNum(incoming.mobile, def.min, def.max, def.defaults.mobile),
          tablet: clampNum(incoming.tablet, def.min, def.max, def.defaults.tablet),
          desktop: clampNum(incoming.desktop, def.min, def.max, def.defaults.desktop),
        };
      }
    }
  }

  if (raw?.padding && typeof raw.padding === "object") {
    for (const def of PADDING_TOKENS) {
      const incoming = raw.padding[def.key];
      if (incoming && typeof incoming === "object") {
        out.padding[def.key] = {
          mobile: clampNum(incoming.mobile, def.min, def.max, def.defaults.mobile),
          tablet: clampNum(incoming.tablet, def.min, def.max, def.defaults.tablet),
          desktop: clampNum(incoming.desktop, def.min, def.max, def.defaults.desktop),
        };
      }
    }
  }

  return out;
}

function clampNum(val: unknown, min: number, max: number, fallback: number): number {
  const n = Number(val);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(min, Math.min(max, Math.round(n)));
}

/**
 * Generates responsive CSS rules for Mobile (<768px), Tablet (768px-1023px), and Desktop (>=1024px)
 * scoped to `body:not(.rtt-admin-page)` so `/admin` itself is never distorted.
 */
export function buildDesignCss(raw?: Partial<DesignConfig> | null): string {
  const cfg = normalizeDesignConfig(raw);
  const t = cfg.typography;
  const p = cfg.padding;

  const makeVars = (bp: "mobile" | "tablet" | "desktop") => {
    const lines: string[] = [];
    for (const def of TYPOGRAPHY_TOKENS) {
      lines.push(`--rtt-fs-${def.key}: ${t[def.key][bp]}px;`);
    }
    for (const def of PADDING_TOKENS) {
      lines.push(`--rtt-pad-${def.key}: ${p[def.key][bp]}px;`);
    }
    return lines.join(" ");
  };

  return `
body:not(.rtt-admin-page) {
  ${makeVars("mobile")}
}
@media (min-width: 768px) {
  body:not(.rtt-admin-page) {
    ${makeVars("tablet")}
  }
}
@media (min-width: 1024px) {
  body:not(.rtt-admin-page) {
    ${makeVars("desktop")}
  }
}

/* Logo scale & Typography element bindings */
body:not(.rtt-admin-page) [data-rtt-logo="header"] { height: var(--rtt-fs-headerLogoHeight) !important; width: auto !important; }
body:not(.rtt-admin-page) [data-rtt-logo="stacked"] { height: var(--rtt-fs-brandLogoHeight) !important; width: auto !important; }
body:not(.rtt-admin-page) [data-rtt-logo="aboutHero"] { height: var(--rtt-fs-aboutLogoHeight) !important; width: auto !important; }
body:not(.rtt-admin-page) [data-rtt-text="navLinks"] { font-size: var(--rtt-fs-navLinks) !important; }
body:not(.rtt-admin-page) [data-rtt-text="homeBadge"] { font-size: var(--rtt-fs-homeBadge) !important; }
body:not(.rtt-admin-page) [data-rtt-text="homeHeroH1"] { font-size: var(--rtt-fs-homeHeroH1) !important; }
body:not(.rtt-admin-page) [data-rtt-text="homeHeroSub"] { font-size: var(--rtt-fs-homeHeroSub) !important; }
body:not(.rtt-admin-page) [data-rtt-text="carouselHeading"] { font-size: var(--rtt-fs-carouselHeading) !important; }
body:not(.rtt-admin-page) [data-rtt-text="carouselSlideName"] { font-size: var(--rtt-fs-carouselSlideName) !important; }
body:not(.rtt-admin-page) [data-rtt-text="carouselSlideTitle"] { font-size: var(--rtt-fs-carouselSlideTitle) !important; }
body:not(.rtt-admin-page) [data-rtt-text="homeThemesHeading"] { font-size: var(--rtt-fs-homeThemesHeading) !important; }
body:not(.rtt-admin-page) [data-rtt-text="homeThemeCardTitle"] { font-size: var(--rtt-fs-homeThemeCardTitle) !important; }
body:not(.rtt-admin-page) [data-rtt-text="homeThemeCardBody"] { font-size: var(--rtt-fs-homeThemeCardBody) !important; }
body:not(.rtt-admin-page) [data-rtt-text="pageH1"] { font-size: var(--rtt-fs-pageH1) !important; }
body:not(.rtt-admin-page) [data-rtt-text="pageSubheading"] { font-size: var(--rtt-fs-pageSubheading) !important; }
body:not(.rtt-admin-page) [data-rtt-text="cardTitle"] { font-size: var(--rtt-fs-cardTitle) !important; }
body:not(.rtt-admin-page) [data-rtt-text="cardExcerpt"] { font-size: var(--rtt-fs-cardExcerpt) !important; }
body:not(.rtt-admin-page) [data-rtt-text="articleTitle"] { font-size: var(--rtt-fs-articleTitle) !important; }
body:not(.rtt-admin-page) [data-rtt-text="articleQuote"] { font-size: var(--rtt-fs-articleQuote) !important; }
body:not(.rtt-admin-page) [data-rtt-prose="article"] h2,
body:not(.rtt-admin-page) [data-rtt-prose="article"] h3 { font-size: var(--rtt-fs-articleSubheading) !important; }
body:not(.rtt-admin-page) [data-rtt-prose="article"] p,
body:not(.rtt-admin-page) [data-rtt-prose="article"] li { font-size: var(--rtt-fs-articleBody) !important; }
body:not(.rtt-admin-page) [data-rtt-text="aboutHeading"] { font-size: var(--rtt-fs-aboutHeading) !important; }
body:not(.rtt-admin-page) [data-rtt-prose="about"] p,
body:not(.rtt-admin-page) [data-rtt-prose="about"] li { font-size: var(--rtt-fs-aboutBody) !important; }
body:not(.rtt-admin-page) [data-rtt-text="footerHeading"] { font-size: var(--rtt-fs-footerHeading) !important; }
body:not(.rtt-admin-page) [data-rtt-text="footerBody"] { font-size: var(--rtt-fs-footerBody) !important; }

/* Padding / spacing bindings */
body:not(.rtt-admin-page) [data-rtt-pad~="containerX"] {
  padding-left: var(--rtt-pad-containerX) !important;
  padding-right: var(--rtt-pad-containerX) !important;
}
body:not(.rtt-admin-page) [data-rtt-pad~="headerY"] {
  padding-top: var(--rtt-pad-headerY) !important;
  padding-bottom: var(--rtt-pad-headerY) !important;
}
body:not(.rtt-admin-page) [data-rtt-pad~="homeHero"] {
  padding-top: var(--rtt-pad-homeHeroTop) !important;
  padding-bottom: var(--rtt-pad-homeHeroBottom) !important;
}
body:not(.rtt-admin-page) [data-rtt-pad~="carouselY"] {
  padding-top: var(--rtt-pad-carouselY) !important;
  padding-bottom: var(--rtt-pad-carouselY) !important;
}
body:not(.rtt-admin-page) [data-rtt-pad~="homeThemesY"] {
  padding-top: var(--rtt-pad-homeThemesY) !important;
  padding-bottom: var(--rtt-pad-homeThemesY) !important;
}
body:not(.rtt-admin-page) [data-rtt-pad~="homeThemeCardPad"] {
  padding: var(--rtt-pad-homeThemeCardPad) !important;
}
body:not(.rtt-admin-page) [data-rtt-pad~="pageY"] {
  padding-top: var(--rtt-pad-pageY) !important;
  padding-bottom: var(--rtt-pad-pageY) !important;
}
body:not(.rtt-admin-page) [data-rtt-pad~="articleHeader"] {
  padding-top: var(--rtt-pad-articleHeaderTop) !important;
  padding-bottom: var(--rtt-pad-articleHeaderBottom) !important;
}
body:not(.rtt-admin-page) [data-rtt-pad~="articleBodyY"] {
  padding-top: var(--rtt-pad-articleBodyY) !important;
  padding-bottom: var(--rtt-pad-articleBodyY) !important;
}
body:not(.rtt-admin-page) [data-rtt-pad~="footerY"] {
  padding-top: var(--rtt-pad-footerY) !important;
  padding-bottom: var(--rtt-pad-footerY) !important;
}
`.trim();
}
