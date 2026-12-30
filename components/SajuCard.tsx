import type { Element, Saju } from "@/lib/types";

/** 오행 색. 글자색은 모두 배경과 4.5:1 이상 */
const COLOR: Record<Element, string> = {
  목: "bg-[#2f6b52] text-white",
  화: "bg-[#c0402f] text-white",
  토: "bg-[#ecc06d] text-[#1c1f25]",
  금: "bg-[#dde2e9] text-[#1c1f25]",
  수: "bg-[#1f3f68] text-white",
};

export function SajuCard({ saju, title }: { saju: Saju; title: string }) {
  const elements = Object.keys(saju.counts) as Element[];
  return (
    <div className="w-[292px] max-w-full rounded-[24px] rounded-bl-md border border-line bg-white p-4 text-ink shadow-[0_14px_30px_-16px_#1f3f6859]">
      <p className="mb-3.5 flex items-baseline justify-between">
        <strong className="text-[18px] tracking-[-0.02em]">{title}</strong>
        <span className="text-[13px] text-soft">{saju.dayPillar}일주</span>
      </p>
      <div className="grid grid-cols-4 gap-2 text-center">
        {saju.pillars.map((p, col) => {
          const day = p.label === "일주";
          return (
            <div key={p.label}>
              <p className={`mb-1.5 text-[13px] ${day ? "font-bold" : "text-soft"}`}>{p.label}</p>
              {[0, 1].map((i) => (
                <p
                  key={i}
                  style={{ animationDelay: `${0.15 + col * 0.12 + i * 0.06}s` }}
                  className={`grid h-[56px] animate-flip place-items-center font-hanja text-[27px] leading-none font-bold ${i ? "rounded-b-[14px]" : "mb-0.5 rounded-t-[14px]"} ${p.elements ? COLOR[p.elements[i]] : "bg-paper text-[#a3a9b3]"}`}
                >
                  {p.hanja?.[i] ?? "?"}
                </p>
              ))}
              <p className={`mt-1.5 text-[13px] ${day ? "font-bold" : "text-soft"}`}>{p.korean ?? "모름"}</p>
            </div>
          );
        })}
      </div>
      <div aria-hidden="true" className="mt-4 flex h-2 origin-left animate-grow gap-0.5 overflow-hidden rounded-full [animation-delay:.7s]">
        {elements.map((e) => saju.counts[e] > 0 && <span key={e} style={{ flexGrow: saju.counts[e] }} className={COLOR[e]} />)}
      </div>
      <p className="mt-2 flex justify-between text-[13px]">
        {elements.map((e) => (
          <span key={e} className={`flex items-center gap-1 ${e === saju.strongest ? "font-bold" : "text-soft"}`}>
            <i className={`size-2 rounded-full ${COLOR[e]}`} />{e} {saju.counts[e]}
          </span>
        ))}
      </p>
    </div>
  );
}
