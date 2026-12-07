"use client";

import { useState } from "react";

type LangCode = "ja-JP" | "th-TH" | "vi-VN" | "zh-TW" | "en-US";
type CategoryId = "police" | "hospital" | "pharmacy";

type PhraseItem = {
  ko: string;
  en: string;
  translations: Record<LangCode, { text: string; pronunciation: string }>;
};

const LANGUAGES: Array<{ code: LangCode; labelKo: string; labelEn: string }> = [
  { code: "ja-JP", labelKo: "일본어", labelEn: "Japanese" },
  { code: "th-TH", labelKo: "태국어", labelEn: "Thai" },
  { code: "vi-VN", labelKo: "베트남어", labelEn: "Vietnamese" },
  { code: "zh-TW", labelKo: "중국어(대만)", labelEn: "Chinese" },
  { code: "en-US", labelKo: "영어", labelEn: "English" },
];

const PHRASES: Record<CategoryId, PhraseItem[]> = {
  police: [
    {
      ko: "여권을 잃어버렸습니다. 분실 신고서(폴리스 리포트)를 발급해 주세요.",
      en: "I lost my passport. Please issue a police report.",
      translations: {
        "ja-JP": { text: "パスポートをなくしました。紛失届証明書を発行してください。", pronunciation: "파스포토오 나쿠시마시타. 훈시츠토도케 쇼메이쇼오 핫코시테 쿠다사이." },
        "th-TH": { text: "ฉันทำพาสปอร์ตหาย กรุณาออกใบแจ้งความให้หน่อยครับ/ค่ะ", pronunciation: "찬 탐 파스폿 하이, 까루나 억 바이 쨍쾀 하이 너이 크랍/카." },
        "vi-VN": { text: "Tôi bị mất hộ chiếu. Vui lòng cấp giấy xác nhận trình báo mất.", pronunciation: "또이 비 맛 호 찌에우. 부이 롱 껍 저이 싹 년 찐 바오 맛." },
        "zh-TW": { text: "我的護照遺失了，請幫我開立遺失證明。", pronunciation: "워더 후자오 이슬러, 칭 방 워 카이리 이스 정밍." },
        "en-US": { text: "I lost my passport. Please issue an official police report.", pronunciation: "아이 로스트 마이 패스포트. 플리즈 이슈 언 오피셜 폴리스 리포트." },
      },
    },
    {
      ko: "휴대폰과 지갑을 도난당했습니다. 보험 청구용 서류가 필요합니다.",
      en: "My phone and wallet were stolen. I need a report for travel insurance.",
      translations: {
        "ja-JP": { text: "スマホと財布を盗まれました。保険請求用の証明書が必要です。", pronunciation: "스마호토 사이후오 누스마레마시타. 호켄 세이큐요노 쇼메이쇼가 히츠요데스." },
        "th-TH": { text: "โทรศัพท์และกระเป๋าเงินถูกขโมย ต้องการใบแจ้งความเพื่อเคลมประกันครับ/ค่ะ", pronunciation: "토라쌉 래 끄라빠오 응언 툭 카모이, 똥깐 바이 쨍쾀 프어 클렘 쁘라깐." },
        "vi-VN": { text: "Tôi bị mất trộm điện thoại và ví. Tôi cần giấy xác nhận để làm bảo hiểm.", pronunciation: "또이 비 맛 쫌 디엔 토아이 바 비. 또이 껀 저이 싹 년 데 람 바오 히엠." },
        "zh-TW": { text: "我的手機和錢包被偷了，我需要報案證明申請保險。", pronunciation: "워더 쇼우지 허 치엔바오 베이 토울러, 워 쉬야오 바오안 정밍." },
        "en-US": { text: "My phone and wallet were stolen. I need a police report for insurance.", pronunciation: "마이 폰 앤 월렛 워 스톨른. 아이 니드 어 폴리스 리포트 포 인슈어런스." },
      },
    },
  ],
  hospital: [
    {
      ko: "여행자보험이 있습니다. 영어 진료와 영문 진단서·영수증이 필요합니다.",
      en: "I have travel insurance. I need an English medical certificate and receipt.",
      translations: {
        "ja-JP": { text: "海外旅行保険に加入しています。英語の診断書と領収書が必要です。", pronunciation: "카이가이 료코 호켄니 카뉴시테 이마스. 에이고노 신단쇼토 료슈쇼가 히츠요데스." },
        "th-TH": { text: "ฉันมีประกันการเดินทาง ต้องการใบรับรองแพทย์และใบเสร็จภาษาอังกฤษครับ/ค่ะ", pronunciation: "찬 미 쁘라깐 깐 던탕, 똥깐 바이 랍렁 팻 래 바이 쎗 파사 앙끄릿." },
        "vi-VN": { text: "Tôi có bảo hiểm du lịch. Tôi cần giấy chẩn đoán và hóa đơn bằng tiếng Anh.", pronunciation: "또이 꼬 바오 히엠 주 릭. 또이 껀 저이 쩐 도안 바 호아 던 방 띠엥 아잉." },
        "zh-TW": { text: "我有旅遊保險，我需要英文診斷證明和收據。", pronunciation: "워 요우 뤼요우 바오시엔, 워 쉬야오 잉원 전돤 정밍 허 쇼우쥐." },
        "en-US": { text: "I have travel insurance. I need an itemized receipt and medical certificate.", pronunciation: "아이 해브 트래블 인슈어런스. 아이 니드 언 아이템아이즈드 리시트 앤 메디컬 서티피케이트." },
      },
    },
    {
      ko: "열이 나고 배가 너무 아픕니다. 빨리 의사를 만나고 싶습니다.",
      en: "I have a fever and severe stomach pain. I need to see a doctor urgently.",
      translations: {
        "ja-JP": { text: "熱があって、お腹がとても痛いです。すぐに診察してください。", pronunciation: "네츠가 앗테 오나카가 토테모 이타이데스. 스구니 신사츠시테 쿠다사이." },
        "th-TH": { text: "ฉันมีไข้และปวดท้องมาก ต้องการพบแพทย์ด่วนครับ/ค่ะ", pronunciation: "찬 미 카이 래 뿌왇 텅 막, 똥깐 폽 팻 두언." },
        "vi-VN": { text: "Tôi bị sốt và đau bụng dữ dội. Tôi cần gặp bác sĩ ngay.", pronunciation: "또이 비 솟 바 다우 붕 즈 조이. 또이 껀 갑 박 시 응아이." },
        "zh-TW": { text: "我發燒而且肚子非常痛，我需要馬上就醫。", pronunciation: "워 파샤오 얼치에 두즈 페이창 통, 워 쉬야오 마샹 지우이." },
        "en-US": { text: "I have a fever and severe stomach pain. Please help me see a doctor.", pronunciation: "아이 해브 어 피버 앤 시비어 스토맥 페인." },
      },
    },
  ],
  pharmacy: [
    {
      ko: "해열제와 지사제(배탈약)를 찾고 있습니다. 약 알레르기는 없습니다.",
      en: "I need fever medicine and anti-diarrheal medicine. I have no drug allergies.",
      translations: {
        "ja-JP": { text: "解熱剤と下痢止めを探しています。薬のアレルギーはありません。", pronunciation: "게네츠자이토 게리도메오 사가시테 이마스. 쿠스리노 아레루기와 아리마센." },
        "th-TH": { text: "ต้องการยาลดไข้และยาแก้ท้องเสีย ไม่มีประวัติแพ้ยาครับ/ค่ะ", pronunciation: "똥깐 야 롯 카이 래 야 깨 텅 시아, 마이 미 쁘라왇 패 야." },
        "vi-VN": { text: "Tôi cần thuốc hạ sốt và thuốc cầm tiêu chảy. Tôi không bị dị ứng thuốc.", pronunciation: "또이 껀 투옥 하 솟 바 투옥 껌 띠에우 짜이. 또이 콩 비 지 응 투옥." },
        "zh-TW": { text: "我需要退燒藥和止瀉藥，我沒有藥物過敏。", pronunciation: "워 쉬야오 투이샤오야오 허 즈시에야오, 워 메이요우 야오우 궈민." },
        "en-US": { text: "I need fever reducer and anti-diarrheal medicine. No drug allergies.", pronunciation: "아이 니드 피버 리듀서 앤 안티-다이어리얼 메디신." },
      },
    },
  ],
};

