import type { Api } from "./types";

async function post<T>(path: string, body: unknown): Promise<T> {
  const res = await fetch(path, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error ?? "연결이 불안정해요. 다시 시도해 주세요.");
  return data as T;
}

export const httpApi: Api = {
  preview: (input) => post("/api/preview", input),
  checkout: (who) => post("/api/checkout", { who }),
  confirm: (s) => post("/api/confirm", { orderId: s.orderId }),
  reading: (input, token) => post("/api/reading", { input, token }),
};
