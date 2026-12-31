"use client";

import { useEffect, useState } from "react";
import { httpApi } from "@/lib/api-client";
import { chapterTitles } from "@/lib/chapters";
import type { Draft, People, ReadingResult, Who } from "@/lib/types";
import { PrivateChat } from "./PrivateChat";
import { Writing } from "./Writing";
import { dropPending, forget, pendingFor, pendingWho } from "./purchases";

const goHome = () => window.location.assign("/");

/** 개인 링크로 연 저장된 풀이 */
export function SavedReading() {
  const [token, setToken] = useState("");
  const [people, setPeople] = useState<People | null>(null);
  const [result, setResult] = useState<ReadingResult | null>(null);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [total, setTotal] = useState<number>();
  /** 풀이를 쓰는 중이면 기다리는 화면을 띄운다. again은 다른 요청이 이미 쓰고 있을 때 */
  const [writing, setWriting] = useState<"first" | "again" | null>(null);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);
  /** 방금 결제했으면 한 장씩, 다시 보는 거면 다 펼쳐서 보여준다 */
  const [fresh, setFresh] = useState(false);
  const [who, setWho] = useState<Who>("nuna");

  useEffect(() => {
    let alive = true;
    const token = window.location.hash.slice(1);
    setToken(token);
    setError("");
    setDraft(null);
    const held = pendingFor(token);
    if (held) {
      setPeople({ name: held.name, gender: held.gender, them: held.partner.name });
      setWriting("first");
    }
    (async () => {
      for (;;) {
        const saved = await httpApi.saved(token);
        if (!alive) return;
        if (saved.status === "done") {
          setPeople(saved.people);
          return setResult({ kind: "reading", reading: saved.reading });
        }
        if (saved.status === "care") {
          forget(token); // 위험한 고민은 이 기기에도 흔적을 남기지 않는다
          dropPending();
          setPeople({ name: "", them: "", gender: "M" });
          return setResult({ kind: "care", message: saved.message });
        }
        if (saved.status === "waiting") {
          const input = pendingFor(token);
          if (!input) throw new Error("풀이를 다 쓰지 못했어요. 결제한 탭에서 다시 열어 주세요.");
          setPeople({ name: input.name, gender: input.gender, them: input.partner.name });
          setFresh(true);
          setWho(pendingWho());
          setTotal(chapterTitles(input).length);
          await httpApi.reading(input, token, (d) => alive && setDraft(d));
          dropPending();
        } else {
          setWriting("again");
          await new Promise((r) => setTimeout(r, 2000));
        }
        if (!alive) return;
      }
    })().catch((e: Error) => alive && setError(e.message));
    return () => { alive = false; };
  }, [attempt]);

  // 다른 풀이의 링크로 바꾸면 다시 읽는다
  useEffect(() => {
    const reload = () => window.location.reload();
    window.addEventListener("hashchange", reload);
    return () => window.removeEventListener("hashchange", reload);
  }, []);

  if (!error && !result && !draft && writing)
    return <Writing names={people ? [people.name, people.them] : undefined} gender={people?.gender} {...(writing === "again" && { title: "아직 쓰고 있어요", sub: "1분쯤 걸릴 수 있어요" })} />;
  if (error || !people || (!result && !draft))
    return (
      <div className="grid h-full place-content-center gap-4 px-6 text-center">
        {/* 다 쓴 풀이는 금방 뜬다. 늦을 때만 글자를 보여준다 */}
        <p role={error ? "alert" : "status"} className={error ? "" : "animate-late text-soft"}>{error || "풀이 여는 중"}</p>
        {error && <button onClick={() => setAttempt(attempt + 1)} className="btn">다시 불러오기</button>}
        {error && <button onClick={goHome} className="btn-line">처음으로</button>}
      </div>
    );
  return (
    <PrivateChat
      key={who}
      people={people}
      who={who}
      result={result}
      draft={draft}
      total={total}
      error=""
      seen={!fresh}
      link={result?.kind === "reading" ? { token, onErase: async () => { await httpApi.erase(token); forget(token); goHome(); } } : undefined}
      onSwitch={() => setWho(who === "nuna" ? "chingu" : "nuna")}
      onBack={goHome}
      backLabel="처음으로"
    />
  );
}
