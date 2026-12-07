"use client";

import { useState } from "react";

type LangCode = "ja-JP" | "th-TH" | "vi-VN" | "zh-TW" | "en-US";
type CategoryId = "police" | "hospital" | "pharmacy" | "help";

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
      en: "I lost my passport. Please issue an official police report.",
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
    {
      ko: "한국 대사관(영사관)에 연락해 주세요.",
      en: "Please contact the South Korean Embassy / Consulate.",
      translations: {
        "ja-JP": { text: "韓国大使館（領事館）に連絡してください。", pronunciation: "칸코쿠 타이시칸(료지칸)니 렌라쿠시테 쿠다사이." },
        "th-TH": { text: "กรุณาติดต่อสถานทูตเกาหลีใต้ให้หน่อยครับ/ค่ะ", pronunciation: "까루나 띳떠 싸탄툿 까올리따이 하이 너이 크랍/카." },
        "vi-VN": { text: "Vui lòng liên hệ với Đại sứ quán Hàn Quốc giúp tôi.", pronunciation: "부이 롱 리엔 헤 버이 다이 스 꾸안 한 꾸옥 줍 또이." },
        "zh-TW": { text: "請幫我聯絡韓國代表部（辦事處）。", pronunciation: "칭 방 워 리엔루어 한궈 따이뱌오부." },
        "en-US": { text: "Please help me contact the South Korean Embassy.", pronunciation: "플리즈 헬프 미 컨택트 더 사우스 코리안 엠버시." },
      },
    },
    {
      ko: "한국어 또는 영어 통역이 필요합니다.",
      en: "I need a Korean or English interpreter.",
      translations: {
        "ja-JP": { text: "韓国語または英語の通訳をお願いします。", pronunciation: "칸코쿠고 마타와 에이고노 츠야쿠오 오네가이시마스." },
        "th-TH": { text: "ต้องการล่ามภาษาเกาหลีหรือภาษาอังกฤษครับ/ค่ะ", pronunciation: "똥깐 람 파사 까올리 르 파사 앙끄릿 크랍/카." },
        "vi-VN": { text: "Tôi cần người phiên dịch tiếng Hàn hoặc tiếng Anh.", pronunciation: "또이 껀 응으어이 피엔 직 띠엥 한 혹 띠엥 아잉." },
        "zh-TW": { text: "我需要韓語或英語翻譯人員。", pronunciation: "워 쉬야오 한위 훠 잉위 판이 런위엔." },
        "en-US": { text: "I need a Korean or English interpreter, please.", pronunciation: "아이 니드 어 코리안 오어 잉글리시 인터프리터, 플리즈." },
      },
    },
  ],
  hospital: [
    {
      ko: "여행자보험이 있습니다. 영문 진단서와 영수증이 필요합니다.",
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
      ko: "열이 많이 나고 배가 너무 아픕니다. 빨리 의사를 만나고 싶습니다.",
      en: "I have a high fever and severe stomach pain. I need a doctor urgently.",
      translations: {
        "ja-JP": { text: "高熱があって、お腹がとても痛いです。すぐに診察してください。", pronunciation: "코네츠가 앗테 오나카가 토테모 이타이데스. 스구니 신사츠시테 쿠다사이." },
        "th-TH": { text: "ฉันมีไข้สูงและปวดท้องมาก ต้องการพบแพทย์ด่วนครับ/ค่ะ", pronunciation: "찬 미 카이 숭 래 뿌왇 텅 막, 똥깐 폽 팻 두언." },
        "vi-VN": { text: "Tôi bị sốt cao và đau bụng dữ dội. Tôi cần gặp bác sĩ ngay.", pronunciation: "또이 비 솟 까오 바 다우 붕 즈 조이. 또이 껀 갑 박 시 응아이." },
        "zh-TW": { text: "我發高燒而且肚子非常痛，我需要馬上就醫。", pronunciation: "워 파가오샤오 얼치에 두즈 페이창 통, 워 쉬야오 마샹 지우이." },
        "en-US": { text: "I have a high fever and severe stomach pain. Please help me see a doctor.", pronunciation: "아이 해브 어 하이 피버 앤 시비어 스토맥 페인." },
      },
    },
    {
      ko: "구급차를 불러 주세요! 응급 상황입니다.",
      en: "Please call an ambulance! This is an emergency.",
      translations: {
        "ja-JP": { text: "救急車を呼んでください！緊急事態です。", pronunciation: "큐큐샤오 욘데 쿠다사이! 킨큐지타이데스." },
        "th-TH": { text: "กรุณาเรียกรถพยาบาลให้หน่อยครับ/ค่ะ ฉุกเฉินมาก!", pronunciation: "까루나 리억 롯 파야반 하이 너이 크랍/카, 축천 막!" },
        "vi-VN": { text: "Làm ơn gọi xe cấp cứu! Đây là trường hợp khẩn cấp!", pronunciation: "람 언 거이 쎄 껍 끄우! 더이 라 쯔엉 헙 컨 껍!" },
        "zh-TW": { text: "請幫忙叫救護車！這是緊急情況！", pronunciation: "칭 방망 자오 지우후처! 저스 진지 칭쾅!" },
        "en-US": { text: "Please call an ambulance immediately! It is an emergency.", pronunciation: "플리즈 콜 언 앰뷸런스 이미디어틀리! 잇츠 언 이머전시." },
      },
    },
    {
      ko: "약물 알레르기(또는 지병)가 있습니다.",
      en: "I have a drug allergy / pre-existing medical condition.",
      translations: {
        "ja-JP": { text: "薬のアレルギー（または持病）があります。", pronunciation: "쿠스리노 아레루기(마타와 지뵤)가 아리마스." },
        "th-TH": { text: "ฉันมีอาการแพ้ยา (หรือโรคประจำตัว) ครับ/ค่ะ", pronunciation: "찬 미 아깐 패 야 (르 록 쁘라짬 뚜어) 크랍/카." },
        "vi-VN": { text: "Tôi bị dị ứng thuốc (hoặc có bệnh nền).", pronunciation: "또이 비 지 응 투옥 (혹 꼬 베잉 넨)." },
        "zh-TW": { text: "我有藥物過敏（或慢性病）。", pronunciation: "워 요우 야오우 궈민 (훠 만싱빙)." },
        "en-US": { text: "I have a medication allergy / medical condition.", pronunciation: "아이 해브 어 메디케이션 알러지 / 메디컬 컨디션." },
      },
    },
  ],
  pharmacy: [
    {
      ko: "해열제와 진통제를 찾고 있습니다.",
      en: "I am looking for fever reducer and pain reliever.",
      translations: {
        "ja-JP": { text: "解熱剤と鎮痛剤を探しています。", pronunciation: "게네츠자이토 친츠자이오 사가시테 이마스." },
        "th-TH": { text: "ต้องการยาลดไข้และยาแก้ปวดครับ/ค่ะ", pronunciation: "똥깐 야 롯 카이 래 야 깨 뿌왇 크랍/카." },
        "vi-VN": { text: "Tôi cần mua thuốc hạ sốt và thuốc giảm đau.", pronunciation: "또이 껀 무어 투옥 하 솟 바 투옥 잠 다우." },
        "zh-TW": { text: "我想買退燒藥和止痛藥。", pronunciation: "워 샹 마이 투이샤오야오 허 즈통야오." },
        "en-US": { text: "I need fever reducer and pain reliever medicine.", pronunciation: "아이 니드 피버 리듀서 앤 페인 릴리버 메디신." },
      },
    },
    {
      ko: "설사와 복통(물갈이)에 먹는 약을 주세요.",
      en: "Please give me medicine for diarrhea and stomachache.",
      translations: {
        "ja-JP": { text: "下痢と腹痛に効く薬をください。", pronunciation: "게리토 후쿠츠니 키쿠 쿠스리오 쿠다사이." },
        "th-TH": { text: "ขอยาแก้ท้องเสียและปวดท้องครับ/ค่ะ", pronunciation: "커 야 깨 텅 시아 래 뿌왇 텅 크랍/카." },
        "vi-VN": { text: "Cho tôi thuốc trị tiêu chảy và đau bụng.", pronunciation: "쪼 또이 투옥 찌 띠에우 짜이 바 다우 붕." },
        "zh-TW": { text: "請給我治腹瀉和肚子痛的藥。", pronunciation: "칭 게이 워 즈 푸시에 허 두즈통 더 야오." },
        "en-US": { text: "Please give me medicine for diarrhea and stomach cramps.", pronunciation: "플리즈 기브 미 메디신 포 다이어리아 앤 스토맥 크램프스." },
      },
    },
    {
      ko: "상처 소독약과 방수 밴드(반창고)가 필요합니다.",
      en: "I need antiseptic and waterproof bandages.",
      translations: {
        "ja-JP": { text: "消毒液と防水絆創膏が必要です。", pronunciation: "쇼도쿠에키토 보스이 반소코가 히츠요데스." },
        "th-TH": { text: "ต้องการน้ำยาล้างแผลและพลาสเตอร์กันน้ำครับ/ค่ะ", pronunciation: "똥깐 남야 랑 플애 래 플라스떠 깐 남 크랍/카." },
        "vi-VN": { text: "Tôi cần thuốc sát trùng và băng cá nhân chống nước.", pronunciation: "또이 껀 투옥 쌋 쭝 바 방 까 년 쫑 느억." },
        "zh-TW": { text: "我需要傷口消毒藥水和防水OK繃。", pronunciation: "워 쉬야오 샹커우 샤오두 야오쉐이 허 팡쉐이 오케이벙." },
        "en-US": { text: "I need wound antiseptic and waterproof bandages.", pronunciation: "아이 니드 운드 앤티셉틱 앤 워터프루프 밴디지스." },
      },
    },
    {
      ko: "어린이용(또는 임산부 복용 가능) 약으로 주세요.",
      en: "Please give me medicine safe for children / pregnancy.",
      translations: {
        "ja-JP": { text: "子供用（または妊婦でも飲める）薬をください。", pronunciation: "코도모요(마타와 닌푸데모 노메루) 쿠스리오 쿠다사이." },
        "th-TH": { text: "ขอยาสำหรับเด็ก (หรือที่คนท้องทานได้) ครับ/ค่ะ", pronunciation: "커 야 쌈랍 덱 (르 티 콘 텅 탄 다이) 크랍/카." },
        "vi-VN": { text: "Cho tôi loại thuốc dùng cho trẻ em (hoặc phụ nữ mang thai).", pronunciation: "쪼 또이 로아이 투옥 중 쪼 째 엠 (혹 푸 느 망 타이)." },
        "zh-TW": { text: "請給我兒童用（或孕婦可服用）的藥。", pronunciation: "칭 게이 워 얼통용 (훠 윈푸 커 푸용) 더 야오." },
        "en-US": { text: "Please give me medicine safe for children / pregnant women.", pronunciation: "플리즈 기브 미 메디신 세이프 포 칠드런 / 프레그넌트 위민." },
      },
    },
  ],
  help: [
    {
      ko: "가장 가까운 경찰서나 병원이 어디인가요?",
      en: "Where is the nearest police station or hospital?",
      translations: {
        "ja-JP": { text: "一番近い警察署か病院はどこですか？", pronunciation: "이치방 치카이 케이사츠쇼카 뵤잉와 도코데스카?" },
        "th-TH": { text: "สถานีตำรวจหรือโรงพยาบาลที่ใกล้ที่สุดอยู่ที่ไหนครับ/ค่ะ?", pronunciation: "싸타니 땀루왇 르 롱파야반 티 끌라이 티쑫 유 티 나이 크랍/카?" },
        "vi-VN": { text: "Đồn công an hoặc bệnh viện gần nhất ở đâu ạ?", pronunciation: "돈 꽁 안 혹 베잉 비엔 건 녓 어 더우 아?" },
        "zh-TW": { text: "請問最近的警察局或醫院在哪裡？", pronunciation: "칭원 쭈이진 더 징차쥐 훠 이위엔 짜이 날리?" },
        "en-US": { text: "Where is the nearest police station or hospital?", pronunciation: "웨어 이즈 더 니어리스트 폴리스 스테이션 오어 호스피털?" },
      },
    },
    {
      ko: "휴대폰을 잃어버렸습니다. 와이파이(또는 전화)를 잠깐 빌릴 수 있을까요?",
      en: "I lost my phone. May I borrow Wi-Fi or make a quick call?",
      translations: {
        "ja-JP": { text: "スマホをなくしました。Wi-Fiか電話を少し借りられますか？", pronunciation: "스마호오 나쿠시마시타. 와이파이카 덴와오 스코시 카리라레마스카?" },
        "th-TH": { text: "โทรศัพท์หายครับ/ค่ะ ขอยืม Wi-Fi หรือโทรศัพท์โทรด่วนหน่อยได้ไหม?", pronunciation: "토라쌉 하이 크랍/카. 커 윰 와이파이 르 토라쌉 토 두언 너이 다이 마이?" },
        "vi-VN": { text: "Tôi bị mất điện thoại. Tôi có thể mượn Wi-Fi hoặc gọi nhờ một cuộc không?", pronunciation: "또이 비 맛 디엔 토아이. 또이 꼬 테 므언 와이파이 혹 거이 녀 못 꾸옥 콩?" },
        "zh-TW": { text: "我的手機不見了，可以借我一下Wi-Fi或打通電話嗎？", pronunciation: "워더 쇼우지 부지엔러, 커이 지에 워 이샤 와이파이 훠 다통 디엔화 마?" },
        "en-US": { text: "I lost my phone. Could I borrow Wi-Fi or make an urgent call?", pronunciation: "아이 로스트 마이 폰. 쿠드 아이 바로우 와이파이 오어 메이크 언 어전트 콜?" },
      },
    },
    {
      ko: "이 주소(호텔)로 가 주세요. 미터기를 켜 주세요.",
      en: "Please take me to this address. Please use the meter.",
      translations: {
        "ja-JP": { text: "この住所までお願いします。メーターを使ってください。", pronunciation: "코노 주쇼마데 오네가이시마스. 메타오 츠캇테 쿠다사이." },
        "th-TH": { text: "ไปที่อยู่นี้ครับ/ค่ะ กรุณากดมิเตอร์ด้วยนะครับ/คะ", pronunciation: "빠이 티 유 니 크랍/카. 까루나 꼳 미떠 두어이 나 크랍/카." },
        "vi-VN": { text: "Cho tôi đến địa chỉ này. Vui lòng bật đồng hồ tính tiền.", pronunciation: "쪼 또이 덴 디아 찌 너이. 부이 롱 벗 동 호 띤 띠엔." },
        "zh-TW": { text: "請載我到這個地址，請跳錶計費。", pronunciation: "칭 짜이 워 다오 저거 띠즈, 칭 탸오뱌오 지페이." },
        "en-US": { text: "Please take me to this address, and please use the meter.", pronunciation: "플리즈 테이크 미 투 디스 어드레스, 앤 플리즈 유즈 더 미터." },
      },
    },
  ],
};

