import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { afterEach, test } from "node:test";
import { checkDailyLimit, createOrder, readOnce, refundCare } from "../lib/orders";
import { tossProvider } from "../lib/payment/toss";
import { parseInput } from "../lib/validate";

delete process.env.DATABASE_URL;
const real = globalThis.fetch;
afterEach(() => { globalThis.fetch = real; delete process.env.TOSS_CLIENT_KEY; delete process.env.TOSS_SECRET_KEY; });

type Call = { url: string; method: string; body: Record<string, unknown> | null; headers: Record<string, string> };
function fake(...replies: [number, object][]) {
  const calls: Call[] = [];
  globalThis.fetch = (async (url: string, o: RequestInit) => {
    calls.push({ url, method: o.method!, body: o.body ? JSON.parse(o.body as string) : null, headers: o.headers as Record<string, string> });
    const [status, body] = replies.shift()!;
    return Response.json(body, { status });
  }) as typeof fetch;
  return calls;
}
const toss = tossProvider("test_gck_a", "test_gsk_b");
const orderId = randomUUID();
const ask = { orderId, amount: 3900, paymentKey: "key/1" };
const done = { status: "DONE", orderId, totalAmount: 3900 };

test("토스 승인: 서버가 정한 금액과 주문번호로 요청한다", async () => {
  const [c] = [fake([200, done])];
  await toss.approve(ask);
  assert.equal(c[0].url, "https://api.tosspayments.com/v1/payments/confirm");
  assert.deepEqual(c[0].body, { paymentKey: "key/1", orderId, amount: 3900 });
  assert.equal(c[0].headers.authorization, `Basic ${Buffer.from("test_gsk_b:").toString("base64")}`);
  assert.equal(c[0].headers["idempotency-key"], orderId);
});
test("토스 승인: 이미 승인된 결제면 조회해서 맞는지 본다", async () => {
  const c = fake([400, { code: "ALREADY_PROCESSED_PAYMENT", message: "이미 처리된 결제 입니다." }], [200, done]);
  await toss.approve(ask);
  assert.equal(c[1].method, "GET");
  assert.ok(c[1].url.endsWith("/payments/key%2F1"));
});
test("토스 승인: 서버 오류면 실제 상태를 보고, 안 끝났으면 다시 확인하게 한다", async () => {
  const oops = [500, { code: "FAILED_INTERNAL_SYSTEM_PROCESSING", message: "" }] as [number, object];
  fake(oops, [200, done]);
  await toss.approve(ask);
  fake(oops, [200, { ...done, status: "IN_PROGRESS" }]);
  await assert.rejects(toss.approve(ask), /다시 확인/);
});
test("토스 승인: 금액, 주문, 상태가 다르면 막는다", async () => {
  for (const wrong of [{ totalAmount: 100 }, { orderId: "other" }, { status: "CANCELED" }]) {
    fake([200, { ...done, ...wrong }]);
    await assert.rejects(toss.approve(ask));
  }
  await assert.rejects(toss.approve({ orderId, amount: 3900 }), /결제 정보가 없어요/);
});
test("토스 승인: 가상계좌는 바로 취소하고, 카드 거절은 이유를 보여주고, 키 오류는 숨긴다", async () => {
  const c = fake([200, { ...done, status: "WAITING_FOR_DEPOSIT" }], [200, {}]);
  await assert.rejects(toss.approve(ask), /입금하지 말고/);
  assert.ok(c[1].url.endsWith("/cancel"));
  fake([403, { code: "REJECT_CARD_COMPANY", message: "카드 한도가 초과됐습니다." }]);
  await assert.rejects(toss.approve(ask), /한도/);
  fake([401, { code: "UNAUTHORIZED_KEY", message: "인증되지 않은 시크릿 키" }]);
  await assert.rejects(toss.approve(ask), (e: Error) => !e.message.includes("키"));
});
test("키 종류가 섞이면 시작하지 않는다", () => {
  assert.throws(() => tossProvider("live_gck_a", "test_gsk_b"), /종류/);
});
test("위험한 고민으로 걸러진 결제는 한 번만 취소하고, 실패하면 다시 시도한다", async () => {
  process.env.TOSS_CLIENT_KEY = "test_gck_a";
  process.env.TOSS_SECRET_KEY = "test_gsk_b";
  const input = parseInput({ name: "지훈", gender: "M", birth: "19970314", calendar: "solar", time: null, partner: {}, concern: "고민이 있어서 말해 봐" });
  const id = randomUUID();
  await createOrder({ id, amount: 3900, provider: "toss", paymentKey: "pk" });
  assert.equal(await refundCare(id), false); // 아직 풀이 전이라 취소하지 않는다
  const care = { kind: "care", message: "" } as const;
  await readOnce(id, input, async () => care, care);
  const c = fake([500, { code: "FAILED_INTERNAL_SYSTEM_PROCESSING", message: "" }], [200, { status: "CANCELED" }]);
  assert.equal(await refundCare(id), false);
  assert.equal(await refundCare(id), true);
  assert.equal(await refundCare(id), true);
  assert.equal(c.length, 2);
  assert.deepEqual(c[1].body, { cancelReason: "풀이를 제공하지 않음" });
});
test("하루 개수를 넘으면 돈을 받기 전에 막는다", async () => {
  await createOrder({ id: randomUUID(), amount: 3900, provider: "mock" });
  process.env.DAILY_LIMIT = "1";
  await assert.rejects(checkDailyLimit(false), /내일 다시/);
  delete process.env.DAILY_LIMIT;
  await checkDailyLimit(true);
});
