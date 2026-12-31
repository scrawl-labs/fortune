import { db } from "./db";
import type { Vote } from "./types";
import { InputError } from "./validate";

/** 답을 날짜별 숫자로만 센다. 누가 눌렀는지는 모르고, 일부러 여러 번 보내는 것도 막지 않으니 대략의 숫자로 본다 */
export async function addVote(vote: unknown): Promise<void> {
  if (vote !== "yes" && vote !== "no") throw new InputError("들을래와 아니 중에 골라 주세요.");
  await (await db())(
    `insert into votes (day, answer, n) values ((now() at time zone 'Asia/Seoul')::date, $1, 1)
     on conflict (day, answer) do update set n = votes.n + 1`,
    [vote satisfies Vote],
  );
}

/** 날짜별 숫자. 최근 날짜부터 */
export const countVotes = async () =>
  (await db())<{ day: string; yes: number; no: number }>(
    `select day::text as day, coalesce(sum(n) filter (where answer = 'yes'), 0)::int as yes, coalesce(sum(n) filter (where answer = 'no'), 0)::int as no
     from votes group by day order by votes.day desc`,
  );
