import { randomUUID } from "node:crypto";
import { db } from "../lib/db";
import { createOrder, erase, readOnce, savedOf } from "../lib/orders";
import { buildSampleReading } from "../lib/template";
import { parseInput } from "../lib/validate";

/** Neon에 연결해 표를 만들고, 시험용 풀이 하나를 저장했다가 지운다. 실행: npm run check-db */
async function main() {
  if (!process.env.DATABASE_URL) throw new Error(".env.local에 DATABASE_URL이 없습니다.");
  const id = randomUUID();
  const input = parseInput({ name: "시험", gender: "M", birth: "19970314", calendar: "solar", time: "08:20", partner: {}, concern: "저장이 되는지 확인" });
  const care = { kind: "care", message: "" } as const;
  await createOrder({ id, amount: 0, provider: "check" });
  try {
    await readOnce(id, input, async () => ({ kind: "reading", reading: buildSampleReading(input) }), care);
    const saved = await savedOf(id);
    if (saved.status !== "done" || saved.people.name !== "시험") throw new Error("저장한 풀이를 다시 읽지 못했습니다.");
    await erase(id);
    console.log("통과: 연결, 저장, 다시 읽기, 지우기가 모두 됩니다.");
  } finally {
    await (await db())("delete from orders where id = $1", [id]);
  }
}
main().then(() => process.exit(0), (e) => {
  // 접속 주소에는 비밀번호가 있어서 오류 문장만 보여준다
  console.error("실패:", e instanceof Error ? e.message : "알 수 없는 오류");
  process.exit(1);
});
