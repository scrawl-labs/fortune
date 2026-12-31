"use client";

import { useEffect, useMemo, useState } from "react";
import type { Api, ChatMessage, Gender, PreviewResult, Who } from "@/lib/types";
import { ctaOf, nameOf, taglineOf } from "@/lib/persona";
import { ChatHeader, ChatLog, useReveal } from "./ChatLog";
import { Bust } from "./Face";
import { PaymentSheet } from "./PaymentSheet";
import { Poll } from "./Poll";

export function GroupChat({ api, gender, chapters, paid, pollPrice, result, replay, onSeen, onBack, onOpen, onLeave, onPaid }: {
  api: Api;
  gender: Gender;
  chapters: string[];
  /** 이미 결제했으면 둘 다 바로 열린다 */
  paid: boolean;
  /** 있으면 1:1 풀이를 아직 안 판다. 사는 버튼 대신 이 값이면 들을지 묻는다 */
  pollPrice?: number;
  result: PreviewResult;
  replay: boolean;
  /** 대화를 끝까지 봤다. 다시 들어오면 처음부터 재생하지 않는다 */
  onSeen: () => void;
  onBack: () => void;
  onOpen: (who: Who) => void;
  onLeave: (who: Who, ticket: string) => void;
  onPaid: (who: Who, token: string) => void;
}) {
  const messages = useMemo<ChatMessage[]>(
    () => (result.kind === "chat" ? result.messages : [{ from: "nuna", text: result.message }]),
    [result],
  );
  const { visible, typing, done, skip } = useReveal(messages, replay);
  useEffect(() => {
    if (done && replay) onSeen();
  }, [done, replay, onSeen]);
  const [buying, setBuying] = useState<Who | null>(null);

  return (
    <section className="relative flex h-full flex-col">
      <ChatHeader title="무슨 일 있어?" sub="3명" faces={["nuna", "chingu"]} onBack={onBack} />
      <ChatLog messages={visible} typing={typing} gender={gender} onSkip={done ? undefined : skip}>
        {/* 도움이 필요한 고민에는 결제를 권하지 않는다 */}
        {done && result.kind === "chat" && pollPrice !== undefined && !paid && (
          <Poll api={api} gender={gender} price={pollPrice} />
        )}
        {done && result.kind === "chat" && (pollPrice === undefined || paid) && (
          <div className="mt-9 animate-rise">
            <h2 className="text-center text-[22px] font-bold tracking-[-0.03em]">{paid ? "누구 얘기 들을래?" : "누구한테 먼저 들을래?"}</h2>
            {!paid && <p className="mt-1 text-center text-[15px] text-soft">한 번 결제하면 둘 다 들을 수 있어</p>}
            <div className="mt-4 grid grid-cols-2 gap-2.5">
              {(["nuna", "chingu"] as const).map((who) => (
                <button
                  key={who}
                  onClick={() => (paid ? onOpen(who) : setBuying(who))}
                  className={`group flex flex-col overflow-hidden rounded-[26px] text-left transition-transform active:scale-[.98] ${who === "nuna" ? "bg-nuna" : "bg-chingu"}`}
                >
                  <Bust who={who} className="w-full px-2 pt-3" />
                  <span className="flex flex-1 flex-col border-t-2 border-ink px-4 pt-3 pb-4">
                    <span className="text-[13px] text-ink/70">{taglineOf(who)}</span>
                    <span className="mt-0.5 text-[17px] leading-[1.35] font-bold tracking-[-0.02em]">{ctaOf(who, gender)}</span>
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}
      </ChatLog>
      {!done && <p className="pointer-events-none animate-hint absolute inset-x-0 bottom-4 mx-auto w-fit rounded-full bg-ink/80 px-4 py-2 text-[13px] text-white">화면을 누르면 끝까지 바로 볼 수 있어요</p>}
      {buying && (
        <PaymentSheet api={api} who={buying} gender={gender} chapters={chapters} onClose={() => setBuying(null)} onLeave={(ticket) => onLeave(buying, ticket)} onPaid={(token) => onPaid(buying, token)} />
      )}
    </section>
  );
}