type EmergencyPhraseCardProps = {
  language: string;
};

/** 현지 병원·경찰·약국에서 큰 글씨 전체화면으로 보여주고 음성(TTS)으로 읽어주는 긴급 소통 카드입니다. */
export function EmergencyPhraseCard({ language }: EmergencyPhraseCardProps) {
  const isKo = language === "ko";
  const [targetLang, setTargetLang] = useState<LangCode>("ja-JP");
  const [category, setCategory] = useState<CategoryId>("police");
  const [speakingIdx, setSpeakingIdx] = useState<number | null>(null);
  const [fullscreenText, setFullscreenText] = useState<{ local: string; meaning: string } | null>(null);
  const [notice, setNotice] = useState<string>("");

  const speak = (text: string, idx: number) => {
    setNotice("");
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      setNotice(
        isKo
          ? "이 브라우저는 음성 읽기를 지원하지 않습니다. '전체화면 크게 보기'로 그대로 보여주세요."
          : "Voice playback is not supported here. Use Fullscreen mode to show the text.",
      );
      return;
    }

    const synth = window.speechSynthesis;
    synth.cancel();

    const voices = synth.getVoices();
    const langPrefix = targetLang.split("-")[0].toLowerCase();
    const matchedVoice =
      voices.find((v) => v.lang.toLowerCase() === targetLang.toLowerCase()) ??
      voices.find((v) => v.lang.toLowerCase().startsWith(langPrefix));

    if (voices.length > 0 && !matchedVoice) {
      setNotice(
        isKo
          ? "현재 기기에 이 언어의 음성팩이 설치되어 있지 않습니다. '전체화면 크게 보기'로 화면을 그대로 보여주세요."
          : "No voice pack for this language on this device. Use Fullscreen mode instead.",
      );
      return;
    }

    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = targetLang;
    if (matchedVoice) utter.voice = matchedVoice;
    utter.rate = 0.92;
    utter.onstart = () => setSpeakingIdx(idx);
    utter.onend = () => setSpeakingIdx(null);
    utter.onerror = () => {
      setSpeakingIdx(null);
      setNotice(
        isKo
          ? "음성 재생에 실패했습니다. 기기 음량을 확인하거나 '전체화면 크게 보기'를 사용해 주세요."
          : "Audio playback failed. Check device volume or use Fullscreen mode.",
      );
    };
    synth.speak(utter);
  };

  return (
    <div className="space-y-6 rounded-3xl bg-white p-6 shadow-sm sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {(
            [
              { id: "police", ko: "🚓 경찰·분실 신고 (4)", en: "🚓 Police & Lost ID" },
              { id: "hospital", ko: "🏥 병원·응급실 (4)", en: "🏥 Hospital & ER" },
              { id: "pharmacy", ko: "💊 약국·증상 (4)", en: "💊 Pharmacy" },
              { id: "help", ko: "🆘 도움·택시·전화 (3)", en: "🆘 Help & Taxi" },
            ] as const
          ).map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => {
                setCategory(c.id);
                setNotice("");
              }}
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
              onClick={() => {
                setTargetLang(l.code);
                setNotice("");
              }}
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

      {notice && (
        <p className="rounded-xl bg-[#fff7ed] px-4 py-3 text-xs font-bold text-[#9a3412]">
          {notice}
        </p>
      )}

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
              <div className="mt-4 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => speak(t.text, idx)}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#0f766e] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#0d5f59]"
                >
                  {speakingIdx === idx
                    ? isKo
                      ? "🔊 재생 중..."
                      : "🔊 Speaking..."
                    : isKo
                      ? "🔊 현지 음성으로 읽어주기"
                      : "🔊 Speak Aloud"}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setFullscreenText({
                      local: t.text,
                      meaning: isKo ? item.ko : item.en,
                    })
                  }
                  className="inline-flex items-center gap-1.5 rounded-xl border border-black/15 bg-white px-4 py-2 text-xs font-bold text-[#10221d] hover:bg-[#f1f5ef]"
                >
                  ⛶ {isKo ? "전체화면 크게 보기" : "Show Fullscreen"}
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* 현지인에게 바로 보여주기용 전체화면 모달 */}
      {fullscreenText && (
        <div
          onClick={() => setFullscreenText(null)}
          className="fixed inset-0 z-50 flex cursor-pointer flex-col items-center justify-center bg-[#0b1f1c] p-6 text-center text-white"
        >
          <p className="max-w-4xl text-balance text-3xl font-black leading-snug sm:text-5xl md:text-6xl">
            {fullscreenText.local}
          </p>
          <p className="mt-8 max-w-2xl text-base font-medium text-[#c8f169] sm:text-lg">
            {fullscreenText.meaning}
          </p>
          <span className="mt-10 rounded-full bg-white/15 px-5 py-2 text-xs font-bold text-white/80">
            {isKo ? "화면을 터치하면 닫힙니다" : "Tap anywhere to close"}
          </span>
        </div>
      )}
    </div>
  );
}
