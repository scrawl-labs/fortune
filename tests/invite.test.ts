import assert from "node:assert/strict";
import { test } from "node:test";
import { canBuy, invitation } from "../lib/invite";

test("초대받은 사람만 1:1을 산다", () => {
  const cookie = invitation("abcd", "abcd")!;
  assert.ok(canBuy(cookie, "abcd"));
  assert.ok(!canBuy(undefined, "abcd"));
  assert.ok(!canBuy("abcd", "abcd")); // 코드를 쿠키에 그대로 넣어도 안 된다
  assert.ok(!canBuy(cookie, "other")); // 암호를 바꾸면 전에 받은 초대는 끝난다
  assert.equal(invitation("nope", "abcd"), null);
  assert.equal(invitation(null, "abcd"), null);
});

test("암호를 비우면 누구나 산다", () => {
  assert.ok(canBuy(undefined, ""));
  assert.equal(invitation("", ""), null);
});
