import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { NOINDEX_ROBOTS, travelerPath } from "@/lib/seo";
import { incidentTypes, type IncidentType } from "@/lib/site-config";
import { getTravelerGuides, searchTravelerGuides } from "@/lib/traveler-content";
import { getTravelerProfile } from "@/lib/traveler-profiles";
import { travelerIncident, travelerName, travelerUi } from "@/lib/traveler-ui";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ traveler: string }>;
}): Promise<Metadata> {
  const { traveler } = await params;
  const profile = getTravelerProfile(traveler);
  if (!profile) return {};
  const ui = travelerUi(profile);

  return {
    title: ui.searchButton,
    description: ui.searchPlaceholder,
    alternates: {
      canonical: travelerPath(profile, "/search"),
    },
    robots: NOINDEX_ROBOTS,
  };
}

export default async function TravelerSearchPage({
  params,
  searchParams,
}: {
  params: Promise<{ traveler: string }>;
  searchParams: Promise<{ query?: string | string[]; incident?: string | string[] }>;
}) {
  const { traveler } = await params;
  const profile = getTravelerProfile(traveler);
  if (!profile) notFound();
  const isKo = profile.language === "ko";
  const ui = travelerUi(profile);
  const values = await searchParams;
  const query = (Array.isArray(values.query) ? values.query[0] : values.query ?? "").trim();
  const incidentValue = Array.isArray(values.incident) ? values.incident[0] : values.incident;
  const incident = incidentTypes.includes(incidentValue as IncidentType)
    ? (incidentValue as IncidentType)
    : undefined;

  const allGuides = getTravelerGuides(profile.code);
  const results = incident
    ? allGuides.filter((guide) => guide.incident === incident)
    : query
      ? searchTravelerGuides(profile.code, query)
      : allGuides;

  const heading = incident
    ? travelerIncident(profile, incident)
    : query
      ? `${ui.searchButton}: "${query}"`
      : isKo
        ? "해외 비상 가이드 찾기"
        : "Find Emergency Guides";

  return (
    <main className="mx-auto max-w-6xl px-4 py-12 md:px-6 md:py-16">
      <h1 className="text-3xl font-black text-[#10221d]">{heading}</h1>
      <p className="mt-2 text-sm font-medium text-[#61716b]">
        {isKo
          ? `총 ${results.length}개의 검증된 가이드`
          : `${results.length} verified guides found`}
      </p>

      {/* 검색창 */}
      <form
        action={`/${profile.code}/search`}
        method="get"
        className="mt-6 flex flex-col gap-2 sm:flex-row"
      >
        <input
          type="search"
          name="query"
          defaultValue={query}
          placeholder={ui.searchPlaceholder}
          className="flex-1 rounded-2xl border border-[#173c32]/15 bg-white px-4 py-3 text-sm font-medium text-[#10221d] shadow-sm focus:border-[#0f766e] focus:outline-none"
        />
        <button
          type="submit"
          className="rounded-2xl bg-[#0f766e] px-6 py-3 text-sm font-black text-white transition hover:bg-[#0d5f59]"
        >
          {ui.searchButton}
        </button>
      </form>

      {/* 사건 유형별 빠른 필터 */}
      <div className="mt-4 flex flex-wrap gap-2">
        <Link
          href={`/${profile.code}/search`}
          className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
            !incident && !query
              ? "bg-[#10221d] text-[#c8f169]"
              : "bg-[#f1f5ef] text-[#52645e] hover:bg-[#e2ece0]"
          }`}
        >
          {isKo ? "전체" : "All"}
        </Link>
        {incidentTypes.map((type) => (
          <Link
            key={type}
            href={`/${profile.code}/search?incident=${type}`}
            className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
              incident === type
                ? "bg-[#0f766e] text-white"
                : "bg-[#f1f5ef] text-[#52645e] hover:bg-[#e2ece0]"
            }`}
          >
            {travelerIncident(profile, type)}
          </Link>
        ))}
      </div>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {results.map((guide) => (
          <Link
            key={`${guide.country}-${guide.city}-${guide.incident}`}
            href={`/${profile.code}/${guide.country}/${guide.city}/${guide.incident}`}
            className="rounded-2xl border border-[#173c32]/10 bg-white p-5 shadow-sm transition hover:border-[#0f766e]/40 hover:shadow-md"
          >
            <span className="text-xs font-bold text-[#0f766e]">
              {travelerIncident(profile, guide.incident)}
            </span>
            <h2 className="mt-2 font-bold text-[#10221d]">{guide.frontmatter.title}</h2>
            <p className="mt-2 line-clamp-3 text-sm leading-6 text-[#61716b]">
              {guide.frontmatter.summary}
            </p>
            <p className="mt-4 text-xs font-semibold text-[#52645e]">
              {travelerName(profile, guide.city)}, {travelerName(profile, guide.country)}
            </p>
          </Link>
        ))}
      </div>
    </main>
  );
}
