import { createHmac } from "node:crypto";
import { db } from "./db";
import { getProvider } from "./payment/provider";
import { secret } from "./payment/token";
import type { BirthInput, People, Reading, ReadingResult } from "./types";
import { InputError } from "./validate";

/** 풀이를 보관하는 날. 열람권도 같은 기간만 쓸 수 있다 */
export const KEEP_DAYS = 90;
/** 풀이를 쓰다가 서버가 죽었다고 보고 다시 맡는 시간. maxDuration보다 길어야 한다 */
const CLAIM_MINUTES = 4;

interface Row {
  status: "paid" | "done" | "care" | "deleted";
  input_mac: string | null;
  people: People | null;
  reading: Reading | null;
  making: boolean;
}

const macOf = (input: BirthInput) => createHmac("sha256", secret()).update(JSON.stringify(input)).digest("base64url");
const ERASE = "status = case when status = 'care' then status else 'deleted' end, people = null, reading = null, input_mac = null";

/** 결제가 확인된 주문을 남긴다. 같은 주문을 두 번 승인해도 한 줄이다. 기간이 지난 풀이도 이때 지운다 */
export async function createOrder(o: { id: string; amount: number; provider: string; paymentKey?: string }) {
  const q = await db();
  await q(
    `insert into orders (id, amount, provider, payment_key, expires_at)
     values ($1, $2, $3, $4, now() + make_interval(days => $5)) on conflict (id) do nothing`,
    [o.id, o.amount, o.provider, o.paymentKey ?? null, KEEP_DAYS],
  );
  await q(`update orders set ${ERASE} where expires_at < now() and (reading is not null or input_mac is not null)`);
}

/** 이미 남긴 주문인지 */
export const exists = async (id: string) => (await (await db())("select 1 from orders where id = $1", [id])).length > 0;

/**
 * 최근 24시간 동안 연 풀이가 DAILY_LIMIT에 닿았으면 돈을 받기 전에 막는다. AI 비용이 갑자기 불어나지 않게 한다.
 * 정하지 않으면 공짜로 풀이를 만들 수 있는 테스트 결제에서만 30개로 막는다.
 */
export async function checkDailyLimit(free: boolean) {
  const limit = Number(process.env.DAILY_LIMIT || (free ? 30 : Infinity));
  if (Number.isNaN(limit)) throw new Error("DAILY_LIMIT은 숫자여야 합니다.");
  const [{ n }] = await (await db())<{ n: number }>("select count(*)::int as n from orders where created_at > now() - interval '1 day'");
  if (n >= limit) throw new InputError("오늘 준비한 풀이가 다 나갔어요. 내일 다시 와 주세요.");
}

async function find(id: string): Promise<Row> {
  const [row] = await (await db())<Row>(
    `select status, input_mac, people, reading,
       (status = 'paid' and claimed_at is not null and claimed_at > now() - make_interval(mins => $2)) as making
     from orders where id = $1 and expires_at > now()`,
    [id, CLAIM_MINUTES],
  );
  if (!row) throw new InputError("풀이를 찾지 못했어요. 보관 기간이 지났을 수 있어요.");
  if (row.status === "deleted") throw new InputError("지운 풀이예요.");
  return row;
}

export type Saved =
  | { status: "done"; people: People; reading: Reading }
  | { status: "care" }
  /** making: 지금 쓰고 있다. waiting: 고민을 아직 못 받았거나 쓰다가 실패했다 */
  | { status: "making" | "waiting" };

export async function savedOf(id: string): Promise<Saved> {
  const row = await find(id);
  if (row.status === "care") return { status: "care" };
  if (row.reading && row.people) return { status: "done", people: row.people, reading: row.reading };
  return { status: row.making ? "making" : "waiting" };
}

/**
 * 결제 한 건에 AI 호출 한 번. 먼저 온 요청 하나만 풀이를 쓰고, 나머지는 끝날 때까지 기다렸다가 같은 풀이를 받는다.
 * 실패하면 맡은 표시를 지워서 다시 시도할 수 있게 한다.
 */
export async function readOnce(
  id: string,
  input: BirthInput,
  make: () => Promise<ReadingResult>,
  care: ReadingResult,
  { every = 1500, limit = 170_000 } = {},
): Promise<ReadingResult> {
  const q = await db();
  const mac = macOf(input);
  for (const end = Date.now() + limit; Date.now() < end; await new Promise((r) => setTimeout(r, every))) {
    const row = await find(id);
    if (row.status === "care") return care;
    if (row.input_mac && row.input_mac !== mac) throw new InputError("다른 고민으로 결제한 풀이예요. 새 고민은 새로 결제해 주세요.");
    if (row.reading) return { kind: "reading", reading: row.reading };
    const mine = await q(
      `update orders set claimed_at = now(), input_mac = $2
       where id = $1 and status = 'paid' and (claimed_at is null or claimed_at <= now() - make_interval(mins => $3)) returning id`,
      [id, mac, CLAIM_MINUTES],
    );
    if (!mine.length) continue;
    try {
      const result = await make();
      if (result.kind === "care") {
        // 위험한 고민은 도움을 안내했다는 것만 남기고 내용은 남기지 않는다
        await q("update orders set status = 'care', input_mac = null where id = $1", [id]);
      } else {
        const people: People = { name: input.name, gender: input.gender, them: input.partner.name };
        await q("update orders set status = 'done', people = $2, reading = $3 where id = $1 and status = 'paid'", [
          id, JSON.stringify(people), JSON.stringify(result.reading),
        ]);
      }
      return result;
    } catch (e) {
      await q("update orders set claimed_at = null where id = $1 and status = 'paid'", [id]).catch(() => {});
      throw e;
    }
  }
  throw new InputError("풀이를 아직 쓰고 있어요. 잠시 뒤에 다시 불러와 주세요.");
}

/** AI가 위험한 고민으로 걸러서 풀이를 주지 않은 결제를 전액 취소한다. 실패하면 다음에 열 때 다시 시도한다. 취소됐으면 true */
export async function refundCare(id: string): Promise<boolean> {
  const q = await db();
  const [o] = await q<{ provider: string; payment_key: string | null; refunded_at: Date | null }>(
    "select provider, payment_key, refunded_at from orders where id = $1 and status = 'care'", [id],
  );
  if (!o) return false;
  if (o.refunded_at) return true;
  try {
    const provider = getProvider();
    if (provider.name !== o.provider) throw new Error(`${o.provider} 결제를 ${provider.name}로 취소할 수 없음`);
    await provider.refund({ orderId: id, paymentKey: o.payment_key, reason: "풀이를 제공하지 않음" });
    await q("update orders set refunded_at = now() where id = $1", [id]);
    return true;
  } catch (e) {
    console.error("환불 실패. 직접 취소해야 할 수 있음:", id, e);
    return false;
  }
}

/** 손님이 지웠다. 결제 기록만 남는다 */
export async function erase(id: string) {
  await (await db())(`update orders set ${ERASE} where id = $1`, [id]);
}
