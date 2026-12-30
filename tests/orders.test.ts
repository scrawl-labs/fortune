import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { test } from "node:test";
import { db } from "../lib/db";
import { createOrder, erase, readOnce, savedOf } from "../lib/orders";
import { buildSampleReading } from "../lib/template";
import type { ReadingResult } from "../lib/types";
import { parseInput } from "../lib/validate";

delete process.env.DATABASE_URL; // 진짜 DB를 건드리지 않는다
const input = parseInput({ name: "지훈", gender: "M", birth: "19970314", calendar: "solar", time: "08:20", partner: { name: "서연", birth: { birth: "19981102", calendar: "solar", time: null } }, concern: "답장이 점점 느려져서 불안해" });
const care: ReadingResult = { kind: "care", message: "도움" };
const good = async (): Promise<ReadingResult> => ({ kind: "reading", reading: buildSampleReading(input) });
const fast = { every: 5, limit: 2000 };
const order = async () => {
  const id = randomUUID();
  await createOrder({ id, amount: 3900, provider: "mock" });
  return id;
};
const rowText = async (id: string) => JSON.stringify(await (await db())("select * from orders where id = $1", [id]));

test("동시에 여러 번 불러도 풀이는 한 번만 쓴다", async () => {
  const id = await order();
  let calls = 0;
  const slow = async () => { calls++; await new Promise((r) => setTimeout(r, 40)); return good(); };
  const all = await Promise.all([1, 2, 3].map(() => readOnce(id, input, slow, care, fast)));
  assert.equal(calls, 1);
  assert.deepEqual(all[1], all[0]);
  assert.equal((await savedOf(id)).status, "done");
});
test("생년월일과 고민 원문은 저장하지 않는다", async () => {
  const id = await order();
  await readOnce(id, input, good, care, fast);
  const text = await rowText(id);
  assert.match(text, /서연/);
  for (const secret of ["19970314", "19981102", "08:20", input.concern]) assert.ok(!text.includes(secret), secret);
});
test("실패하면 다시 시도할 수 있고, 다른 고민으로는 못 쓴다", async () => {
  const id = await order();
  await assert.rejects(readOnce(id, input, async () => { throw new Error("AI 오류"); }, care, fast), /AI 오류/);
  assert.equal((await savedOf(id)).status, "waiting");
  assert.equal((await readOnce(id, input, good, care, fast)).kind, "reading");
  await assert.rejects(readOnce(id, { ...input, concern: "전혀 다른 고민이야" }, good, care, fast), /새로 결제/);
});
test("위험한 고민은 내용을 남기지 않는다", async () => {
  const id = await order();
  await readOnce(id, input, async () => care, care, fast);
  assert.deepEqual(await savedOf(id), { status: "care" });
  assert.ok(!(await rowText(id)).includes("서연"));
  assert.deepEqual(await readOnce(id, input, good, care, fast), care);
});
test("지우거나 기간이 지나면 풀이가 사라지고 결제 기록만 남는다", async () => {
  const [a, b] = [await order(), await order()];
  for (const id of [a, b]) await readOnce(id, input, good, care, fast);
  await erase(a);
  await assert.rejects(savedOf(a), /지운 풀이/);
  await (await db())("update orders set expires_at = now() - interval '1 day' where id = $1", [b]);
  await assert.rejects(savedOf(b), /찾지 못했어요/);
  await order(); // 새 주문이 들어올 때 지난 풀이를 지운다
  for (const id of [a, b]) {
    const text = await rowText(id);
    assert.ok(text.includes("3900") && !text.includes("서연"));
  }
});
test("결제하지 않은 주문은 열 수 없다", async () => {
  await assert.rejects(readOnce(randomUUID(), input, good, care, fast), /찾지 못했어요/);
});
