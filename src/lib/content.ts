import siteEn from "../content/site.en.yaml";
import siteZh from "../content/site.zh.yaml";

export const locales = ["en", "zh"] as const;
export type Locale = (typeof locales)[number];

export type NavLink = {
  key: string;
  label: string;
  href: string;
};

export type TelemetryLayerIndex = {
  id: "self-loop" | "skills-system" | "argus" | "agent-dao";
  code: string;
  name: string;
  tag: string;
  role: string;
};

export type HeroTelemetry = {
  callsign: string;
  orbitLabel: string;
  stackHeading: string;
  layers: TelemetryLayerIndex[];
  founderLabel: string;
  founderName: string;
  founderHandle: string;
  founderTitle: string;
  founderPrevious: string;
  links: Array<{ label: string; href: string }>;
};

export interface CinemaChapterItem {
  id: string;
  index: string;
  title: string;
  summary: string;
  timestamp: string;
  startSeconds: number;
}

export interface CodeCinemaConfig {
  label: string;
  title: string;
  subtitle: string;
  engineBadge: string;
  videoSrc: string;
  posterSrc: string;
  durationLabel: string;
  axiomQuote: string;
  playCta: string;
  chapters: CinemaChapterItem[];
}

export type SiteContent = {
  locale: Locale;
  meta: {
    title: string;
    description: string;
  };
  navigation: NavLink[];
  hero: {
    eyebrow: string;
    title: string;
    titleAccent: string;
    subtitle: string;
    primaryCta: { label: string; href: string };
    secondaryCta: { label: string; href: string };
    stats: Array<{ value: string | number; label: string }>;
    telemetry: HeroTelemetry;
  };
  codeCinema: CodeCinemaConfig;
  aboutTeaser: {
    eyebrow: string;
    title: string;
    roleLine: string;
    previousLine: string;
    body: string;
    cta: { label: string; href: string };
    secondaryCta: { label: string; href: string };
    capabilities: string[];
  };
  blogIntro: {
    eyebrow: string;
    title: string;
  };
  projectsIntro: {
    eyebrow: string;
    title: string;
    body: string;
  };
  footer: {
    tagline: string;
    copyright: string;
    metaLine: string;
    links: Array<{ label: string; href: string }>;
  };
};

const siteContent: Record<Locale, SiteContent> = {
  en: siteEn as SiteContent,
  zh: siteZh as SiteContent,
};

export function getSiteContent(locale: Locale): SiteContent {
  return siteContent[locale];
}

export function getAlternateLocalePath(locale: Locale, pathname: string): string {
  if (locale === "en") {
    return `/zh${pathname}`;
  }

  return pathname.replace(/^\/zh/, "") || "/";
}

export function formatPostDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}
