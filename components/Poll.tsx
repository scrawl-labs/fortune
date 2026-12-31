"use client";

import { useEffect, useState } from "react";
import type { Api, Gender, Vote } from "@/lib/types";
import { nameOf } from "@/lib/persona";
import { Bust } from "./Face";

const KEY = "yeonae:vote";
const THANKS: Record<Vote, { title: string; text: string }> = {
  yes: { title: "고마워요!", text: "1:1 얘기는 아직 준비 중이에요. 들을 사람이 있는지 물어본 거라 결제되지 않아요." },
  no: { title: "솔직하게 말해줘서 고마워요", text: "더 들어보고 싶은 얘기가 되게 다듬어 볼게요." },
};

/** 1:1 풀이를 열기 전에 이 값이면 들을지 묻는다. 결제는 없고 누른 수만 센다 */
export function Poll({ api, gender, price }: { api: Api; gender: Gender; price: number }) {
  const [vote, setVote] = useState<Vote | null>(null);
  // 한 번 답한 브라우저에는 다시 묻지 않는다
  useEffect(() => {
    try {
      const before = localStorage.getItem(KEY);
      if (before === "yes" || before === "no") setVote(before);
    } catch { /* 저장이 막혀 있으면 그냥 다시 묻는다 */ }
  }, []);

  const answer = (next: Vote) => {
    setVote(next);
    // 못 세어도 손님에게는 달라질 게 없어서 알리지 않는다. 그때는 다음에 다시 묻는다
    api.vote?.(next).then(() => localStorage.setItem(KEY, next)).catch(() => {});
  };

  return (
    <figure className="mt-9 animate-rise overflow-hidden rounded-[28px] bg-sun px-4 pt-5 pb-4 text-center">
      <div className="-mb-[30px] flex justify-center gap-3">
        <Bust who="nuna" className="w-[132px]" />
        <Bust who="chingu" className="w-[132px]" />
      </div>
      <figcaption aria-live="polite" className="relative rounded-[20px] border-[2.5px] border-ink bg-white px-5 py-5">
        {vote ? (
          <>
            <h2 className="text-[20px] leading-[1.35] font-bold tracking-[-0.02em] text-balance break-keep">{THANKS[vote].title}</h2>
            <p className="mt-2 text-[15px] text-balance break-keep text-soft">{THANKS[vote].text}</p>
          </>
        ) : (
          <>
            <h2 className="text-[20px] leading-[1.35] font-bold tracking-[-0.02em] text-balance break-keep">1:1 얘기,<br />{price.toLocaleString("ko-KR")}원이면 들을래?</h2>
            <p className="mt-2 text-[15px] text-balance break-keep text-soft">{nameOf("nuna", gender)}와 {nameOf("chingu", gender)}이 네 마음까지 더 자세히 들여다봐 줄 거예요.</p>
            <div className="mt-4 grid grid-cols-2 gap-2.5">
              <button onClick={() => answer("no")} className="h-[52px] rounded-2xl border-2 border-ink bg-white text-[17px] font-bold transition-transform active:scale-[.98]">아니</button>
              <button onClick={() => answer("yes")} className="h-[52px] rounded-2xl border-2 border-ink bg-ink text-[17px] font-bold text-white transition-transform active:scale-[.98]">들을래</button>
            </div>
          </>
        )}
      </figcaption>
    </figure>
  );
}
