import type { Metadata, Viewport } from "next";
import "./globals.css";

/** 카톡 같은 데서 링크 미리보기 그림을 가져갈 주소. 도메인을 바꾸면 여기도 바꾼다 */
const SITE = "https://saju.early-evening.com";

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title: "무슨 일 있어? | 연애 사주 상담소",
  description: "내 편 하나, 냉철한 판단 하나. 사주로 보는 연애 고민 단톡방",
  openGraph: { type: "website", siteName: "무슨 일 있어?", locale: "ko_KR" },
};
export const viewport: Viewport = { width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko">
      <head>
        {/* 사주 카드에 쓰는 한자 22자만 받는다 */}
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Noto+Serif+KR:wght@700&display=swap&text=%E7%94%B2%E4%B9%99%E4%B8%99%E4%B8%81%E6%88%8A%E5%B7%B1%E5%BA%9A%E8%BE%9B%E5%A3%AC%E7%99%B8%E5%AD%90%E4%B8%91%E5%AF%85%E5%8D%AF%E8%BE%B0%E5%B7%B3%E5%8D%88%E6%9C%AA%E7%94%B3%E9%85%89%E6%88%8C%E4%BA%A5" />
        <link
          rel="stylesheet"
          href="https://cdn.jsdelivr.net/npm/pretendard@1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
