import type { BirthInput, Who } from "@/lib/types";

/**
 * 이 브라우저에서 산 풀이의 목록. 풀이는 서버 DB에 있고 여기에는 링크와 이름만 둔다.
 * 저장이 막힌 브라우저에서는 조용히 빈 목록이 된다.
 */
export interface Purchase { token: string; names: string; at: number; order?: string }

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
export const remember = (token: string, names: string, order?: string) =>
  write(local, LIST, [{ token, names, order, at: Date.now() }, ...listPurchases().filter((p) => p.token !== token)]);

interface Pending { token: string; input: BirthInput; who: Who; resume?: boolean }

/**
 * 결제창에 다녀오거나 풀이를 받기 전에 새로고침해도 이어지게, 적은 내용을 이 탭에만 잠깐 둔다. 풀이가 오면 지운다.
 * token은 결제 전에는 주문서, 결제 뒤에는 열람권이다.
 */
export const holdPending = (token: string, input: BirthInput, who: Who) => write(session, PENDING, { token, input, who } satisfies Pending);
const pending = () => read<Pending | null>(session, PENDING, null);
export const pendingFor = (token: string) => {
  const p = pending();
  return p?.token === token ? p.input : null;
};
/** 먼저 듣겠다고 고른 캐릭터 */
export const pendingWho = (): Who => pending()?.who ?? "nuna";
/** 결제창으로 떠나기 전에 부른다. 결제를 안 끝내고 첫 화면으로 오면(뒤로 가기 포함) 적은 내용을 되살린다 */
export const holdOrder = (ticket: string, input: BirthInput, who: Who) => write(session, PENDING, { token: ticket, input, who, resume: true } satisfies Pending);
export const takeResumed = () => {
  const p = pending();
  if (!p?.resume) return null;
  dropPending();
  return p.input;
};
export const dropPending = () => {
  try {
    session().removeItem(PENDING);
  } catch { /* 위와 같다 */ }
};
