import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Script from "next/script";
import { TrackedLink } from "@/components/analytics/TrackedLink";
import { CityQualitySection } from "@/components/guide/HubQualitySections";
import { CityIntentCluster } from "@/components/guide/TrafficGrowthSections";
import { SectionHeading } from "@/components/home/HomeSections";
import {
  isAdsenseReadyCity,
  isAdsenseReadyGuide,
  isAdsenseReadyTravelerProfile,
} from "@/lib/quality";
import {
  getTravelerCityGuides,
  type TravelerGuide,
} from "@/lib/traveler-content";
import {
  getTravelerDestinations,
  getTravelerCity,
  getTravelerCountry,
  isDomesticTravelerDestination,
} from "@/lib/traveler-destinations";
import {
  buildTravelerBreadcrumbJsonLd,
  buildTravelerCityMetadata,
  buildTravelerItemListJsonLd,
} from "@/lib/seo";
import { incidentTypes } from "@/lib/site-config";
import {
  getTravelerProfile,
  travelerProfiles,
  type TravelerProfile,
} from "@/lib/traveler-profiles";
import { travelerIncident, travelerName, travelerUi } from "@/lib/traveler-ui";

interface Props {
  params: Promise<{ traveler: string; country: string; city: string }>;
}

export function generateStaticParams() {
  return travelerProfiles.flatMap((profile) =>
    getTravelerDestinations(profile).flatMap((country) =>
      country.cities.map((city) => ({
        traveler: profile.code,
        country: country.slug,
        city: city.slug,
      })),
    ),
  );
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { traveler, country, city } = await params;
  const profile = getTravelerProfile(traveler);
  if (!profile || isDomesticTravelerDestination(profile.code, country) || !getTravelerCountry(country) || !getTravelerCity(country, city)) {
    return {};
  }
  return buildTravelerCityMetadata(profile, country, city);
}

