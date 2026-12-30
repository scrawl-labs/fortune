import type { BirthInput } from "@/lib/types";

/**
 * 이 브라우저에서 산 풀이의 목록. 풀이는 서버 DB에 있고 여기에는 링크와 이름만 둔다.
 * 저장이 막힌 브라우저에서는 조용히 빈 목록이 된다.
 */
export interface Purchase { token: string; names: string; at: number }

const LIST = "yeonae:purchases";
const PENDING = "yeonae:pending";
const KEEP = 90 * 24 * 60 * 60 * 1000;

function read<T>(area: () => Storage, key: string, empty: T): T {
  try {
    return (JSON.parse(area().getItem(key) ?? "null") as T) ?? empty;
  } catch {
    return empty;
  }
}
function write(area: () => Storage, key: string, value: unknown) {
  try {
    area().setItem(key, JSON.stringify(value));
  } catch { /* 저장이 막혀 있어도 지금 화면은 그대로 쓴다 */ }
}
const local = () => window.localStorage;
const session = () => window.sessionStorage;

export const listPurchases = () => read<Purchase[]>(local, LIST, []).filter((p) => Date.now() - p.at < KEEP);
export const forget = (token: string) => write(local, LIST, listPurchases().filter((p) => p.token !== token));
export const remember = (token: string, names: string) =>
  write(local, LIST, [{ token, names, at: Date.now() }, ...listPurchases().filter((p) => p.token !== token)]);

/** 풀이를 받기 전에 새로고침해도 이어서 받게, 보낸 내용을 이 탭에만 잠깐 둔다. 풀이가 오면 지운다 */
export const holdPending = (token: string, input: BirthInput) => write(session, PENDING, { token, input });
export const pendingFor = (token: string) => {
  const p = read<{ token: string; input: BirthInput } | null>(session, PENDING, null);
  return p?.token === token ? p.input : null;
};
export const dropPending = () => {
  try {
    session().removeItem(PENDING);
  } catch { /* 위와 같다 */ }
};
