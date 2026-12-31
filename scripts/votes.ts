import { countVotes } from "../lib/votes";

/** "3,900원이면 들을래?"에 몇 명이 눌렀는지 본다. 실행: npm run votes */
async function main() {
  if (!process.env.DATABASE_URL) throw new Error(".env.local에 DATABASE_URL이 없습니다.");
  const days = await countVotes();
  const yes = days.reduce((n, d) => n + d.yes, 0);
  const no = days.reduce((n, d) => n + d.no, 0);
  if (yes + no === 0) return console.log("아직 아무도 누르지 않았습니다.");
  for (const d of days) console.log(`${d.day}  들을래 ${d.yes}  아니 ${d.no}`);
  console.log(`\n합계  들을래 ${yes}  아니 ${no}  (${yes + no}명 중 ${Math.round((yes / (yes + no)) * 100)}%가 들을래)`);
}
main().then(() => process.exit(0), (e) => {
  // 접속 주소에는 비밀번호가 있어서 오류 문장만 보여준다
  console.error("실패:", e instanceof Error ? e.message : "알 수 없는 오류");
  process.exit(1);
});
