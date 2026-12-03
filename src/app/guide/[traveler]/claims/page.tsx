import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTravelerProfile } from "@/lib/traveler-profiles";
import { travelChecklists } from "@/lib/travel-checklists";
import { INDEXABLE_ROBOTS, NOINDEX_ROBOTS, travelerAlternateLanguages } from "@/lib/seo";
import { isAdsenseReadyTravelerProfile } from "@/lib/quality";
import { TravelChecklistPage } from "@/components/guide/TravelChecklistPage";

type Props = { params: Promise<{ traveler: string }> };

/** 여행자보험 청구 서류 체크리스트 페이지 메타데이터 */
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = getTravelerProfile((await params).traveler);
  if (!p) return {};
  const c = travelChecklists[p.language];
  return {
    title: c.claimsTitle,
    description: c.claimsIntro,
    alternates: {
      canonical: `/${p.code}/claims`,
      languages: travelerAlternateLanguages(p, "/claims"),
    },
    robots: isAdsenseReadyTravelerProfile(p) ? INDEXABLE_ROBOTS : NOINDEX_ROBOTS,
  };
}

/** 여행자보험 청구 서류 체크리스트 페이지 */
export default async function ClaimsPage({ params }: Props) {
  const profile = getTravelerProfile((await params).traveler);
  if (!profile) notFound();
  return <TravelChecklistPage profile={profile} kind="claims" />;
}
