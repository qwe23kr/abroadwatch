import type { MetadataRoute } from "next";
import { siteConfig } from "@/lib/site-config";
import { travelerAlternateLanguages, travelerPath } from "@/lib/seo";
import { getAllTravelerGuideParams, getTravelerGuide } from "@/lib/traveler-content";
import { getTravelerDestinations } from "@/lib/traveler-destinations";
import {
  isAdsenseReadyCity,
  isAdsenseReadyGuide,
  isAdsenseReadyTravelerProfile,
} from "@/lib/quality";
import { travelerProfiles, type TravelerProfile } from "@/lib/traveler-profiles";

const staticPageSlugs = ["about", "contact", "privacy", "terms", "disclaimer", "editorial"];
const qualityUpdateLastModified = new Date("2026-12-03");

function latestDate(...dates: Date[]) {
  return new Date(Math.max(...dates.map((date) => date.getTime())));
}

function buildAlternates(profile: TravelerProfile, suffix = "") {
  const languages = travelerAlternateLanguages(profile, suffix);
  return languages ? { languages } : undefined;
}

function homeEntry(profile: TravelerProfile): MetadataRoute.Sitemap[number] {
  return {
    url: `${siteConfig.url}${travelerPath(profile)}`,
    lastModified: qualityUpdateLastModified,
    changeFrequency: "weekly",
    priority: 1,
    alternates: buildAlternates(profile),
  };
}

/** 색인 허용 대상(`/kr` 및 검증된 핵심 가이드)만 사이트맵에 포함 */
export default function sitemap(): MetadataRoute.Sitemap {
  const indexableProfiles = travelerProfiles.filter(isAdsenseReadyTravelerProfile);
  const entries: MetadataRoute.Sitemap = indexableProfiles.map(homeEntry);
  const staticPageLastModified = new Date("2026-12-03");

  for (const profile of indexableProfiles) {
    for (const [suffix, priority] of [
      ["/prepare", 0.96],
      ["/tools/lost-phone", 0.92],
      ["/tools/emergency-card", 0.94],
      ["/tools/phrase-card", 0.94],
      ["/tools/insurance-calc", 0.94],
      ["/claims", 0.9],
    ] as const) {
      entries.push({
        url: `${siteConfig.url}${travelerPath(profile, suffix)}`,
        lastModified: qualityUpdateLastModified,
        changeFrequency: "monthly",
        priority,
        alternates: buildAlternates(profile, suffix),
      });
    }
  }

  for (const profile of indexableProfiles) {
    for (const slug of staticPageSlugs) {
      const suffix = `/${slug}`;
      entries.push({
        url: `${siteConfig.url}${travelerPath(profile, suffix)}`,
        lastModified: staticPageLastModified,
        changeFrequency: "yearly",
        priority: 0.35,
        alternates: buildAlternates(profile, suffix),
      });
    }
  }

  for (const profile of indexableProfiles) {
    for (const country of getTravelerDestinations(profile)) {
      const countrySuffix = `/${country.slug}`;
      entries.push({
        url: `${siteConfig.url}${travelerPath(profile, countrySuffix)}`,
        lastModified: qualityUpdateLastModified,
        changeFrequency: "weekly",
        priority: 0.72,
        alternates: buildAlternates(profile, countrySuffix),
      });

      for (const city of country.cities) {
        if (!isAdsenseReadyCity(profile.code, country.slug, city.slug)) continue;
        const citySuffix = `/${country.slug}/${city.slug}`;
        entries.push({
          url: `${siteConfig.url}${travelerPath(profile, citySuffix)}`,
          lastModified: qualityUpdateLastModified,
          changeFrequency: "weekly",
          priority: 0.78,
          alternates: buildAlternates(profile, citySuffix),
        });
      }
    }
  }

  for (const params of getAllTravelerGuideParams()) {
    const profile = travelerProfiles.find((item) => item.code === params.traveler);
    if (!profile) continue;
    if (!isAdsenseReadyGuide(profile.code, params.country, params.city, params.incident)) {
      continue;
    }

    const guide = getTravelerGuide(
      params.traveler,
      params.country,
      params.city,
      params.incident,
    );
    if (!guide) continue;

    const suffix = `/${params.country}/${params.city}/${params.incident}`;
    entries.push({
      url: `${siteConfig.url}${travelerPath(profile, suffix)}`,
      lastModified: latestDate(new Date(guide.frontmatter.updatedAt), qualityUpdateLastModified),
      changeFrequency: "monthly",
      priority: 0.88,
      alternates: buildAlternates(profile, suffix),
    });
  }

  return entries;
}
