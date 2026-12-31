import { createHash } from "node:crypto";

/**
 * 결제를 열기 전에는 무료 단톡방만 누구나 쓰고, 1:1 풀이는 초대받은 사람만 산다. INVITE_CODE를 비우면 1:1도 누구나 산다.
 * /?invite=코드 링크로 한 번 들어오면 30일 동안 이 브라우저를 기억한다.
 */
export const INVITE_COOKIE = "invited";
const hash = (code: string) => createHash("sha256").update(`invite:${code}`).digest("base64url");

/** 1:1 풀이를 살 수 있는지 */
export const canBuy = (cookie: string | undefined, code = process.env.INVITE_CODE) => !code || cookie === hash(code);

/** 초대 코드가 맞으면 심을 쿠키 값, 틀리면 null */
export const invitation = (given: string | null, code = process.env.INVITE_CODE) =>
  code && given && hash(given) === hash(code) ? hash(code) : null;
