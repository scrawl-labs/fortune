"use client";

import { useEffect, useEffectEvent, useMemo, useState } from "react";
import type { ChatMessage, Draft, Gender, People, ReadingResult, Who } from "@/lib/types";
import { nameOf, taglineOf } from "@/lib/persona";
import { Bust } from "./Face";
import { LinkBox, type ReadingLink } from "./LinkBox";
import { ChatHeader, ChatLog, useReveal } from "./ChatLog";

export function PrivateChat({ people, who, result, draft, total, error, seen, link, backLabel = "단톡방으로 돌아가기", onRetry, onSeen, onSwitch, onBack }: {
  people: People;
  who: Who;
  /** null이면 아직 쓰는 중 */
  result: ReadingResult | null;
  /** 쓰는 중이면 다 쓴 장까지 */
  draft?: Draft | null;
  /** 풀이가 모두 몇 장인지. 쓰는 중에도 알려준다 */
  total?: number;
  error: string;
  /** 끝까지 읽은 적이 있으면 처음부터 다 펼쳐 둔다 */
  seen: boolean;
  /** 서버에 저장된 풀이면 링크를 보여준다 */
  link?: ReadingLink;
  backLabel?: string;
  onRetry?: () => void;
  onSeen?: () => void;
  /** 다른 캐릭터의 풀이로 넘어간다 */
  onSwitch: () => void;
  onBack: () => void;
}) {
  const reading: Draft | null = result?.kind === "reading" ? result.reading : result ? null : draft ?? null;
  const chapters = reading?.chapters ?? [];
  /** 여기까지 열었다. 한 장씩 읽게 한다 */
  const [open, setOpen] = useState(seen ? Infinity : 1);
  const [all, setAll] = useState(seen);
  const messages = useMemo<ChatMessage[]>(() => {
    if (result?.kind === "care") return [{ from: who, text: result.message }];
    if (!reading) return [];
    const { chapters, compare } = reading;
    return chapters.slice(0, open).flatMap((c): ChatMessage[] => [
      { from: who, chapter: c.title },
      ...(c.id === "same" && compare ? [{ from: who, compare, names: [people.name, people.them] } as ChatMessage] : []),
      ...c[who].map((text) => ({ from: who, text })),
    ]);
  }, [result, reading, who, open, people]);
  const { visible, typing, done, skip, skipAll } = useReveal(messages, !seen);
  const next = chapters[open];
  const finished = result !== null && done && !next;
  const other: Who = who === "nuna" ? "chingu" : "nuna";
  const finish = useEffectEvent(() => onSeen?.());
  useEffect(() => {
    if (finished) finish();
  }, [finished]);
  /** 다 쓴 데까지 읽어서 다음 장을 기다린다 */
  const waiting = !result && !error && done && !next;

  return (
    <section className="flex h-full flex-col">
      <ChatHeader title={nameOf(who, people.gender)} sub={taglineOf(who)} faces={[who]} onBack={onBack} />
      <ChatLog messages={visible} typing={waiting ? who : typing} gender={people.gender} follow={!all} onSkip={done ? undefined : skip}>
        {waiting && (chapters.length ? <p role="status" className="mt-3 ml-[54px] text-[13px] text-soft">다음 장 쓰는 중</p> : <Waiting />)}
        {error && done && !next && (
          <div role="alert" className="mt-4 text-center">
            <p>{error} 결제는 그대로 남아 있어요.</p>
            <button onClick={onRetry} className="btn mt-4">다시 불러오기</button>
          </div>
        )}
        {next && done && (
          <div className="mt-7 animate-rise">
            <button onClick={() => setOpen(open + 1)} className="btn w-full">다음, {next.title}</button>
            <p className="mt-1 flex items-center justify-between text-[14px] text-soft">
              <span className="tabular-nums">{total ?? chapters.length}장 중 {open}장</span>
              <button onClick={() => { setAll(true); setOpen(Infinity); skipAll(); }} className="h-11 px-2 font-semibold underline underline-offset-4">한 번에 다 보기</button>
            </p>
          </div>
        )}
        {finished && (
          <div className="mt-9 animate-rise text-center">
            {result.kind === "reading" && <Verdict text={result.reading.analysis.conclusion} gender={people.gender} />}
            {result.kind === "reading" && result.reading.source === "sample" && (
              <p className="mb-3 text-[13px] text-soft">AI를 연결하기 전이라 템플릿으로 만든 샘플 풀이예요.</p>
            )}
            {result.kind === "reading" && (
              <button onClick={onSwitch} className="btn mb-2 w-full">{nameOf(other, people.gender)} 얘기도 듣기</button>
            )}
            <button onClick={onBack} className="btn-line w-full">{backLabel}</button>
            {result.kind === "reading" && link && <LinkBox {...link} />}
          </div>
        )}
      </ChatLog>
    </section>
  );
}

/** 풀이가 길어서 수십 초 걸리기도 한다. 기다리는 동안 문구를 바꿔 준다. 실제 진행률은 아니다 */
const WAITING = ["네 고민 다시 읽는 중", "사주 펼쳐 보는 중", "둘 사이 따져 보는 중", "할 말 고르는 중", "길게 쓰는 중. 조금만 기다려"];

function Waiting() {
  const [i, setI] = useState(0);
  useEffect(() => {
    if (i === WAITING.length - 1) return;
    const id = setTimeout(() => setI(i + 1), 5000);
    return () => clearTimeout(id);
  }, [i]);
  return <p key={i} role="status" className="mt-3 ml-[54px] animate-rise text-[13px] text-soft">{WAITING[i]}</p>;
}

/** 마지막에 남는 한 장. 두 캐릭터가 같은 결론을 팻말로 같이 들고 있다 */
function Verdict({ text, gender }: { text: string; gender: Gender }) {
  return (
    <figure className="mb-6 overflow-hidden rounded-[28px] bg-sun px-4 pt-5 pb-4">
      <div className="-mb-[30px] flex justify-center gap-3">
        <Bust who="nuna" className="w-[132px]" />
        <Bust who="chingu" className="w-[132px]" />
      </div>
      <div className="relative rounded-[20px] border-[2.5px] border-ink bg-white px-5 pt-5 pb-6">
        <h2 className="font-display text-[22px] leading-none font-bold">오늘의 결론</h2>
        <p className="mt-3 text-[23px] leading-[1.4] font-bold tracking-[-0.03em] text-balance break-keep">{text.replace(/[.\s]+$/, "")}</p>
      </div>
      <figcaption className="mt-3 text-[14px] font-medium">{nameOf("nuna", gender)}도 {nameOf("chingu", gender)}도 같은 생각이야</figcaption>
    </figure>
  );
}
