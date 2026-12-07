import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { EmergencyCardMaker } from "@/components/tools/EmergencyCardMaker";
import { getTravelerProfile } from "@/lib/traveler-profiles";
import { INDEXABLE_ROBOTS, NOINDEX_ROBOTS, travelerAlternateLanguages } from "@/lib/seo";
import { isAdsenseReadyTravelerProfile } from "@/lib/quality";

/** 스마트폰 잠금화면 해외 비상 연락 카드 생성기 메타데이터 */
export async function generateMetadata({ params }: { params: Promise<{ traveler: string }> }): Promise<Metadata> {
  const profile = getTravelerProfile((await params).traveler);
  if (!profile) return {};
  const isKo = profile.language === "ko";
  return {
    title: isKo
      ? "해외여행 잠금화면 비상 연락 카드 생성기 (100% 로컬)"
      : "Travel Emergency Lockscreen ICE Card Maker (100% Local)",
    description: isKo
      ? "혈액형, 알레르기, 가족 연락처, 여행자보험 번호와 현지 경찰·대사관 번호가 담긴 스마트폰 잠금화면 비상 카드를 서버 전송 없이 무료로 만드세요."
      : "Create a free 1080×1920 smartphone lockscreen emergency ICE card with blood type, insurance policy, and local police/embassy numbers — 100% locally in your browser.",
    alternates: {
      canonical: `/${profile.code}/tools/emergency-card`,
      languages: travelerAlternateLanguages(profile, "/tools/emergency-card"),
    },
    robots: isAdsenseReadyTravelerProfile(profile) ? INDEXABLE_ROBOTS : NOINDEX_ROBOTS,
  };
}

/** 스마트폰 잠금화면 해외 비상 연락 카드 생성기 페이지 */
export default async function EmergencyCardPage({ params }: { params: Promise<{ traveler: string }> }) {
  const profile = getTravelerProfile((await params).traveler);
  if (!profile) notFound();
  const isKo = profile.language === "ko";

  return (
    <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6 md:py-16">
      <nav className="mb-8 text-sm text-[#61716b]">
        <Link href={`/${profile.code}`}>AbroadWatch</Link> /{" "}
        {isKo ? "잠금화면 비상 연락 카드" : "Emergency Lockscreen Card"}
      </nav>
      <header>
        <h1 className="text-balance text-3xl font-black leading-tight tracking-tight md:text-5xl">
          {isKo
            ? "해외여행 잠금화면 비상 연락 카드 생성기"
            : "Travel Emergency Lockscreen ICE Card Maker"}
        </h1>
        <p className="mt-4 max-w-3xl leading-8 text-[#61716b]">
          {isKo
            ? "휴대폰을 분실하거나 응급 상황에 처했을 때, 잠금을 풀지 않고도 현지 구조대·습득자가 연락할 수 있는 고해상도 비상 카드를 브라우저에서 바로 만드세요."
            : "Generate a crisp lockscreen ICE card with your medical info, travel insurance, and local emergency numbers so first responders can help even when your phone is locked."}
        </p>
      </header>
      <section className="mt-10">
        <EmergencyCardMaker language={profile.language} />
      </section>
      <div className="mt-8 flex flex-wrap gap-3">
        <Link
          href={`/${profile.code}/tools/phrase-card`}
          className="rounded-2xl bg-[#f1f5ef] px-5 py-3 text-sm font-bold text-[#0b1f1c] hover:bg-[#e2ece0]"
        >
          {isKo ? "현지 병원·경찰 긴급 소통 카드 →" : "Emergency Local Phrase Card →"}
        </Link>
        <Link
          href={`/${profile.code}/tools/insurance-calc`}
          className="rounded-2xl bg-[#c8f169] px-5 py-3 text-sm font-bold text-[#0b1f1c]"
        >
          {isKo ? "여행자보험 예상 보상액 계산기 →" : "Travel Insurance Payout Calculator →"}
        </Link>
      </div>
    </main>
  );
}
