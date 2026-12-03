import type { Metadata } from "next";
import { Inter, Noto_Sans_KR } from "next/font/google";
import { GoogleAnalytics } from "@/components/analytics/GoogleAnalytics";
import { buildSiteMetadata } from "@/lib/seo";
import { siteConfig } from "@/lib/site-config";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const notoSansKr = Noto_Sans_KR({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-noto-sans-kr",
  display: "swap",
});

/** 루트 레이아웃 — HTML shell, 글 "#globals.css", Google AdSense 및 GA4 연동 */
export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko" className={`${inter.variable} ${notoSansKr.variable} h-full`}>
      <head>
        <script
          async
          src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${siteConfig.adsenseClientId}`}
          crossOrigin="anonymous"
        />
      </head>
      <body className="site-shell min-h-full flex flex-col font-sans text-[#10221d] antialiased">
        {children}
        <GoogleAnalytics />
      </body>
    </html>
  );
}

export const metadata: Metadata = {
  ...buildSiteMetadata(),
  verification: {
    google: siteConfig.googleSiteVerification,
    other: {
      "naver-site-verification": siteConfig.naverSiteVerification,
      "msvalidate.01": siteConfig.bingSiteVerification,
    },
  },
  other: {
    "google-adsense-account": siteConfig.adsenseClientId,
  },
};
