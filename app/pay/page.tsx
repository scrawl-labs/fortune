import type { Metadata } from "next";
import { PayReturn } from "@/components/PayReturn";

export const metadata: Metadata = { title: "결제 확인 | 무슨 일 있어?", robots: { index: false }, referrer: "no-referrer" };

/** 토스 결제창에서 돌아오는 곳 */
export default function Page() {
  return <main className="stage"><PayReturn /></main>;
}
