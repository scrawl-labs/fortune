import type { Metadata } from "next";
import { SavedReading } from "@/components/SavedReading";

export const metadata: Metadata = { title: "내 풀이 | 무슨 일 있어?", robots: { index: false }, referrer: "no-referrer" };

/** 개인 링크 /r#열람권. # 뒤는 서버로 가지 않는다 */
export default function Page() {
  return <main className="stage"><SavedReading /></main>;
}
