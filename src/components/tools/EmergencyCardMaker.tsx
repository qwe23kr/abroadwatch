"use client";

import { useCallback, useEffect, useRef, useState } from "react";

type DestinationPreset = {
  id: string;
  labelKo: string;
  labelEn: string;
  police: string;
  ambulance: string;
  embassyKo: string;
};

const DESTINATION_PRESETS: DestinationPreset[] = [
  { id: "jp", labelKo: "일본 (도쿄·오사카·후쿠오카)", labelEn: "Japan (Tokyo / Osaka)", police: "110", ambulance: "119", embassyKo: "+81-3-3455-2601" },
  { id: "th", labelKo: "태국 (방콕·치앙마이·푸켓)", labelEn: "Thailand (Bangkok / Phuket)", police: "191 / Tourist 1155", ambulance: "1669", embassyKo: "+66-2-247-7537" },
  { id: "vn", labelKo: "베트남 (다낭·하노이·호치민)", labelEn: "Vietnam (Da Nang / Hanoi)", police: "113", ambulance: "115", embassyKo: "+84-24-3831-5110" },
  { id: "tw", labelKo: "대만 (타이베이·가오슝)", labelEn: "Taiwan (Taipei)", police: "110", ambulance: "119", embassyKo: "+886-2-2758-8320" },
  { id: "sg", labelKo: "싱가포르", labelEn: "Singapore", police: "999", ambulance: "995", embassyKo: "+65-6256-1188" },
  { id: "ph", labelKo: "필리핀 (세부·보라카이·마닐라)", labelEn: "Philippines (Cebu / Manila)", police: "911", ambulance: "911", embassyKo: "+63-2-8856-9210" },
];

type EmergencyCardMakerProps = {
  language: string;
};

