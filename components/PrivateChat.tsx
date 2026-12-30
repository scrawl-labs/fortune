"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import type { Api, BirthInput, ChatMessage, ReadingResult, Who } from "@/lib/types";
import { nameOf, taglineOf } from "@/lib/persona";
import { ChatHeader, ChatLog, useReveal } from "./ChatLog";

export function PrivateChat({ api, input, who, token, onBack }: {
  api: Api;
  input: BirthInput;
  who: Who;
  token: string;
  onBack: () => void;
}) {
  const [result, setResult] = useState<ReadingResult | null>(null);
  const [error, setError] = useState("");

  const load = useCallback(() => {
    setError("");
    api.reading(input, token).then(setResult, (e: Error) => setError(e.message));
  }, [api, input, token]);
  useEffect(load, [load]);

  const messages = useMemo<ChatMessage[]>(() => {
    if (!result) return [];
    const texts = result.kind === "care" ? [result.message] : result.reading[who];
    return texts.map((text) => ({ from: who, text }));
  }, [result, who]);
  const { visible, typing, done, skip } = useReveal(messages);
  const waiting = !result && !error;

  return (
    <section className="flex h-full flex-col">
      <ChatHeader title={nameOf(who, input.gender)} sub={taglineOf(who)} faces={[who]} onBack={onBack} />
      <ChatLog messages={visible} typing={waiting ? who : typing} gender={input.gender} onSkip={done ? undefined : skip}>
        {error && (
          <div role="alert" className="mt-4 text-center">
            <p>{error} 결제는 그대로 남아 있어요.</p>
            <button onClick={load} className="mt-3 h-11 rounded-xl bg-mine px-5 font-bold text-white">다시 불러오기</button>
          </div>
        )}
        {result && done && (
          <div className="mt-6 animate-pop border-t border-line pt-5 text-center">
            {result.kind === "reading" && result.reading.source === "sample" && (
              <p className="mb-3 text-sm text-soft">AI를 연결하기 전이라 템플릿으로 만든 샘플 풀이예요.</p>
            )}
            <button onClick={onBack} className="h-12 w-full rounded-2xl bg-ink font-bold text-wall">단톡방으로 돌아가기</button>
          </div>
        )}
      </ChatLog>
    </section>
  );
}
