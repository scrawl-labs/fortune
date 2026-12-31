import assert from "node:assert/strict";
import { test } from "node:test";
import { db } from "../lib/db";
import { addVote, countVotes } from "../lib/votes";

delete process.env.DATABASE_URL; // 진짜 DB를 건드리지 않는다

test("누른 답을 날짜별 숫자로만 센다", async () => {
  assert.deepEqual(await countVotes(), []);
  await Promise.all(["yes", "yes", "no", "yes"].map(addVote));
  const days = await countVotes();
  assert.equal(days.length, 1);
  assert.equal(days[0].yes, 3);
  assert.equal(days[0].no, 1);
  const rows = await (await db())<Record<string, unknown>>("select * from votes");
  assert.deepEqual(Object.keys(rows[0]).sort(), ["answer", "day", "n"]);
});

test("다른 값은 받지 않는다", async () => {
  for (const bad of ["maybe", "", null, undefined, 1, { a: 1 }]) await assert.rejects(addVote(bad), /골라 주세요/);
});
