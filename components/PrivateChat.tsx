"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import type { Api, BirthInput, ChatMessage, Gender, ReadingResult, Who } from "@/lib/types";
import { nameOf, taglineOf } from "@/lib/persona";
import { Face } from "./Face";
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
        {waiting && <Waiting />}
        {error && (
          <div role="alert" className="mt-4 text-center">
            <p>{error} 결제는 그대로 남아 있어요.</p>
            <button onClick={load} className="btn mt-4">다시 불러오기</button>
          </div>
        )}
        {result && done && (
          <div className="mt-9 animate-rise text-center">
            {result.kind === "reading" && <Verdict text={result.reading.analysis.conclusion} gender={input.gender} />}
            {result.kind === "reading" && result.reading.source === "sample" && (
              <p className="mb-3 text-[13px] text-soft">AI를 연결하기 전이라 템플릿으로 만든 샘플 풀이예요.</p>
            )}
            <button onClick={onBack} className="btn w-full">단톡방으로 돌아가기</button>
          </div>
        )}
      </ChatLog>
    </section>
  );
}

/** 풀이는 10초 넘게 걸리기도 해서 기다리는 동안 문구를 바꿔 준다. 실제 진행률은 아니다 */
const WAITING = ["네 고민 다시 읽는 중", "사주 펼쳐 보는 중", "둘 사이 따져 보는 중", "할 말 고르는 중"];

function Waiting() {
  const [i, setI] = useState(0);
  useEffect(() => {
    if (i === WAITING.length - 1) return;
    const id = setTimeout(() => setI(i + 1), 3200);
    return () => clearTimeout(id);
  }, [i]);
  return <p key={i} role="status" className="mt-3 ml-[54px] animate-rise text-[13px] text-soft">{WAITING[i]}</p>;
}

/** 회의가 끝나고 남는 종이 한 장. 두 캐릭터가 같은 결론을 냈다는 표시 */
function Verdict({ text, gender }: { text: string; gender: Gender }) {
  return (
    <figure className="mb-6 rounded-md bg-white px-6 pt-7 pb-6 text-left font-letter shadow-[0_1px_2px_#1f3f681f,0_26px_50px_-18px_#1f3f6859]">
      <h2 className="border-b border-mine pb-3 text-[20px] font-bold text-mine">오늘의 대책</h2>
      <p className="mt-5 text-[20px] leading-[1.7] font-bold">{text.replace(/[.\s]+$/, "")}.</p>
      <figcaption className="mt-7 flex items-center justify-end gap-2.5 text-[14px]">
        {nameOf("nuna", gender)}, {nameOf("chingu", gender)} 의견 일치
        <span className="flex -space-x-2">
          {(["nuna", "chingu"] as const).map((w) => <Face key={w} who={w} className="size-9 rounded-full ring-2 ring-white" />)}
        </span>
      </figcaption>
    </figure>
  );
}
