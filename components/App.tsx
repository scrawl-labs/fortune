"use client";

import { useState } from "react";
import type { Api, BirthInput, PreviewResult, Who } from "@/lib/types";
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
  const [paid, setPaid] = useState<{ who: Who; token: string } | null>(null);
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
          replay={replay}
          onSeen={() => setReplay(false)}
          onBack={back}
          onPaid={(who, token) => {
            setPaid({ who, token });
            push(PRIVATE);
          }}
        />
      )}
      {view === PRIVATE && paid && (
        <PrivateChat key={paid.token} api={api} input={input as BirthInput} who={paid.who} token={paid.token} onBack={back} />
      )}
    </main>
  );
}
