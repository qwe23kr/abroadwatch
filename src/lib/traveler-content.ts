import fs from "fs";
import path from "path";
import matter from "gray-matter";
import { incidentTypes, type IncidentType } from "./site-config";
import {
  getTravelerDestinations,
  isDomesticTravelerDestination,
} from "./traveler-destinations";
import { travelerProfiles, type TravelerCode } from "./traveler-profiles";

export interface TravelerGuide {
  traveler: TravelerCode;
  country: string;
  city: string;
  incident: IncidentType;
  frontmatter: {
    title: string;
    summary: string;
    publishedAt: string;
    updatedAt: string;
    estimatedCost?: string;
    estimatedTime?: string;
    emergencyNumber?: string;
  };
  content: string;
}

const contentDir = path.join(process.cwd(), "content");
const travelerGuideCache = new Map<string, TravelerGuide | null>();

function assertContentSegment(segment: string): string {
  if (!/^[a-z0-9-]+$/.test(segment)) {
    throw new Error(`Invalid content path segment: ${segment}`);
  }
  return segment;
}

function travelerGuideCacheKey(
  traveler: TravelerCode,
  country: string,
  city: string,
  incident: IncidentType,
): string {
  return [traveler, country, city, incident].join("/");
}

function getTravelerGuidePath(
  traveler: TravelerCode,
  country: string,
  city: string,
  incident: IncidentType,
): string {
  return path.join(
    contentDir,
    assertContentSegment(traveler),
    assertContentSegment(country),
    assertContentSegment(city),
    `${assertContentSegment(incident)}.mdx`,
  );
}

export function getTravelerGuide(
  traveler: TravelerCode,
  country: string,
  city: string,
  incident: IncidentType,
): TravelerGuide | null {
  if (isDomesticTravelerDestination(traveler, country)) return null;
  const cacheKey = travelerGuideCacheKey(traveler, country, city, incident);
  if (travelerGuideCache.has(cacheKey)) {
    return travelerGuideCache.get(cacheKey) ?? null;
  }

  const file = getTravelerGuidePath(traveler, country, city, incident);
  if (!fs.existsSync(file)) {
    travelerGuideCache.set(cacheKey, null);
    return null;
  }
  const { data, content } = matter(fs.readFileSync(file, "utf8"));
  const guide = {
    traveler,
    country,
    city,
    incident,
    frontmatter: data as TravelerGuide["frontmatter"],
    content,
  };
  travelerGuideCache.set(cacheKey, guide);
  return guide;
}

export function getAllTravelerGuideParams() {
  return travelerProfiles.flatMap((traveler) =>
    getTravelerDestinations(traveler).flatMap((country) =>
      country.cities.flatMap((city) =>
        incidentTypes.map((incident) => ({
          traveler: traveler.code,
          country: country.slug,
          city: city.slug,
          incident,
        })),
      ),
    ),
  );
}

export function getTravelerGuides(traveler: TravelerCode): TravelerGuide[] {
  const profile = travelerProfiles.find((item) => item.code === traveler);
  if (!profile) return [];

  return getTravelerDestinations(profile).flatMap((country) =>
    country.cities.flatMap((city) =>
      incidentTypes.flatMap((incident) => {
        const guide = getTravelerGuide(traveler, country.slug, city.slug, incident);
        return guide ? [guide] : [];
      }),
    ),
  );
}

export function getTravelerCountryGuides(
  traveler: TravelerCode,
  country: string,
): TravelerGuide[] {
  return getTravelerGuides(traveler).filter((guide) => guide.country === country);
}

export function getTravelerCityGuides(
  traveler: TravelerCode,
  country: string,
  city: string,
): TravelerGuide[] {
  return getTravelerCountryGuides(traveler, country).filter(
    (guide) => guide.city === city,
  );
}

const popularGuideKeys = [
  ["japan", "tokyo", "hospital"],
  ["japan", "osaka", "lost-passport"],
  ["thailand", "bangkok", "scam"],
  ["vietnam", "danang", "lost-passport"],
  ["taiwan", "taipei", "hospital"],
  ["philippines", "cebu", "hospital"],
  ["japan", "tokyo", "lost-phone"],
  ["thailand", "bangkok", "lost-phone"],
  ["vietnam", "ho-chi-minh-city", "hospital"],
  ["taiwan", "taipei", "police-report"],
  ["philippines", "manila", "lost-passport"],
  ["japan", "sapporo", "hospital"],
] as const;

export function getPopularTravelerGuides(traveler: TravelerCode, limit = 7) {
  return popularGuideKeys.slice(0, limit).flatMap(([country, city, incident]) => {
    const guide = getTravelerGuide(traveler, country, city, incident);
    return guide ? [guide] : [];
  });
}

export function getLatestTravelerGuides(traveler: TravelerCode, limit = 6) {
  return getTravelerGuides(traveler)
    .sort((a, b) => b.frontmatter.updatedAt.localeCompare(a.frontmatter.updatedAt))
    .slice(0, limit);
}

export function searchTravelerGuides(traveler: TravelerCode, query: string) {
  const needle = query.trim().toLocaleLowerCase();
  if (!needle) return [];
  return getTravelerGuides(traveler).filter((guide) =>
    [guide.frontmatter.title, guide.frontmatter.summary, guide.content, guide.country, guide.city, guide.incident]
      .join(" ")
      .toLocaleLowerCase()
      .includes(needle),
  );
}