/** 도시 허브 내 개별 가이드 카드 */
function GuideCard({
  guide,
  profile,
  featured,
}: {
  guide: TravelerGuide;
  profile: TravelerProfile;
  featured?: boolean;
}) {
  return (
    <TrackedLink
      href={`/${profile.code}/${guide.country}/${guide.city}/${guide.incident}`}
      eventName="hub_guide_click"
      eventParams={{
        hub: `/${profile.code}/${guide.country}/${guide.city}`,
        incident: guide.incident,
      }}
      className="group flex flex-col rounded-2xl border border-[#173c32]/10 bg-white p-5 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-[#0f766e]/40 hover:shadow-md"
    >
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex rounded-full bg-[#dff7ef] px-2.5 py-1 text-xs font-bold text-[#0f766e]">
          {travelerIncident(profile, guide.incident)}
        </span>
        {featured && profile.language === "ko" && (
          <span className="text-[11px] font-bold text-[#0f766e]">공식 검증</span>
        )}
      </div>
      <h2 className="mt-3 font-black leading-snug text-[#10221d] group-hover:text-[#0f766e]">
        {guide.frontmatter.title}
      </h2>
      <p className="mt-2 line-clamp-3 text-sm leading-6 text-[#52645e]">
        {guide.frontmatter.summary}
      </p>
    </TrackedLink>
  );
}

export default async function TravelerCityPage({ params }: Props) {
  const { traveler, country, city } = await params;
  const profile = getTravelerProfile(traveler);
  const countryData = getTravelerCountry(country);
  const cityData = getTravelerCity(country, city);
  if (!profile || !countryData || !cityData || isDomesticTravelerDestination(profile.code, country)) notFound();

  const ui = travelerUi(profile);
  const isReadyProfile = isAdsenseReadyTravelerProfile(profile);
  const countryName = travelerName(profile, country, countryData.name.en);
  const cityName = travelerName(profile, city, cityData.name.en);
  const allGuides = getTravelerCityGuides(profile.code, country, city);

  // 색인 대상 프로필에서는 검증 완료된 핵심 가이드를 우선 정렬·노출합니다.
  const readyGuides = isReadyProfile
    ? allGuides.filter((guide) =>
        isAdsenseReadyGuide(profile.code, guide.country, guide.city, guide.incident),
      )
    : allGuides;
  const displayGuides = readyGuides.length > 0 ? readyGuides : allGuides;

  const relatedCities = countryData.cities.filter((item) => {
    if (item.slug === city) return false;
    return isReadyProfile ? isAdsenseReadyCity(profile.code, country, item.slug) : true;
  });

  const breadcrumbJsonLd = buildTravelerBreadcrumbJsonLd([
    { name: profile.nativeName, path: `/${traveler}` },
    { name: countryName, path: `/${traveler}/${country}` },
    { name: cityName, path: `/${traveler}/${country}/${city}` },
  ]);
  const itemListJsonLd = buildTravelerItemListJsonLd(
    `${cityName} ${ui.hub}`,
    displayGuides.map((guide) => ({
      name: guide.frontmatter.title,
      description: guide.frontmatter.summary,
      path: `/${traveler}/${guide.country}/${guide.city}/${guide.incident}`,
    })),
  );

  return (
    <>
      <Script
        id="traveler-city-breadcrumb-jsonld"
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <Script
        id="traveler-city-itemlist-jsonld"
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListJsonLd) }}
      />
      <main className="mx-auto max-w-6xl px-4 py-10 md:px-6 md:py-14">
        <nav className="mb-6 text-sm font-medium text-[#52645e]" aria-label="Breadcrumb">
          <Link href={`/${traveler}`} className="transition hover:text-[#0f766e]">
            {profile.flag} {profile.nativeName}
          </Link>
          <span className="mx-2 text-[#9aaba4]">/</span>
          <Link href={`/${traveler}/${country}`} className="transition hover:text-[#0f766e]">
            {countryName}
          </Link>
          <span className="mx-2 text-[#9aaba4]">/</span>
          <span className="font-bold text-[#10221d]">{cityName}</span>
        </nav>

        <header className="relative mb-10 overflow-hidden rounded-[2rem] bg-[#10221d] p-6 text-white shadow-[0_20px_50px_rgba(16,34,29,0.16)] md:p-10">
          <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-[#0f766e]/35 blur-3xl" />
          <p className="relative inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs font-bold text-[#c8f169]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#c8f169]" />
            {countryName}
          </p>
          <h1 className="relative mt-4 text-3xl font-black tracking-[-0.03em] md:text-5xl">
            {cityName}
          </h1>
          <p className="relative mt-4 max-w-3xl text-sm leading-6 text-[#c6d3ce] md:text-base">
            {ui.subtitle}
          </p>
        </header>

        <section className="mb-12">
          <SectionHeading title={ui.browseIncident} />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {displayGuides.map((guide) => (
              <GuideCard
                key={guide.incident}
                guide={guide}
                profile={profile}
                featured={isAdsenseReadyGuide(profile.code, country, city, guide.incident)}
              />
            ))}
          </div>
        </section>

        <CityIntentCluster
          profile={profile}
          country={countryData}
          city={cityData}
          incidents={incidentTypes}
        />

        <CityQualitySection
          profile={profile}
          country={countryData}
          city={cityData}
          incidents={incidentTypes}
        />

        {relatedCities.length > 0 && (
          <section>
            <SectionHeading title={ui.browseCountry} />
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {relatedCities.map((relatedCity) => (
                <TrackedLink
                  key={relatedCity.slug}
                  href={`/${traveler}/${country}/${relatedCity.slug}`}
                  eventName="related_city_click"
                  eventParams={{
                    from: `/${traveler}/${country}/${city}`,
                    to_city: relatedCity.slug,
                  }}
                  className="group flex items-center justify-between rounded-2xl border border-[#173c32]/10 bg-white p-5 font-black text-[#10221d] shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-[#0f766e]/40 hover:shadow-md"
                >
                  <span className="group-hover:text-[#0f766e]">
                    {travelerName(profile, relatedCity.slug, relatedCity.name.en)}
                  </span>
                  <span className="grid h-9 w-9 place-items-center rounded-full bg-[#f6f7f2] text-sm text-[#10221d] transition group-hover:bg-[#c8f169]">
                    →
                  </span>
                </TrackedLink>
              ))}
            </div>
          </section>
        )}
      </main>
    </>
  );
}
