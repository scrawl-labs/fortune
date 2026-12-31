"use client";

import { useEffect, useState } from "react";
import type { Gender, Who } from "@/lib/types";
import { nameOf } from "@/lib/persona";
import { Bust } from "./Face";

/** 번갈아 하는 말. 실제 진행률은 아니라서 몇 퍼센트 같은 말은 하지 않는다 */
const TALK: { who: Who; text: string }[] = [
  { who: "nuna", text: "네 고민 한 번 더 읽고 있어" },
  { who: "chingu", text: "사주는 다 펼쳐 놨어" },
  { who: "nuna", text: "하고 싶은 말이 많네" },
  { who: "chingu", text: "대충 쓰면 티 나. 좀만 기다려" },
];

/** 팻말에 적는 글씨. 한 줄씩 그어졌다가 처음부터 다시 쓴다 */
const LINES = [
  "M4 14c7-9 11 7 17-1s9-8 14 1 10 5 15-2 9-6 14 1 10 6 16-1 10-7 16 0 9 6 15 0 11-6 17 0 9 5 14-1 12-5 18 1 10 4 16-1",
  "M4 42c6-8 12 6 18-1s8-7 15 1 9 5 14-1 11-7 17 0 8 6 15 0 10-7 16 0 11 5 16-1 9-5 15 1 12 4 19-1 8-5 14 0",
  "M4 70c8-9 10 7 17-1s10-6 15 1 9 4 15-1 9-7 16 0 10 6 15-1 12-6 17 1",
];

/** 풀이 첫 장을 기다리는 화면. 마지막 "오늘의 결론"에서 들고 나올 팻말에 둘이 풀이를 적고 있다 */
export function Writing({ names, gender }: { names: [string, string]; gender: Gender }) {
  const [i, setI] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setI((n) => (n + 1) % TALK.length), 3600);
    return () => clearInterval(id);
  }, []);
  const { who, text } = TALK[i];

  return (
    <section className="flex h-full flex-col items-center justify-center bg-sun px-6 pb-10">
      <div className={`flex h-[76px] w-full max-w-[330px] items-end pb-3 ${who === "nuna" ? "justify-start" : "justify-end"}`} aria-live="off">
        <p key={i} className={`relative animate-pop rounded-[18px] bg-white px-4 py-2.5 text-[16px] font-medium ${who === "nuna" ? "origin-bottom-left" : "origin-bottom-right"}`}>
          {text}
          <svg viewBox="0 0 16 10" className={`absolute -bottom-[9px] w-4 ${who === "nuna" ? "left-[58px]" : "right-[58px] -scale-x-100"}`} aria-hidden="true"><path d="M0 0h16C12 2 8 5 5 10 5 6 3 2 0 0Z" fill="#fff" /></svg>
        </p>
      </div>
      <div className="-mb-[34px] flex justify-center gap-4">
        <Bust who="nuna" className={`w-[150px] origin-bottom ${who === "nuna" ? "animate-nod" : ""}`} />
        <Bust who="chingu" className={`w-[150px] origin-bottom ${who === "chingu" ? "animate-nod" : ""}`} />
      </div>
      <div className="relative w-full max-w-[330px] -rotate-1 rounded-[20px] border-[2.5px] border-ink bg-white px-6 pt-5 pb-6">
        <p className="truncate font-display text-[25px] leading-tight font-bold">{names.join(", ")}</p>
        <svg viewBox="0 0 184 84" className="mt-3 w-full" fill="none" stroke="#1c1f25" strokeWidth="2.6" strokeLinecap="round" aria-hidden="true">
          {LINES.map((d, n) => <path key={n} d={d} pathLength="1" strokeDasharray="1 1.1" className="animate-write" style={{ animationName: `write-${n + 1}` }} />)}
        </svg>
      </div>
      <p role="status" className="mt-7 text-center text-[17px] font-bold">{nameOf("nuna", gender)}랑 {nameOf("chingu", gender)}이 풀이 쓰는 중</p>
      <p className="mt-1 text-[14px]">첫 장은 10초쯤 걸려요</p>
    </section>
  );
}
