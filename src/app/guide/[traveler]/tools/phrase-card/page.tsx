import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { EmergencyPhraseCard } from "@/components/tools/EmergencyPhraseCard";
import { getTravelerProfile } from "@/lib/traveler-profiles";
import { INDEXABLE_ROBOTS, NOINDEX_ROBOTS, travelerAlternateLanguages } from "@/lib/seo";
import { isAdsenseReadyTravelerProfile } from "@/lib/quality";

/** 현지 병원·경찰·약국 긴급 소통 카드 메타데이터 */
export async function generateMetadata({ params }: { params: Promise<{ traveler: string }> }): Promise<Metadata> {
  const profile = getTravelerProfile((await params).traveler);
  if (!profile) return {};
  const isKo = profile.language === "ko";
  return {
    title: isKo
      ? "해외 긴급 소통 카드 (일본어·태국어·베트남어·중국어 큰 글씨 & 음성)"
      : "Emergency Local Phrase Card (Large Text & Voice TTS)",
    description: isKo
      ? "여권 분실, 경찰 신고, 응급실 진료, 약국 증상 설명 시 현지 언어로 크게 보여주고 음성으로 읽어주는 무료 해외여행 긴급 소통 카드입니다."
      : "Show large-text emergency phrases and play local voice audio (Japanese, Thai, Vietnamese, Chinese, English) at hospitals, police stations, and pharmacies.",
    alternates: {
      canonical: `/${profile.code}/tools/phrase-card`,
      languages: travelerAlternateLanguages(profile, "/tools/phrase-card"),
    },
    robots: isAdsenseReadyTravelerProfile(profile) ? INDEXABLE_ROBOTS : NOINDEX_ROBOTS,
  };
}

/** 현지 병원·경찰·약국 긴급 소통 카드 페이지 */
export default async function PhraseCardPage({ params }: { params: Promise<{ traveler: string }> }) {
  const profile = getTravelerProfile((await params).traveler);
  if (!profile) notFound();
  const isKo = profile.language === "ko";

  return (
    <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6 md:py-16">
      <nav className="mb-8 text-sm text-[#61716b]">
        <Link href={`/${profile.code}`}>AbroadWatch</Link> /{" "}
        {isKo ? "현지 긴급 소통 카드" : "Emergency Phrase Card"}
      </nav>
      <header>
        <h1 className="text-balance text-3xl font-black leading-tight tracking-tight md:text-5xl">
          {isKo
            ? "현지 병원·경찰·약국 큰 글씨 긴급 소통 카드"
            : "Emergency Large-Text & Voice Phrase Card"}
        </h1>
        <p className="mt-4 max-w-3xl leading-8 text-[#61716b]">
          {isKo
            ? "당황스러운 해외 긴급 상황에서 말문이 막힐 때, 화면을 그대로 보여주거나 음성 읽어주기 버튼을 눌러 정확하게 도움을 요청하세요."
            : "Show clear large-print local phrases or tap Speak Aloud when communicating with local police, doctors, or pharmacists abroad."}
        </p>
      </header>
      <section className="mt-10">
        <EmergencyPhraseCard language={profile.language} />
      </section>
      <div className="mt-8 flex flex-wrap gap-3">
        <Link
          href={`/${profile.code}/tools/emergency-card`}
          className="rounded-2xl bg-[#f1f5ef] px-5 py-3 text-sm font-bold text-[#0b1f1c] hover:bg-[#e2ece0]"
        >
          {isKo ? "잠금화면 비상 연락 카드 만들기 →" : "Create Lockscreen ICE Card →"}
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
