"use client";

import { useEffect, useEffectEvent, useState } from "react";
import type { Api, BirthInput, Draft, PreviewResult, ReadingResult, Who } from "@/lib/types";
import { chapterTitles } from "@/lib/chapters";
import { BirthForm, LAST_STEP } from "./BirthForm";
import { GroupChat } from "./GroupChat";
import { PrivateChat } from "./PrivateChat";
import { dropPending, forget, holdOrder, holdPending, listPurchases, remember, takeResumed, type Purchase } from "./purchases";
import { useBackStack } from "./useBackStack";

/** 화면 번호. 0부터 LAST_STEP까지는 입력 단계 */
const GROUP = LAST_STEP + 1;
const PRIVATE = GROUP + 1;

export function App({ api, initial, pollPrice }: { api: Api; initial?: Partial<BirthInput>; /** 있으면 1:1 풀이를 아직 안 팔고 이 값이면 들을지만 묻는다 */ pollPrice?: number }) {
  const [input, setInput] = useState<Partial<BirthInput>>(initial ?? {});
  const [result, setResult] = useState<PreviewResult | null>(null);
  const [replay, setReplay] = useState(true);
  /** 결제 한 번으로 받은 풀이. 두 캐릭터가 같은 풀이를 나눠 쓴다. seen은 끝까지 읽은 캐릭터 */
  const [paid, setPaid] = useState<{ token: string; reading: ReadingResult | null; seen: Who[] } | null>(null);
  /** 쓰는 중인 풀이. 다 쓴 장부터 보여준다 */
  const [draft, setDraft] = useState<Draft | null>(null);
  const [who, setWho] = useState<Who>("nuna");
  const [past, setPast] = useState<Purchase[]>([]);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);
  const { view, push, back, isAt } = useBackStack();

  useEffect(() => {
    if (api.saves) setPast(listPurchases());
  }, [api, view]);

  // 결제를 못 끝내고 돌아왔으면 적은 내용을 되살려 단톡방부터 보여준다
  const resume = useEffectEvent(async () => {
    const before = api.saves && takeResumed();
    if (!before) return;
    const r = await api.preview(before);
    setInput(before);
    setResult(r);
    setReplay(false);
    push(GROUP);
  });
  useEffect(() => void resume(), []);

  // 결제하면 바로 풀이를 부른다. 단톡방으로 돌아가 있어도 계속 받는다
  const waitingFor = paid && !paid.reading ? paid.token : null;
  const load = useEffectEvent((token: string, onDraft: (d: Draft) => void) => api.reading(input as BirthInput, token, onDraft));
  const receive = useEffectEvent((token: string, reading: ReadingResult) => {
    dropPending();
    if (reading.kind === "care") forget(token); // 위험한 고민은 이 기기에도 흔적을 남기지 않는다
    setPaid((p) => (p?.token === token ? { ...p, reading } : p));
  });
  useEffect(() => {
    if (!waitingFor) return;
    let alive = true;
    setError("");
    setDraft(null);
    load(waitingFor, (d) => alive && setDraft(d)).then((r) => alive && receive(waitingFor, r), (e: Error) => alive && setError(e.message));
    return () => { alive = false; };
  }, [waitingFor, attempt]);

  return (
    <main className="stage">
      {view <= LAST_STEP && (
        <BirthForm
          initial={input}
          privacyHref={api.privacyHref}
          past={past}
          step={view}
          onNext={() => push(view + 1)}
          onBack={back}
          onSubmit={async (next) => {
            const r = await api.preview(next);
            if (!isAt(LAST_STEP)) return; // 기다리는 동안 이전 단계로 돌아갔다
            // 고민이나 생일을 바꿨으면 새 풀이라 다시 결제한다. 그대로면 산 풀이를 계속 본다
            if (JSON.stringify(next) !== JSON.stringify(input)) setPaid(null);
            setInput(next);
            setResult(r);
            setReplay(true);
            push(GROUP);
          }}
        />
      )}
      {view === GROUP && result && (
        <GroupChat
          api={api}
          gender={input.gender!}
          chapters={chapterTitles(input as BirthInput)}
          result={result}
          paid={paid !== null}
          pollPrice={pollPrice}
          replay={replay}
          onSeen={() => setReplay(false)}
          onBack={back}
          onOpen={(next) => {
            setWho(next);
            push(PRIVATE);
          }}
          onLeave={(next, ticket) => holdOrder(ticket, input as BirthInput, next)}
          onPaid={(next, token) => {
            setWho(next);
            if (api.saves) {
              const bought = input as BirthInput;
              remember(token, `${bought.name}, ${bought.partner.name}`);
              holdPending(token, bought, next);
            }
            setPaid({ token, reading: null, seen: [] });
            push(PRIVATE);
          }}
        />
      )}
      {view === PRIVATE && paid && (
        <PrivateChat
          key={`${who}${attempt}`}
          people={{ name: input.name!, gender: input.gender!, them: input.partner!.name }}
          who={who}
          result={paid.reading}
          draft={draft}
          total={chapterTitles(input as BirthInput).length}
          seen={paid.seen.includes(who)}
          error={error}
          link={api.saves ? { token: paid.token } : undefined}
          onRetry={() => setAttempt(attempt + 1)}
          onSeen={() => setPaid((p) => p && { ...p, seen: [...new Set([...p.seen, who])] })}
          onSwitch={() => setWho(who === "nuna" ? "chingu" : "nuna")}
          onBack={back}
        />
      )}
    </main>
  );
}
