"use client";

import { useMemo, useState } from "react";

type ClaimType = "theft" | "medical" | "delay";
type CurrencyCode = "KRW" | "JPY" | "THB" | "VND" | "USD";

type TheftItem = {
  id: string;
  name: string;
  price: number;
  yearsOld: number;
};

const EXCHANGE_RATES: Record<CurrencyCode, { rate: number; symbol: string }> = {
  KRW: { rate: 1, symbol: "₩" },
  JPY: { rate: 9.2, symbol: "¥" },
  THB: { rate: 40, symbol: "฿" },
  VND: { rate: 0.055, symbol: "₫" },
  USD: { rate: 1380, symbol: "$" },
};

type InsuranceCalculatorProps = {
  language: string;
};

/** 실제 여행자보험 약관(감가상각·품목당 한도·자기부담금·환율·지연시간)을 반영한 정밀 보상액 계산기입니다. */
export function InsuranceCalculator({ language }: InsuranceCalculatorProps) {
  const isKo = language === "ko";
  const [claimType, setClaimType] = useState<ClaimType>("theft");

  // 1. 휴대품 도난·파손
  const [incidentCause, setIncidentCause] = useState<"theft" | "lost">("theft");
  const [items, setItems] = useState<TheftItem[]>([
    { id: "1", name: isKo ? "스마트폰" : "Smartphone", price: 1200000, yearsOld: 1 },
    { id: "2", name: isKo ? "캐리어 파손" : "Damaged Luggage", price: 220000, yearsOld: 1 },
  ]);
  const [perItemLimit, setPerItemLimit] = useState<number>(200000);
  const [totalLimit, setTotalLimit] = useState<number>(1000000);
  const [deductible, setDeductible] = useState<number>(10000);

  // 2. 해외 의료비
  const [currency, setCurrency] = useState<CurrencyCode>("JPY");
  const [medicalAmount, setMedicalAmount] = useState<number>(35000);
  const [hasDomesticSilson, setHasDomesticSilson] = useState<boolean>(true);

  // 3. 항공기 지연
  const [delayHours, setDelayHours] = useState<number>(5);
  const [delayExpense, setDelayExpense] = useState<number>(180000);
  const [delayLimit, setDelayLimit] = useState<number>(200000);

  // 서류 체크 상태
  const [checkedDocs, setCheckedDocs] = useState<Record<string, boolean>>({});
  const [copied, setCopied] = useState<boolean>(false);

  /** 휴대품 항목별 감가상각(연 15%, 최대 60%) 및 품목당 한도 계산 */
  const theftBreakdown = useMemo(() => {
    if (incidentCause === "lost") {
      return { rows: [], subtotal: 0, finalPayout: 0 };
    }
    const rows = items.map((item) => {
      const depRate = Math.min(0.6, item.yearsOld * 0.15);
      const depreciated = Math.round(item.price * (1 - depRate));
      const capped = Math.min(depreciated, perItemLimit);
      return { ...item, depRate, depreciated, capped };
    });
    const subtotal = Math.min(
      rows.reduce((sum, r) => sum + r.capped, 0),
      totalLimit,
    );
    const finalPayout = Math.max(0, subtotal - deductible);
    return { rows, subtotal, finalPayout };
  }, [incidentCause, items, perItemLimit, totalLimit, deductible]);

  const medicalKrw = Math.round(medicalAmount * EXCHANGE_RATES[currency].rate);
  const medicalPayout = Math.max(0, medicalKrw - deductible);

  const delayEligible = delayHours >= 4;
  const delayPayout = delayEligible ? Math.min(delayExpense, delayLimit) : 0;

  const finalPayout =
    claimType === "theft"
      ? theftBreakdown.finalPayout
      : claimType === "medical"
        ? medicalPayout
        : delayPayout;

  const docs = useMemo(() => {
    if (claimType === "theft") {
      return isKo
        ? [
            "현지 경찰서 도난·파손 신고 확인서 (Police Report)",
            "피해 물품 구매 영수증 또는 카드 매출전표",
            "파손 사진 및 수리 견적서 / 수리 불가 확인서",
            "여권 사본 및 출입국 사실증명서",
          ]
        : [
            "Official Local Police Report",
            "Purchase receipt or credit card statement",
            "Damage photos & repair quote / unrepairable note",
            "Passport copy & flight itinerary",
          ];
    }
    if (claimType === "medical") {
      return isKo
        ? [
            "영문 진단서 (Medical Certificate — 병명·치료내용 필수)",
            "영문 진료비 세부내역서 및 결제 영수증",
            "처방전 및 약국 영수증",
            "여권 사본 및 출입국 확인 서류",
          ]
        : [
            "English Medical Certificate with diagnosis",
            "Itemized hospital bill & paid receipt",
            "Prescription & pharmacy receipts",
            "Passport copy & travel dates proof",
          ];
    }
    return isKo
      ? [
          "항공사 발급 항공기 지연·결항 확인서 (Delay Certificate)",
          "지연 시간 동안 지출한 식사·숙박·교통 영수증 원본",
          "탑승권(Boarding Pass) 및 E-티켓",
        ]
      : [
          "Airline Delay / Cancellation Certificate",
          "Itemized receipts for meals, hotel & transport",
          "Boarding pass & e-ticket",
        ];
  }, [claimType, isKo]);

  const checkedCount = docs.filter((d) => checkedDocs[d]).length;

  const addItem = () => {
    setItems((prev) => [
      ...prev,
      { id: String(Date.now()), name: isKo ? "추가 물품" : "New Item", price: 150000, yearsOld: 1 },
    ]);
  };

  const copySummary = () => {
    const text = `[AbroadWatch 여행자보험 예상 계산]
유형: ${claimType}
예상 수령액: ${finalPayout.toLocaleString()}원
필수 서류 준비: ${checkedCount}/${docs.length} 완료`;
    void navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="space-y-6 rounded-3xl bg-white p-6 shadow-sm sm:p-8">
      {/* 사고 유형 탭 */}
      <div className="flex flex-wrap gap-2">
        {(
          [
            { id: "theft", ko: "🎒 휴대품 도난·파손", en: "🎒 Theft / Damage" },
            { id: "medical", ko: "🏥 해외 병원·의료비", en: "🏥 Overseas Medical" },
            { id: "delay", ko: "✈️ 항공기 지연·결항", en: "✈️ Flight Delay" },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setClaimType(tab.id)}
            className={`rounded-full px-4 py-2.5 text-xs font-black transition ${
              claimType === tab.id
                ? "bg-[#0f766e] text-white shadow-sm"
                : "bg-[#f1f5ef] text-[#23322d] hover:bg-[#e2ece0]"
            }`}
          >
            {isKo ? tab.ko : tab.en}
          </button>
        ))}
      </div>

      {/* 1. 휴대품 도난·파손 입력 */}
      {claimType === "theft" && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setIncidentCause("theft")}
              className={`rounded-xl border px-3.5 py-2 text-xs font-bold ${
                incidentCause === "theft"
                  ? "border-[#0f766e] bg-[#0f766e]/10 text-[#0f766e]"
                  : "border-black/10 text-[#61716b]"
              }`}
            >
              {isKo ? "도난 / 파손 (보상 가능)" : "Theft / Damage (Covered)"}
            </button>
            <button
              type="button"
              onClick={() => setIncidentCause("lost")}
              className={`rounded-xl border px-3.5 py-2 text-xs font-bold ${
                incidentCause === "lost"
                  ? "border-red-500 bg-red-50 text-red-700"
                  : "border-black/10 text-[#61716b]"
              }`}
            >
              {isKo ? "단순 분실 / 두고 내림" : "Simple Loss / Misplaced"}
            </button>
          </div>

          {incidentCause === "lost" && (
            <div className="rounded-2xl border border-red-200 bg-red-50 p-4 text-xs font-bold leading-6 text-red-800">
              {isKo
                ? "⚠️ 주의: 대부분의 한국 여행자보험 약관은 본인의 부주의로 인한 '단순 분실'을 보상하지 않습니다. 소매치기·도난·외부 충격 파손인 경우에만 현지 폴리스 리포트와 함께 청구가 가능합니다."
                : "⚠️ Warning: Most travel insurance policies exclude simple misplacement/loss. Only theft or accidental damage with a police report is covered."}
            </div>
          )}

          {/* 품목 리스트 */}
          <div className="space-y-2.5">
            {items.map((item) => (
              <div
                key={item.id}
                className="grid items-end gap-2 rounded-2xl border border-black/10 bg-[#f8faf7] p-3 sm:grid-cols-[1.2fr_1fr_0.8fr_auto]"
              >
                <label className="text-[11px] font-bold text-[#61716b]">
                  {isKo ? "품목명" : "Item"}
                  <input
                    type="text"
                    value={item.name}
                    onChange={(e) =>
                      setItems((prev) =>
                        prev.map((it) => (it.id === item.id ? { ...it, name: e.target.value } : it)),
                      )
                    }
                    className="mt-1 w-full rounded-lg border border-black/15 bg-white px-2.5 py-1.5 text-xs font-bold text-black"
                  />
                </label>
                <label className="text-[11px] font-bold text-[#61716b]">
                  {isKo ? "구매가 (원)" : "Price (KRW)"}
                  <input
                    type="number"
                    min={0}
                    step={10000}
                    value={item.price}
                    onChange={(e) =>
                      setItems((prev) =>
                        prev.map((it) =>
                          it.id === item.id ? { ...it, price: Number(e.target.value) } : it,
                        ),
                      )
                    }
                    className="mt-1 w-full rounded-lg border border-black/15 bg-white px-2.5 py-1.5 text-xs font-bold text-black"
                  />
                </label>
                <label className="text-[11px] font-bold text-[#61716b]">
                  {isKo ? "사용 연수" : "Years Old"}
                  <input
                    type="number"
                    min={0}
                    max={10}
                    value={item.yearsOld}
                    onChange={(e) =>
                      setItems((prev) =>
                        prev.map((it) =>
                          it.id === item.id ? { ...it, yearsOld: Number(e.target.value) } : it,
                        ),
                      )
                    }
                    className="mt-1 w-full rounded-lg border border-black/15 bg-white px-2.5 py-1.5 text-xs font-bold text-black"
                  />
                </label>
                <button
                  type="button"
                  disabled={items.length <= 1}
                  onClick={() => setItems((prev) => prev.filter((it) => it.id !== item.id))}
                  className="rounded-lg border border-black/15 bg-white px-2.5 py-1.5 text-xs font-bold text-[#61716b] hover:text-red-600 disabled:opacity-30"
                >
                  ✕
                </button>
              </div>
            ))}
            <button
              type="button"
              onClick={addItem}
              className="rounded-xl border border-dashed border-[#0f766e]/50 px-3.5 py-2 text-xs font-black text-[#0f766e] hover:bg-[#f1f5ef]"
            >
              + {isKo ? "피해 품목 추가" : "Add Another Item"}
            </button>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <label className="text-xs font-bold text-[#61716b]">
              {isKo ? "품목당 한도 (보통 20만원)" : "Per-Item Limit"}
              <input
                type="number"
                step={10000}
                value={perItemLimit}
                onChange={(e) => setPerItemLimit(Number(e.target.value))}
                className="mt-1 w-full rounded-xl border border-black/15 bg-[#f8faf7] px-3 py-2 text-sm font-bold text-black"
              />
            </label>
            <label className="text-xs font-bold text-[#61716b]">
              {isKo ? "휴대품 총 한도" : "Total Limit"}
              <input
                type="number"
                step={100000}
                value={totalLimit}
                onChange={(e) => setTotalLimit(Number(e.target.value))}
                className="mt-1 w-full rounded-xl border border-black/15 bg-[#f8faf7] px-3 py-2 text-sm font-bold text-black"
              />
            </label>
            <label className="text-xs font-bold text-[#61716b]">
              {isKo ? "자기부담금 (보통 1만원)" : "Deductible"}
              <input
                type="number"
                step={5000}
                value={deductible}
                onChange={(e) => setDeductible(Number(e.target.value))}
                className="mt-1 w-full rounded-xl border border-black/15 bg-[#f8faf7] px-3 py-2 text-sm font-bold text-black"
              />
            </label>
          </div>
        </div>
      )}

      {/* 2. 해외 의료비 입력 */}
      {claimType === "medical" && (
        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-3">
            <label className="text-xs font-bold text-[#61716b]">
              {isKo ? "현지 결제 통화" : "Local Currency"}
              <select
                value={currency}
                onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
                className="mt-1 w-full rounded-xl border border-black/15 bg-[#f8faf7] px-3 py-2.5 text-sm font-bold text-black"
              >
                <option value="JPY">일본 엔 (JPY)</option>
                <option value="THB">태국 바트 (THB)</option>
                <option value="VND">베트남 동 (VND)</option>
                <option value="USD">미국 달러 (USD)</option>
                <option value="KRW">한국 원 (KRW)</option>
              </select>
            </label>
            <label className="text-xs font-bold text-[#61716b]">
              {isKo ? `현지 병원·약국 지출 (${EXCHANGE_RATES[currency].symbol})` : "Local Expense"}
              <input
                type="number"
                min={0}
                value={medicalAmount}
                onChange={(e) => setMedicalAmount(Number(e.target.value))}
                className="mt-1 w-full rounded-xl border border-black/15 bg-[#f8faf7] px-3 py-2 text-sm font-bold text-black"
              />
            </label>
            <label className="text-xs font-bold text-[#61716b]">
              {isKo ? "자기부담금 (원)" : "Deductible (KRW)"}
              <input
                type="number"
                step={5000}
                value={deductible}
                onChange={(e) => setDeductible(Number(e.target.value))}
                className="mt-1 w-full rounded-xl border border-black/15 bg-[#f8faf7] px-3 py-2 text-sm font-bold text-black"
              />
            </label>
          </div>
          <label className="flex items-center gap-2 text-xs font-bold text-[#23322d]">
            <input
              type="checkbox"
              checked={hasDomesticSilson}
              onChange={(e) => setHasDomesticSilson(e.target.checked)}
              className="size-4 accent-[#0f766e]"
            />
            {isKo
              ? "국내 실손보험 가입 중 (해외 치료비는 여행자보험 단독 보상, 귀국 후 국내 치료는 비례보상)"
              : "Domestic medical insurance active (Overseas care covered by travel policy)"}
          </label>
        </div>
      )}

      {/* 3. 항공기 지연 입력 */}
      {claimType === "delay" && (
        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-3">
            <label className="text-xs font-bold text-[#61716b]">
              {isKo ? "항공기 지연 시간 (시간)" : "Delay Duration (Hours)"}
              <input
                type="number"
                min={1}
                max={48}
                value={delayHours}
                onChange={(e) => setDelayHours(Number(e.target.value))}
                className="mt-1 w-full rounded-xl border border-black/15 bg-[#f8faf7] px-3 py-2 text-sm font-bold text-black"
              />
            </label>
            <label className="text-xs font-bold text-[#61716b]">
              {isKo ? "식사·숙박·교통 지출 (원)" : "Meal/Hotel Expense (KRW)"}
              <input
                type="number"
                step={10000}
                value={delayExpense}
                onChange={(e) => setDelayExpense(Number(e.target.value))}
                className="mt-1 w-full rounded-xl border border-black/15 bg-[#f8faf7] px-3 py-2 text-sm font-bold text-black"
              />
            </label>
            <label className="text-xs font-bold text-[#61716b]">
              {isKo ? "지연 특약 한도 (보통 20만원)" : "Delay Rider Limit"}
              <input
                type="number"
                step={10000}
                value={delayLimit}
                onChange={(e) => setDelayLimit(Number(e.target.value))}
                className="mt-1 w-full rounded-xl border border-black/15 bg-[#f8faf7] px-3 py-2 text-sm font-bold text-black"
              />
            </label>
          </div>
          {!delayEligible && (
            <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs font-bold text-amber-900">
              {isKo
                ? "⚠️ 대부분 여행자보험 항공기 지연 특약은 '4시간 이상 지연'부터 보상됩니다."
                : "⚠️ Most flight delay riders require at least 4+ hours of delay."}
            </div>
          )}
        </div>
      )}

      {/* 최종 산출 결과 카드 */}
      <div className="rounded-2xl bg-[#0b1f1c] p-6 text-white">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs font-bold uppercase tracking-wider text-[#c8f169]">
            {isKo ? "예상 수령 보험금 (감가상각·한도 반영)" : "Estimated Insurance Payout"}
          </p>
          <button
            type="button"
            onClick={copySummary}
            className="rounded-lg bg-white/10 px-3 py-1 text-xs font-bold text-white hover:bg-white/20"
          >
            {copied ? (isKo ? "복사됨 ✓" : "Copied ✓") : isKo ? "계산 결과 복사" : "Copy Summary"}
          </button>
        </div>
        <p className="mt-2 text-3xl font-black sm:text-4xl">
          {finalPayout.toLocaleString()} {isKo ? "원" : "KRW"}
        </p>

        {claimType === "theft" && theftBreakdown.rows.length > 0 && (
          <div className="mt-4 space-y-1.5 border-t border-white/15 pt-3 text-xs text-white/80">
            {theftBreakdown.rows.map((r) => (
              <div key={r.id} className="flex justify-between gap-2">
                <span>
                  {r.name} (감가 -{Math.round(r.depRate * 100)}%)
                </span>
                <span className="font-bold text-[#c8f169]">
                  {r.capped.toLocaleString()}원
                </span>
              </div>
            ))}
            <div className="flex justify-between border-t border-white/10 pt-1.5 text-white/60">
              <span>{isKo ? "자기부담금 차감" : "Deductible"}</span>
              <span>-{deductible.toLocaleString()}원</span>
            </div>
          </div>
        )}

        {claimType === "medical" && (
          <p className="mt-2 text-xs text-white/75">
            {isKo
              ? `현지 지출 원화 환산 약 ${medicalKrw.toLocaleString()}원 (참고 환율 적용)`
              : `Approx. ${medicalKrw.toLocaleString()} KRW converted`}
          </p>
        )}
      </div>

      {/* 인터랙티브 서류 체크리스트 */}
      <div className="rounded-2xl bg-[#f1f5ef] p-5">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-black text-[#0b1f1c]">
            {isKo ? "귀국 전 반드시 챙겨야 할 증빙 서류" : "Required Documents Checklist"}
          </h3>
          <span className="rounded-full bg-white px-3 py-1 text-xs font-black text-[#0f766e]">
            {checkedCount} / {docs.length}
          </span>
        </div>
        <ul className="mt-3 space-y-2 text-sm text-[#23322d]">
          {docs.map((doc) => (
            <li key={doc}>
              <label className="flex cursor-pointer items-start gap-2.5">
                <input
                  type="checkbox"
                  checked={Boolean(checkedDocs[doc])}
                  onChange={() =>
                    setCheckedDocs((prev) => ({ ...prev, [doc]: !prev[doc] }))
                  }
                  className="mt-1 size-4 accent-[#0f766e]"
                />
                <span className={checkedDocs[doc] ? "line-through opacity-55" : ""}>
                  {doc}
                </span>
              </label>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
