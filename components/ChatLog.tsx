"use client";

import { useEffect, useRef, useState } from "react";
import type { ChatMessage, Gender, Who } from "@/lib/types";
import { nameOf } from "@/lib/persona";
import { Face } from "./Face";
import { CompareCard } from "./CompareCard";
import { SajuCard } from "./SajuCard";

/** 메시지를 한 개씩 올린다. 화면을 누르면 끝까지 바로 보여준다 */
export function useReveal(messages: ChatMessage[], replay = true) {
  const [count, setCount] = useState(replay ? 0 : Infinity);
  const shown = Math.min(count, messages.length);
  const done = shown >= messages.length;
  const next = done ? null : messages[shown];
  // 풀이를 쓰는 동안 messages가 자꾸 새로 온다. messages를 보고 있으면 그때마다 처음부터 다시 기다리게 된다
  const wait = !next ? 0 : next.from === "me" ? 250 : "text" in next ? Math.min(700 + next.text.length * 22, 2200) : 900;

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) setCount(Infinity);
  }, []);
  useEffect(() => {
    if (!wait) return;
    const id = setTimeout(() => setCount(shown + 1), wait);
    return () => clearTimeout(id);
  }, [shown, wait]);

  return {
    visible: messages.slice(0, shown),
    typing: next && "text" in next && next.from !== "me" ? next.from : null,
    done,
    skip: () => setCount(messages.length),
    skipAll: () => setCount(Infinity),
  };
}

export function ChatHeader({ title, sub, faces, onBack }: { title: string; sub: string; faces: Who[]; onBack: () => void }) {
  return (
    <header className="flex shrink-0 items-center gap-2 border-b border-line/70 px-2 py-2.5">
      <button onClick={onBack} aria-label="뒤로" className="grid size-11 place-items-center rounded-full">
        <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
          <path d="M15 5l-7 7 7 7" />
        </svg>
      </button>
      <div className="min-w-0 flex-1">
        <h1 className="text-[18px] font-bold leading-tight tracking-[-0.02em]">{title}</h1>
        <p className="text-[13px] text-soft">{sub}</p>
      </div>
      <div className="flex -space-x-2.5 pr-2">
        {faces.map((w) => <Face key={w} who={w} className="size-10 rounded-full ring-2 ring-wall" />)}
      </div>
    </header>
  );
}

export function ChatLog({ messages, typing, gender, follow = true, onSkip, children }: {
  messages: ChatMessage[];
  typing: Who | null;
  gender: Gender;
  /** 새 말이 올라오면 맨 아래로 따라간다 */
  follow?: boolean;
  onSkip?: () => void;
  children?: React.ReactNode;
}) {
  const box = useRef<HTMLDivElement>(null);
  const hasEnd = Boolean(children);
  useEffect(() => {
    const el = box.current;
    if (el && follow) el.scrollTop = el.scrollHeight;
  }, [messages.length, typing, hasEnd, follow]);

  return (
    <div ref={box} onClick={onSkip} className="min-h-0 flex-1 overflow-y-auto px-4 pt-3 pb-6">
      <div role="log" className="flex flex-col">
        {messages.map((m, i) => "chapter" in m ? (
          <h2 key={i} className={`animate-rise text-[23px] leading-tight font-bold tracking-[-0.03em] ${i ? "mt-10 border-t-2 border-ink pt-6" : "mt-3"}`}>{m.chapter}</h2>
        ) : (
          <Row key={i} from={m.from} first={startsGroup(messages, i)} gender={gender}>
            {"card" in m ? <SajuCard saju={m.card} title={m.title} /> : "compare" in m ? <CompareCard compare={m.compare} names={m.names} /> : <Bubble from={m.from}>{m.text}</Bubble>}
          </Row>
        ))}
      </div>
      {typing && (
        <Row from={typing} first={startsGroup([...messages, { from: typing, text: "" }], messages.length)} gender={gender}>
          <Bubble from={typing}>
            <span className="flex h-6 items-center gap-1" aria-label={`${nameOf(typing, gender)} 입력 중`}>
              {[0, 1, 2].map((n) => (
                <i key={n} className="size-2 animate-dot rounded-full bg-current" style={{ animationDelay: `${n * 0.16}s` }} />
              ))}
            </span>
          </Bubble>
        </Row>
      )}
      {children}
    </div>
  );
}

/** 같은 사람이 이어 말하면 얼굴은 처음에만 보여준다. 장이 바뀌면 다시 보여준다 */
function startsGroup(messages: ChatMessage[], i: number) {
  const prev = messages[i - 1];
  return !prev || "chapter" in prev || prev.from !== messages[i].from;
}

function Row({ from, first, gender, children }: { from: ChatMessage["from"]; first: boolean; gender: Gender; children: React.ReactNode }) {
  if (from === "me") return <div className="mt-3 flex origin-bottom-right animate-pop justify-end pl-12">{children}</div>;
  return (
    <div className={`flex origin-bottom-left animate-pop gap-2.5 pr-8 ${first ? "mt-5" : "mt-1.5"}`}>
      {first ? <Face who={from} className="size-11 shrink-0 rounded-full" /> : <span className="w-11 shrink-0" />}
      <div className="min-w-0">
        {first && <p className="mb-1.5 text-[13px] font-semibold text-soft">{nameOf(from, gender)}</p>}
        {children}
      </div>
    </div>
  );
}

const BUBBLE: Record<ChatMessage["from"], string> = {
  me: "bg-mine text-white rounded-br-md",
  nuna: "bg-nuna text-ink rounded-bl-md",
  chingu: "bg-chingu text-on-chingu rounded-bl-md",
};

function Bubble({ from, children }: { from: ChatMessage["from"]; children: React.ReactNode }) {
  return <div className={`w-fit whitespace-pre-line rounded-[22px] px-4 py-2.5 text-[16px] leading-[1.55] font-medium ${BUBBLE[from]}`}>{children}</div>;
}
