"use client";

import { useState } from "react";
import type { Api, BirthInput, PreviewResult, Who } from "@/lib/types";
import { BirthForm } from "./BirthForm";
import { GroupChat } from "./GroupChat";
import { PrivateChat } from "./PrivateChat";

type Screen =
  | { name: "form" }
  | { name: "group"; result: PreviewResult; replay: boolean }
  | { name: "private"; who: Who; token: string; result: PreviewResult };

export function App({ api, initial }: { api: Api; initial?: Partial<BirthInput> }) {
  const [input, setInput] = useState<Partial<BirthInput>>(initial ?? {});
  const [screen, setScreen] = useState<Screen>({ name: "form" });

  return (
    <main className="mx-auto h-dvh w-full max-w-[520px] overflow-hidden">
      {screen.name === "form" && (
        <BirthForm
          initial={input}
          onSubmit={async (next) => {
            const result = await api.preview(next);
            setInput(next);
            setScreen({ name: "group", result, replay: true });
          }}
        />
      )}
      {screen.name === "group" && (
        <GroupChat
          api={api}
          gender={input.gender!}
          result={screen.result}
          replay={screen.replay}
          onBack={() => setScreen({ name: "form" })}
          onPaid={(who, token) => setScreen({ name: "private", who, token, result: screen.result })}
        />
      )}
      {screen.name === "private" && (
        <PrivateChat
          api={api}
          input={input as BirthInput}
          who={screen.who}
          token={screen.token}
          onBack={() => setScreen({ name: "group", result: screen.result, replay: false })}
        />
      )}
    </main>
  );
}
