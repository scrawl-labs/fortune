"use client";

import { useState } from "react";
import type { Api, BirthInput, PreviewResult, ReadingResult, Who } from "@/lib/types";
import { chapterTitles } from "@/lib/chapters";
import { BirthForm, LAST_STEP } from "./BirthForm";
import { GroupChat } from "./GroupChat";
import { PrivateChat } from "./PrivateChat";
import { useBackStack } from "./useBackStack";

/** 화면 번호. 0부터 LAST_STEP까지는 입력 단계 */
const GROUP = LAST_STEP + 1;
const PRIVATE = GROUP + 1;

export function App({ api, initial }: { api: Api; initial?: Partial<BirthInput> }) {
  const [input, setInput] = useState<Partial<BirthInput>>(initial ?? {});
  const [result, setResult] = useState<PreviewResult | null>(null);
  const [replay, setReplay] = useState(true);
  /** 결제 한 번으로 받은 풀이. 두 캐릭터가 같은 풀이를 나눠 쓴다. seen은 끝까지 읽은 캐릭터 */
  const [paid, setPaid] = useState<{ token: string; reading: ReadingResult | null; seen: Who[] } | null>(null);
  const [who, setWho] = useState<Who>("nuna");
  const { view, push, back, isAt } = useBackStack();

  return (
    <main className="stage">
      {view <= LAST_STEP && (
        <BirthForm
          initial={input}
          privacyHref={api.privacyHref}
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
          replay={replay}
          onSeen={() => setReplay(false)}
          onBack={back}
          onOpen={(next) => {
            setWho(next);
            push(PRIVATE);
          }}
          onPaid={(next, token) => {
            setWho(next);
            setPaid({ token, reading: null, seen: [] });
            push(PRIVATE);
          }}
        />
      )}
      {view === PRIVATE && paid && (
        <PrivateChat
          key={who}
          api={api}
          input={input as BirthInput}
          who={who}
          token={paid.token}
          result={paid.reading}
          seen={paid.seen.includes(who)}
          onResult={(reading) => setPaid((p) => p && { ...p, reading })}
          onSeen={() => setPaid((p) => p && { ...p, seen: [...new Set([...p.seen, who])] })}
          onSwitch={() => setWho(who === "nuna" ? "chingu" : "nuna")}
          onBack={back}
        />
      )}
    </main>
  );
}