type EmergencyPhraseCardProps = {
  language: string;
};

/** 현지 병원·경찰·약국에서 큰 글씨로 보여주고 음성(TTS)으로 읽어주는 긴급 소통 카드입니다. */
export function EmergencyPhraseCard({ language }: EmergencyPhraseCardProps) {
  const isKo = language === "ko";
  const [targetLang, setTargetLang] = useState<LangCode>("ja-JP");
  const [category, setCategory] = useState<CategoryId>("police");

  const speak = (text: string) => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = targetLang;
    utter.rate = 0.92;
    window.speechSynthesis.speak(utter);
  };

  return (
    <div className="space-y-6 rounded-3xl bg-white p-6 shadow-sm sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {(
            [
              { id: "police", ko: "경찰·분실 신고", en: "Police & Lost ID" },
              { id: "hospital", ko: "병원·응급실", en: "Hospital & ER" },
              { id: "pharmacy", ko: "약국·증상", en: "Pharmacy" },
            ] as const
          ).map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => setCategory(c.id)}
              className={`rounded-full px-4 py-2 text-xs font-bold transition ${
                category === c.id
                  ? "bg-[#0f766e] text-white"
                  : "bg-[#f1f5ef] text-[#23322d] hover:bg-[#e2ece0]"
              }`}
            >
              {isKo ? c.ko : c.en}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap gap-1.5">
          {LANGUAGES.map((l) => (
            <button
              key={l.code}
              type="button"
              onClick={() => setTargetLang(l.code)}
              className={`rounded-xl border px-3 py-1.5 text-xs font-bold transition ${
                targetLang === l.code
                  ? "border-[#0f766e] bg-[#c8f169] text-[#0b1f1c]"
                  : "border-black/10 bg-white text-[#61716b]"
              }`}
            >
              {isKo ? l.labelKo : l.labelEn}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-4">
        {PHRASES[category].map((item, idx) => {
          const t = item.translations[targetLang];
          return (
            <div
              key={idx}
              className="rounded-2xl border border-black/10 bg-[#f8faf7] p-5 sm:p-6"
            >
              <p className="text-xs font-bold text-[#61716b]">
                {isKo ? item.ko : item.en}
              </p>
              <p className="mt-3 text-2xl font-black leading-snug text-[#0b1f1c] sm:text-3xl">
                {t.text}
              </p>
              {isKo && (
                <p className="mt-2 text-xs font-medium text-[#0f766e]">
                  발음: {t.pronunciation}
                </p>
              )}
              <button
                type="button"
                onClick={() => speak(t.text)}
                className="mt-4 inline-flex items-center gap-2 rounded-xl bg-[#0f766e] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#0d5f59]"
              >
                🔊 {isKo ? "현지 음성으로 읽어주기" : "Speak Aloud"}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
