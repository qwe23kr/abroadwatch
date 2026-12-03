import type { IncidentType } from "./site-config";
import type { TravelerProfile } from "./traveler-profiles";

/**
 * 애드센스 심사 및 검색 품질 집중을 위해 현재 색인을 허용하는 여행자 프로필 목록.
 * 다국어 대량 자동생성 페이지는 사이트 전체 품질(Site-wide quality)에 악영향을 주므로
 * 한국어(`/kr`) 핵심 콘텐츠가 검색·심사에 안착한 뒤 언어별로 순차 개방합니다.
 */
export const adsenseReadyTravelerCodes = ["kr"] as const;

export type AdsenseReadyTravelerCode = (typeof adsenseReadyTravelerCodes)[number];

/**
 * 1차 애드센스 승인·구글 색인 집중 대상 핵심 가이드 목록 (`country/city/incident`).
 * 검색 수요와 실제 기관 정보가 검증된 페이지만 사이트맵과 색인에 포함하고,
 * 나머지 페이지는 보강 완료 전까지 `noindex, follow`로 안전하게 유지합니다.
 */
export const indexableKoreanGuideKeys = new Set<string>([
  // 일본 — 도쿄·오사카·삿포로·후쿠오카·교토
  "japan/tokyo/hospital",
  "japan/tokyo/lost-passport",
  "japan/tokyo/lost-phone",
  "japan/tokyo/lost-wallet",
  "japan/tokyo/police-report",
  "japan/tokyo/scam",
  "japan/osaka/hospital",
  "japan/osaka/lost-passport",
  "japan/osaka/lost-phone",
  "japan/osaka/lost-wallet",
  "japan/osaka/police-report",
  "japan/sapporo/hospital",
  "japan/sapporo/lost-passport",
  "japan/sapporo/lost-phone",
  "japan/fukuoka/hospital",
  "japan/fukuoka/lost-passport",
  "japan/fukuoka/lost-phone",
  "japan/kyoto/hospital",
  "japan/kyoto/lost-passport",
  // 대만 — 타이베이·타이중
  "taiwan/taipei/hospital",
  "taiwan/taipei/lost-passport",
  "taiwan/taipei/lost-phone",
  "taiwan/taipei/lost-wallet",
  "taiwan/taipei/police-report",
  "taiwan/taichung/hospital",
  // 태국 — 방콕·파타야·푸켓
  "thailand/bangkok/hospital",
  "thailand/bangkok/lost-passport",
  "thailand/bangkok/lost-phone",
  "thailand/bangkok/scam",
  "thailand/pattaya/hospital",
  "thailand/phuket/hospital",
  // 베트남 — 다낭·호치민·하노이
  "vietnam/danang/hospital",
  "vietnam/danang/lost-passport",
  "vietnam/ho-chi-minh-city/hospital",
  "vietnam/ho-chi-minh-city/lost-passport",
  "vietnam/hanoi/lost-passport",
  // 필리핀 — 마닐라·세부
  "philippines/manila/lost-passport",
  "philippines/manila/hospital",
  "philippines/cebu/lost-passport",
  "philippines/cebu/hospital",
]);

/** 색인 허용 대상 도시 목록 (`country/city`) */
export const indexableKoreanCityKeys = new Set<string>(
  Array.from(indexableKoreanGuideKeys, (key) => {
    const [country, city] = key.split("/");
    return `${country}/${city}`;
  }),
);

/** 국적 코드가 애드센스·색인 준비 완료 상태인지 확인 */
export function isAdsenseReadyTravelerCode(
  code: string,
): code is AdsenseReadyTravelerCode {
  return adsenseReadyTravelerCodes.includes(code as AdsenseReadyTravelerCode);
}

/** 여행자 프로필이 애드센스·색인 준비 완료 상태인지 확인 */
export function isAdsenseReadyTravelerProfile(profile: TravelerProfile) {
  return isAdsenseReadyTravelerCode(profile.code);
}

/** 특정 도시 허브 페이지가 색인 대상인지 확인 */
export function isAdsenseReadyCity(
  travelerCode: string,
  country: string,
  city: string,
): boolean {
  if (!isAdsenseReadyTravelerCode(travelerCode)) return false;
  return indexableKoreanCityKeys.has(`${country}/${city}`);
}

/** 특정 가이드 상세 페이지가 색인 대상인지 확인 */
export function isAdsenseReadyGuide(
  travelerCode: string,
  country: string,
  city: string,
  incident: IncidentType,
): boolean {
  if (!isAdsenseReadyTravelerCode(travelerCode)) return false;
  return indexableKoreanGuideKeys.has(`${country}/${city}/${incident}`);
}
