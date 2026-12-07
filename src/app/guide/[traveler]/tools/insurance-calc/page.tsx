import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { InsuranceCalculator } from "@/components/tools/InsuranceCalculator";
import { getTravelerProfile } from "@/lib/traveler-profiles";
import { INDEXABLE_ROBOTS, NOINDEX_ROBOTS, travelerAlternateLanguages } from "@/lib/seo";
import { isAdsenseReadyTravelerProfile } from "@/lib/quality";

/** 여행자보험 예상 보상액 계산기 메타데이터 */
export async function generateMetadata({ params }: { params: Promise<{ traveler: string }> }): Promise<Metadata> {
  const profile = getTravelerProfile((await params).traveler);
  if (!profile) return {};
  const isKo = profile.language === "ko";
  return {
    title: isKo
      ? "여행자보험 예상 보상액 계산기 & 필수 서류 체크리스트"
      : "Travel Insurance Payout Calculator & Required Claim Documents",
    description: isKo
      ? "휴대품 도난·파손(품목당 한도·자기부담금), 해외 병원비, 항공기 지연 시 예상 보험금과 현지에서 꼭 챙겨야 할 필수 증빙 서류를 계산하세요."
      : "Estimate your travel insurance payout after item limits and deductibles for theft, overseas medical bills, or flight delays — plus a required document checklist.",
    alternates: {
      canonical: `/${profile.code}/tools/insurance-calc`,
      languages: travelerAlternateLanguages(profile, "/tools/insurance-calc"),
    },
    robots: isAdsenseReadyTravelerProfile(profile) ? INDEXABLE_ROBOTS : NOINDEX_ROBOTS,
  };
}

/** 여행자보험 예상 보상액 계산기 페이지 */
export default async function InsuranceCalcPage({ params }: { params: Promise<{ traveler: string }> }) {
  const profile = getTravelerProfile((await params).traveler);
  if (!profile) notFound();
  const isKo = profile.language === "ko";

  return (
    <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6 md:py-16">
      <nav className="mb-8 text-sm text-[#61716b]">
        <Link href={`/${profile.code}`}>AbroadWatch</Link> /{" "}
        {isKo ? "여행자보험 보상액 계산기" : "Insurance Payout Calculator"}
      </nav>
      <header>
        <h1 className="text-balance text-3xl font-black leading-tight tracking-tight md:text-5xl">
          {isKo
            ? "여행자보험 예상 보상액 계산기 & 필수 서류"
            : "Travel Insurance Payout Calculator & Claim Checklist"}
        </h1>
        <p className="mt-4 max-w-3xl leading-8 text-[#61716b]">
          {isKo
            ? "휴대품 도난·파손, 해외 의료비, 항공기 지연 시 품목당 한도와 자기부담금을 반영한 예상 보험금과 귀국 전 반드시 챙겨야 할 서류를 확인하세요."
            : "Quickly estimate your claim payout after deductibles and per-item limits, and check which official documents you must collect before flying home."}
        </p>
      </header>
      <section className="mt-10">
        <InsuranceCalculator language={profile.language} />
      </section>
      <div className="mt-8 flex flex-wrap gap-3">
        <Link
          href={`/${profile.code}/claims`}
          className="rounded-2xl bg-[#f1f5ef] px-5 py-3 text-sm font-bold text-[#0b1f1c] hover:bg-[#e2ece0]"
        >
          {isKo ? "전체 보험 청구 서류 가이드 →" : "Full Insurance Claims Guide →"}
        </Link>
        <Link
          href={`/${profile.code}/tools/emergency-card`}
          className="rounded-2xl bg-[#c8f169] px-5 py-3 text-sm font-bold text-[#0b1f1c]"
        >
          {isKo ? "잠금화면 비상 연락 카드 만들기 →" : "Create Lockscreen ICE Card →"}
        </Link>
      </div>
    </main>
  );
}
