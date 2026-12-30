"use client";

import { useEffect, useMemo, useState } from "react";
import type { Api, ChatMessage, Gender, PreviewResult, Who } from "@/lib/types";
import { ctaOf, taglineOf } from "@/lib/persona";
import { ChatHeader, ChatLog, useReveal } from "./ChatLog";
import { Face } from "./Face";
import { PaymentSheet } from "./PaymentSheet";

export function GroupChat({ api, gender, result, replay, onSeen, onBack, onPaid }: {
  api: Api;
  gender: Gender;
  result: PreviewResult;
  replay: boolean;
  /** 대화를 끝까지 봤다. 다시 들어오면 처음부터 재생하지 않는다 */
  onSeen: () => void;
  onBack: () => void;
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
      <ChatHeader title="연애 대책회의" sub="3명" faces={["nuna", "chingu"]} onBack={onBack} />
      <ChatLog messages={visible} typing={typing} gender={gender} onSkip={done ? undefined : skip}>
        {/* 도움이 필요한 고민에는 결제를 권하지 않는다 */}
        {done && result.kind === "chat" && (
          <div className="mt-6 animate-pop border-t border-line pt-5">
            <p className="text-[22px] font-bold leading-tight tracking-[-0.02em]">누구랑 더 얘기할래?</p>
            <div className="mt-3 grid gap-2.5">
              {(["nuna", "chingu"] as const).map((who) => (
                <button
                  key={who}
                  onClick={() => setBuying(who)}
                  className={`flex items-center gap-3.5 rounded-[20px] p-4 text-left ${who === "nuna" ? "bg-paper text-ink" : "bg-chingu text-on-chingu"}`}
                >
                  <Face who={who} className="size-14 shrink-0 rounded-full" />
                  <span className="min-w-0 flex-1">
                    <span className="block text-[17px] font-semibold">{ctaOf(who, gender)}</span>
                    <span className="text-sm">{taglineOf(who)}</span>
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}
      </ChatLog>
      {!done && <p className="shrink-0 pb-3 text-center text-sm text-soft">화면을 누르면 끝까지 바로 볼 수 있어요</p>}
      {buying && (
        <PaymentSheet api={api} who={buying} gender={gender} onClose={() => setBuying(null)} onPaid={(token) => onPaid(buying, token)} />
      )}
    </section>
  );
}
