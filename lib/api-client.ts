import type { Api, Draft, People, Reading, ReadingResult } from "./types";

const OFFLINE = "연결이 불안정해요. 다시 시도해 주세요.";

async function post<T>(path: string, body: unknown, method = "POST"): Promise<T> {
  const res = await fetch(path, {
    method,
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error ?? OFFLINE);
  return data as T;
}

/** 풀이를 쓰는 대로 받는다. 한 줄에 JSON 하나. 끊겨도 서버는 계속 쓰니까 다시 부르면 이어서 받는다 */
async function readStream(body: unknown, onDraft?: (d: Draft) => void): Promise<ReadingResult> {
  const res = await fetch("/api/reading", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) }).catch(() => null);
  if (!res?.ok || !res.body) throw new Error((await res?.json().catch(() => null))?.error ?? OFFLINE);
  const reader = res.body.pipeThrough(new TextDecoderStream()).getReader();
  let rest = "";
  for (;;) {
    const { value, done } = await reader.read().catch(() => ({ value: undefined, done: true }));
    if (done) throw new Error(OFFLINE);
    const lines = (rest + value).split("\n");
    rest = lines.pop()!;
    for (const line of lines) {
      const event = JSON.parse(line) as { draft?: Draft; result?: ReadingResult; error?: string };
      if (event.error) throw new Error(event.error);
      if (event.result) return event.result;
      if (event.draft) onDraft?.(event.draft);
    }
  }
}

type Saved =
  | { status: "done"; people: People; reading: Reading }
  | { status: "care"; message: string }
  | { status: "making" | "waiting" };

export const httpApi: Api & { saved(token: string): Promise<Saved>; erase(token: string): Promise<unknown> } = {
  saves: true,
  saved: (token) => post("/api/saved", { token }),
  erase: (token) => post("/api/saved", { token }, "DELETE"),
  privacyHref: "/privacy",
  // 무료 맛보기는 브라우저 안에서 만든다. 입력한 내용이 서버로 가지 않고 AI도 부르지 않는다
  preview: async (input) => {
    const { buildPreview } = await import("./template").catch(() => {
      throw new Error("연결이 불안정해요. 다시 시도해 주세요.");
    });
    return buildPreview(input);
  },
  vote: (vote) => post("/api/vote", { vote }),
  checkout: () => post("/api/checkout", {}),
  confirm: (p) => post("/api/confirm", p),
  reading: (input, token, onDraft) => readStream({ input, token }, onDraft),
};
