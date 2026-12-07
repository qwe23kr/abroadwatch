"use client";

import { useState } from "react";

type ClaimType = "theft" | "medical" | "delay";

type InsuranceCalculatorProps = {
  language: string;
};

/** 여행자보험 예상 보상액(자기부담금·품목당 한도 반영)과 필수 증빙 서류를 계산하는 도구입니다. */
export function InsuranceCalculator({ language }: InsuranceCalculatorProps) {
  const isKo = language === "ko";
  const [claimType, setClaimType] = useState<ClaimType>("theft");
  const [damageAmount, setDamageAmount] = useState<number>(350000);
  const [itemLimit, setItemLimit] = useState<number>(200000);
  const [deductible, setDeductible] = useState<number>(10000);

  const estimatedPayout =
    claimType === "theft"
      ? Math.max(0, Math.min(damageAmount, itemLimit) - deductible)
      : Math.max(0, damageAmount - deductible);

  const docs =
    claimType === "theft"
      ? isKo
        ? [
            "현지 경찰서 도난·분실 신고 확인서 (Police Report)",
            "도난/파손 물품 구매 영수증 또는 카드 매출전표",
            "수리 견적서 또는 수리 불가 확인서 (파손 시)",
            "출입국 사실증명서 또는 여권 사본",
          ]
        : [
            "Official Local Police Report",
            "Original purchase receipt or credit card statement",
            "Repair quote or unrepairable certificate (for damage)",
            "Passport copy & flight itinerary",
          ]
      : claimType === "medical"
        ? isKo
          ? [
              "영문 진단서 (Medical Certificate — 병명·치료내용 기재)",
              "영문 진료비 세부내역서 및 영수증 (Itemized Receipt)",
              "처방전 및 약국 영수증",
              "여권 사본 및 출입국 확인 서류",
            ]
          : [
              "English Medical Certificate with diagnosis",
              "Itemized hospital bill & paid receipt",
              "Prescription & pharmacy receipts",
              "Passport copy & travel dates proof",
            ]
        : isKo
          ? [
              "항공사 발급 항공기 지연·결항 확인서 (Delay Certificate)",
              "지연 시간 동안 지출한 식사·숙박·교통 영수증",
              "탑승권(Boarding Pass) 및 E-티켓",
            ]
          : [
              "Airline Delay / Cancellation Certificate",
              "Itemized receipts for meals, hotel & transport during delay",
              "Boarding pass & e-ticket",
            ];

  return (
    <div className="space-y-6 rounded-3xl bg-white p-6 shadow-sm sm:p-8">
      <div className="flex flex-wrap gap-2">
        {(
          [
            { id: "theft", ko: "휴대품 도난·파손", en: "Theft / Damaged Item" },
            { id: "medical", ko: "해외 병원·의료비", en: "Overseas Medical" },
            { id: "delay", ko: "항공기 지연·결항", en: "Flight Delay" },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setClaimType(tab.id)}
            className={`rounded-full px-4 py-2 text-xs font-bold transition ${
              claimType === tab.id
                ? "bg-[#0f766e] text-white"
                : "bg-[#f1f5ef] text-[#23322d] hover:bg-[#e2ece0]"
            }`}
          >
            {isKo ? tab.ko : tab.en}
          </button>
        ))}
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <label className="block text-xs font-bold text-[#61716b]">
          {isKo ? "실제 피해/지출 금액 (원)" : "Total Loss / Expense (KRW)"}
          <input
            type="number"
            min={0}
            step={10000}
            value={damageAmount}
            onChange={(e) => setDamageAmount(Number(e.target.value))}
            className="mt-1.5 w-full rounded-xl border border-black/15 bg-[#f8faf7] px-3.5 py-2.5 text-sm font-bold text-black"
          />
        </label>

        {claimType === "theft" && (
          <label className="block text-xs font-bold text-[#61716b]">
            {isKo ? "품목당 보상 한도 (보통 20만원)" : "Per-Item Limit"}
            <input
              type="number"
              min={0}
              step={10000}
              value={itemLimit}
              onChange={(e) => setItemLimit(Number(e.target.value))}
              className="mt-1.5 w-full rounded-xl border border-black/15 bg-[#f8faf7] px-3.5 py-2.5 text-sm font-bold text-black"
            />
          </label>
        )}

        <label className="block text-xs font-bold text-[#61716b]">
          {isKo ? "자기부담금 (보통 1만원)" : "Deductible"}
          <input
            type="number"
            min={0}
            step={5000}
            value={deductible}
            onChange={(e) => setDeductible(Number(e.target.value))}
            className="mt-1.5 w-full rounded-xl border border-black/15 bg-[#f8faf7] px-3.5 py-2.5 text-sm font-bold text-black"
          />
        </label>
      </div>

      <div className="rounded-2xl bg-[#0b1f1c] p-6 text-white">
        <p className="text-xs font-bold uppercase tracking-wider text-[#c8f169]">
          {isKo ? "예상 수령 보험금 (참고용)" : "Estimated Insurance Payout"}
        </p>
        <p className="mt-2 text-3xl font-black sm:text-4xl">
          {estimatedPayout.toLocaleString()} {isKo ? "원" : "KRW"}
        </p>
        <p className="mt-2 text-xs text-white/70">
          {isKo
            ? "※ 실제 지급액은 가입한 보험사 약관의 감가상각 및 세부 특약에 따라 달라질 수 있습니다."
            : "※ Actual payout varies by policy depreciation rules and specific rider limits."}
        </p>
      </div>

      <div className="rounded-2xl bg-[#f1f5ef] p-5">
        <h3 className="text-sm font-black text-[#0b1f1c]">
          {isKo ? "현지에서 반드시 챙겨야 할 필수 증빙 서류" : "Required Documents to Collect Before Leaving"}
        </h3>
        <ul className="mt-3 space-y-2 text-sm text-[#23322d]">
          {docs.map((doc) => (
            <li key={doc} className="flex items-start gap-2">
              <span className="font-black text-[#0f766e]">✓</span>
              <span>{doc}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
