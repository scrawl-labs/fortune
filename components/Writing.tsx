"use client";

import { useEffect, useState } from "react";
import type { Gender, Who } from "@/lib/types";
import { nameOf } from "@/lib/persona";
import { Bust } from "./Face";

/** 번갈아 하는 말. 실제 진행률은 아니라서 몇 퍼센트 같은 말은 하지 않는다 */
const TALK: { who: Who; text: string }[] = [
  { who: "nuna", text: "고민 다시 읽는 중" },
  { who: "chingu", text: "사주 펼쳐 놨어" },
  { who: "nuna", text: "할 말이 많네" },
  { who: "chingu", text: "좀만 기다려" },
];

/** 팻말에 적는 글씨. 한 줄씩 그어졌다가 처음부터 다시 쓴다 */
const LINES = [
  "M4 14c7-9 11 7 17-1s9-8 14 1 10 5 15-2 9-6 14 1 10 6 16-1 10-7 16 0 9 6 15 0 11-6 17 0 9 5 14-1 12-5 18 1 10 4 16-1",
  "M4 42c6-8 12 6 18-1s8-7 15 1 9 5 14-1 11-7 17 0 8 6 15 0 10-7 16 0 11 5 16-1 9-5 15 1 12 4 19-1 8-5 14 0",
  "M4 70c8-9 10 7 17-1s10-6 15 1 9 4 15-1 9-7 16 0 10 6 15-1 12-6 17 1",
];

/** 결제를 확인하거나 풀이 첫 장을 기다리는 화면. 마지막 "오늘의 결론"에서 들고 나올 팻말에 둘이 풀이를 적고 있다 */
export function Writing({ names, gender = "M", title, sub = "첫 장은 10초쯤 걸려요" }: { names?: string[]; gender?: Gender; title?: string; sub?: string }) {
  const [i, setI] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setI((n) => (n + 1) % TALK.length), 3600);
    return () => clearInterval(id);
  }, []);
  const { who, text } = TALK[i];

  return (
    <section className="flex h-full flex-col items-center justify-center bg-sun px-6 pb-10">
      {/* 말풍선 대신 낙서처럼 머리 위에 손글씨로 적고 선 하나로 잇는다 */}
      <div key={i} aria-hidden="true" className={`flex h-[74px] w-full max-w-[316px] animate-rise flex-col justify-end ${who === "nuna" ? "items-start" : "items-end"}`}>
        <p className={`text-[23px] leading-none font-bold tracking-[-0.03em] ${who === "nuna" ? "-rotate-3" : "rotate-2"}`}>{text}</p>
        <svg viewBox="0 0 24 20" className={`mt-1.5 mb-1 h-5 w-6 ${who === "nuna" ? "ml-[42px]" : "mr-[52px] -scale-x-100"}`} fill="none" stroke="#1c1f25" strokeWidth="2.8" strokeLinecap="round"><path d="M4 2c2 7 6 11 13 15" /></svg>
      </div>
      <div className="-mb-[34px] flex justify-center gap-4">
        <Bust who="nuna" className={`w-[150px] origin-bottom ${who === "nuna" ? "animate-nod" : ""}`} />
        <Bust who="chingu" className={`w-[150px] origin-bottom ${who === "chingu" ? "animate-nod" : ""}`} />
      </div>
      <div className="relative w-full max-w-[330px] -rotate-1 rounded-[20px] border-[2.5px] border-ink bg-white px-6 pt-5 pb-6">
        <p className="truncate text-[21px] leading-tight font-bold tracking-[-0.03em]">{names?.join(", ") || "1:1 사주 풀이"}</p>
        <svg viewBox="0 0 184 84" className="mt-3 w-full" fill="none" stroke="#1c1f25" strokeWidth="2.6" strokeLinecap="round" aria-hidden="true">
          {LINES.map((d, n) => <path key={n} d={d} pathLength="1" strokeDasharray="1 1.1" className="animate-write" style={{ animationName: `write-${n + 1}` }} />)}
        </svg>
      </div>
      <p role="status" className="mt-7 text-center text-[17px] font-bold">{title ?? `${nameOf("nuna", gender)}랑 ${nameOf("chingu", gender)}이 풀이 쓰는 중`}</p>
      <p className="mt-1 text-[14px]">{sub}</p>
    </section>
  );
}