/** 스마트폰 잠금화면용 해외 비상 연락 카드 PNG를 100% 브라우저 로컬에서 생성하는 도구입니다. */
export function EmergencyCardMaker({ language }: EmergencyCardMakerProps) {
  const isKo = language === "ko";
  const [destId, setDestId] = useState<string>("jp");
  const [fullName, setFullName] = useState<string>("HONG GILDONG");
  const [bloodType, setBloodType] = useState<string>("Rh+ A");
  const [allergy, setAllergy] = useState<string>("None");
  const [familyContact, setFamilyContact] = useState<string>("+82-10-0000-0000");
  const [insuranceInfo, setInsuranceInfo] = useState<string>("Travel Ins. #1234-5678");

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const dest = DESTINATION_PRESETS.find((d) => d.id === destId) ?? DESTINATION_PRESETS[0];

  /** 1080×1920 잠금화면 카드를 캔버스에 실시간으로 렌더링합니다. */
  const drawCard = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const W = 1080;
    const H = 1920;
    canvas.width = W;
    canvas.height = H;

    // 딥 포레스트 배경
    ctx.fillStyle = "#0b1f1c";
    ctx.fillRect(0, 0, W, H);

    // 상단 시계 공간 비워두고 중앙~하단에 카드 배치
    const cardX = 72;
    const cardY = 470;
    const cardW = W - 144;
    const cardH = 1230;

    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.roundRect(cardX, cardY, cardW, cardH, 48);
    ctx.fill();

    // 상단 긴급 배지 바
    ctx.fillStyle = "#c8f169";
    ctx.beginPath();
    ctx.roundRect(cardX, cardY, cardW, 130, [48, 48, 0, 0]);
    ctx.fill();

    ctx.fillStyle = "#0b1f1c";
    ctx.font = "900 44px system-ui, -apple-system, sans-serif";
    ctx.fillText("ICE · IN CASE OF EMERGENCY", cardX + 56, cardY + 82);

    // 본문 항목 렌더 헬퍼
    let y = cardY + 210;
    const drawRow = (label: string, value: string, accent = false) => {
      ctx.fillStyle = "#61716b";
      ctx.font = "700 28px system-ui, -apple-system, sans-serif";
      ctx.fillText(label, cardX + 56, y);
      y += 50;
      ctx.fillStyle = accent ? "#0f766e" : "#111827";
      ctx.font = "900 42px system-ui, -apple-system, sans-serif";
      ctx.fillText(value || "-", cardX + 56, y);
      y += 42;
      ctx.fillStyle = "#e5e7eb";
      ctx.fillRect(cardX + 56, y, cardW - 112, 2);
      y += 52;
    };

    drawRow("TRAVELER NAME", fullName);
    drawRow("BLOOD TYPE / ALLERGIES", `${bloodType}  ·  ${allergy}`);
    drawRow("EMERGENCY FAMILY CONTACT", familyContact, true);
    drawRow("TRAVEL INSURANCE", insuranceInfo);
    drawRow(
      `LOCAL EMERGENCY (${dest.labelEn.toUpperCase()})`,
      `Police ${dest.police}  ·  EMS ${dest.ambulance}`,
      true,
    );
    drawRow("EMBASSY / CONSULAR CALL", dest.embassyKo);

    // 하단 푸터
    ctx.fillStyle = "#61716b";
    ctx.font = "600 26px system-ui, -apple-system, sans-serif";
    ctx.fillText("Generated locally on AbroadWatch.com (Zero Upload)", cardX + 56, cardY + cardH - 42);
  }, [fullName, bloodType, allergy, familyContact, insuranceInfo, dest]);

  useEffect(() => {
    drawCard();
  }, [drawCard]);

  const handleDownload = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.toBlob((blob) => {
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `abroadwatch-ice-lockscreen-${dest.id}.png`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    }, "image/png");
  };

  return (
    <div className="grid gap-8 rounded-3xl bg-white p-6 shadow-sm lg:grid-cols-[1.15fr_0.85fr] sm:p-8">
      <div className="space-y-4">
        <div>
          <label className="block text-xs font-bold text-[#61716b]">
            {isKo ? "여행 국가 (현지 경찰·응급·대사관 번호 자동 입력)" : "Destination (Auto-fills Police, EMS & Embassy)"}
          </label>
          <select
            value={destId}
            onChange={(e) => setDestId(e.target.value)}
            className="mt-1.5 w-full rounded-xl border border-black/15 bg-[#f8faf7] px-3.5 py-2.5 text-sm font-semibold"
          >
            {DESTINATION_PRESETS.map((d) => (
              <option key={d.id} value={d.id}>
                {isKo ? d.labelKo : d.labelEn}
              </option>
            ))}
          </select>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block text-xs font-bold text-[#61716b]">
            {isKo ? "여권 영문 이름" : "Full Name (Passport)"}
            <input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-black/15 bg-[#f8faf7] px-3.5 py-2.5 text-sm font-semibold text-black"
            />
          </label>
          <label className="block text-xs font-bold text-[#61716b]">
            {isKo ? "혈액형" : "Blood Type"}
            <input
              type="text"
              value={bloodType}
              onChange={(e) => setBloodType(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-black/15 bg-[#f8faf7] px-3.5 py-2.5 text-sm font-semibold text-black"
            />
          </label>
        </div>

        <label className="block text-xs font-bold text-[#61716b]">
          {isKo ? "알레르기 / 지병 / 복용약 (영문 권장)" : "Allergies / Medical Notes"}
          <input
            type="text"
            value={allergy}
            onChange={(e) => setAllergy(e.target.value)}
            className="mt-1.5 w-full rounded-xl border border-black/15 bg-[#f8faf7] px-3.5 py-2.5 text-sm font-semibold text-black"
          />
        </label>

        <label className="block text-xs font-bold text-[#61716b]">
          {isKo ? "가족 비상 연락처 (국가번호 포함)" : "Family Emergency Contact"}
          <input
            type="text"
            value={familyContact}
            onChange={(e) => setFamilyContact(e.target.value)}
            className="mt-1.5 w-full rounded-xl border border-black/15 bg-[#f8faf7] px-3.5 py-2.5 text-sm font-semibold text-black"
          />
        </label>

        <label className="block text-xs font-bold text-[#61716b]">
          {isKo ? "여행자보험사 & 증권번호" : "Travel Insurance & Policy #"}
          <input
            type="text"
            value={insuranceInfo}
            onChange={(e) => setInsuranceInfo(e.target.value)}
            className="mt-1.5 w-full rounded-xl border border-black/15 bg-[#f8faf7] px-3.5 py-2.5 text-sm font-semibold text-black"
          />
        </label>

        <button
          type="button"
          onClick={handleDownload}
          className="w-full rounded-2xl bg-[#0f766e] px-5 py-3.5 text-sm font-black text-white transition hover:bg-[#0d5f59]"
        >
          {isKo ? "잠금화면 비상 카드 PNG 저장 (1080×1920)" : "Download Lockscreen ICE Card (PNG)"}
        </button>

        <p className="text-xs leading-6 text-[#61716b]">
          {isKo
            ? "입력하신 모든 개인정보는 서버로 전송되지 않고 내 기기 브라우저에서만 이미지로 생성됩니다."
            : "All personal details stay strictly in your browser memory — zero server uploads."}
        </p>
      </div>

      <div className="flex flex-col items-center justify-center rounded-2xl bg-[#f1f5ef] p-5">
        <p className="mb-3 text-xs font-bold text-[#61716b]">
          {isKo ? "실시간 잠금화면 미리보기" : "Live Lockscreen Preview"}
        </p>
        <canvas
          ref={canvasRef}
          className="h-auto w-full max-w-[260px] rounded-2xl shadow-lg"
        />
      </div>
    </div>
  );
}
