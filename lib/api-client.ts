import type { Api, People, Reading } from "./types";

async function post<T>(path: string, body: unknown, method = "POST"): Promise<T> {
  const res = await fetch(path, {
    method,
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error ?? "연결이 불안정해요. 다시 시도해 주세요.");
  return data as T;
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
  checkout: () => post("/api/checkout", {}),
  confirm: (s) => post("/api/confirm", { orderId: s.orderId }),
  reading: (input, token) => post("/api/reading", { input, token }),
};
