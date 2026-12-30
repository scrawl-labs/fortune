import { createHmac, timingSafeEqual } from "node:crypto";

/**
 * 주문서와 열람권을 서명해서 주고받는다. 결제하지 않은 사람이 AI 라우트를 부르지 못하게 막는다.
 * 주문과 풀이는 lib/orders.ts가 DB에 남긴다. 열람권은 개인 링크에도 쓰이므로 가진 사람은 누구나 그 풀이를 본다.
 */
export function secret() {
  const s = process.env.PAYMENT_SECRET;
  if (s) return s;
  if (process.env.NODE_ENV === "production") throw new Error("PAYMENT_SECRET이 필요합니다.");
  return "dev-only-secret";
}
const mac = (body: string) => createHmac("sha256", secret()).update(body).digest("base64url");

export function sign(kind: "order" | "access", id: string, ttlSec: number) {
  const body = `${kind}.${id}.${Math.floor(Date.now() / 1000) + ttlSec}`;
  return `${body}.${mac(body)}`;
}

/** 올바르면 id, 아니면 null */
export function verify(kind: "order" | "access", token: unknown): string | null {
  const parts = String(token ?? "").split(".");
  if (parts.length !== 4) return null;
  const [k, id, exp, sig] = parts;
  const want = Buffer.from(mac(`${k}.${id}.${exp}`));
  const got = Buffer.from(sig);
  if (k !== kind || want.length !== got.length || !timingSafeEqual(want, got)) return null;
  return Number(exp) > Date.now() / 1000 ? id : null;
}
