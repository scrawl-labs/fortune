import type { Element, Saju } from "@/lib/types";

/** 오행 색. 글자색은 모두 배경과 4.5:1 이상 */
const COLOR: Record<Element, string> = {
  목: "bg-[#2f6b45] text-white",
  화: "bg-[#c0322b] text-white",
  토: "bg-[#f0bd4f] text-[#1c1f25]",
  금: "bg-[#e9e5e2] text-[#1c1f25]",
  수: "bg-[#25364f] text-white",
};

export function SajuCard({ saju, title }: { saju: Saju; title: string }) {
  return (
    <div className="w-[260px] max-w-full rounded-[20px] rounded-bl-md bg-paper p-4 text-ink">
      <p className="mb-2 font-bold">{title}</p>
      <div className="grid grid-cols-4 gap-1.5 text-center">
        {saju.pillars.map((p) => (
          <div key={p.label} className={p.label === "일주" ? "font-bold" : ""}>
            <p className="mb-1 text-[13px]">{p.label}</p>
            {[0, 1].map((i) => (
              <p
                key={i}
                className={`mb-1 grid h-12 place-items-center rounded-lg font-serif text-2xl ${p.elements ? COLOR[p.elements[i]] : "border border-dashed border-line text-soft"}`}
              >
                {p.hanja?.[i] ?? "?"}
              </p>
            ))}
            <p className="text-[13px]">{p.korean ?? "모름"}</p>
          </div>
        ))}
      </div>
      <p className="mt-2 flex justify-between border-t border-line pt-2 text-sm">
        {(Object.keys(saju.counts) as Element[]).map((e) => (
          <span key={e} className={e === saju.strongest ? "font-bold" : "text-soft"}>{e} {saju.counts[e]}</span>
        ))}
      </p>
    </div>
  );
}
