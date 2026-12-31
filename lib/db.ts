import { Pool } from "pg";

/** 주문과 풀이를 두는 Postgres(Neon). 연결을 아는 파일은 여기뿐이다 */
export type Query = <T>(text: string, params?: unknown[]) => Promise<T[]>;

/**
 * 한 줄이 결제 한 건.
 * people과 reading에는 이름과 풀이 글이 있다. 생년월일, 태어난 시간, 고민 원문은 넣지 않는다.
 * input_mac은 같은 고민인지 확인하는 서명값이라 원래 내용으로 되돌릴 수 없다.
 */
const SCHEMA = `create table if not exists orders (
  id uuid primary key,
  amount integer not null,
  provider text not null,
  payment_key text,
  status text not null default 'paid' check (status in ('paid', 'done', 'care', 'deleted')),
  input_mac text,
  claimed_at timestamptz,
  people jsonb,
  reading jsonb,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null,
  refunded_at timestamptz
)`;
/** "이 값이면 들을래?"를 날짜와 답별로 센 숫자. 누른 사람 정보는 없다 */
const VOTES = `create table if not exists votes (
  day date not null,
  answer text not null check (answer in ('yes', 'no')),
  n integer not null,
  primary key (day, answer)
)`;
/** 먼저 만든 표에 나중에 더한 칸 */
const LATER = "alter table orders add column if not exists refunded_at timestamptz";

async function connect(): Promise<Query> {
  const url = process.env.DATABASE_URL;
  let query: Query;
  if (url) {
    // pg는 지금도 require를 verify-full로 다룬다. 뜻을 분명히 적어서 경고를 없앤다
    const pool = new Pool({ connectionString: url.replace("sslmode=require", "sslmode=verify-full"), max: 5 });
    pool.on("error", (e) => console.error("DB 연결이 끊김", e.message)); // 쉬던 연결이 끊겨도 서버는 계속 돈다
    query = async <T>(text: string, params?: unknown[]) => (await pool.query(text, params)).rows as T[];
  } else {
    if (process.env.NODE_ENV === "production" && process.env.ALLOW_MOCK_PAYMENT !== "1") throw new Error("DATABASE_URL이 필요합니다.");
    // 개발용. 메모리에만 있어서 서버를 끄면 사라진다
    const { PGlite } = await import("@electric-sql/pglite");
    const lite = new PGlite();
    query = async <T>(text: string, params?: unknown[]) => (await lite.query<T>(text, params)).rows;
  }
  await query(SCHEMA);
  await query(LATER);
  await query(VOTES);
  return query;
}

const shared = globalThis as { yeonaeDb?: Promise<Query> };

export async function db(): Promise<Query> {
  shared.yeonaeDb ??= connect();
  try {
    return await shared.yeonaeDb;
  } catch (e) {
    shared.yeonaeDb = undefined; // 다음 요청에서 다시 연결한다
    throw e;
  }
}
