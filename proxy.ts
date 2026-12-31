import { createHash } from "node:crypto";
import type { NextRequest } from "next/server";

/**
 * 출시 전에 초대받은 사람만 들어오게 막는다. INVITE_CODE를 비우면 누구나 들어온다.
 * /?invite=코드 링크로 한 번 들어오면 30일 동안 이 브라우저를 기억한다.
 */
const COOKIE = "invited";
const hash = (code: string) => createHash("sha256").update(`invite:${code}`).digest("base64url");

const CLOSED = `<!doctype html><html lang="ko"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><meta name="robots" content="noindex"><title>무슨 일 있어?</title>
<body style="margin:0;min-height:100vh;display:grid;place-content:center;text-align:center;padding:24px;font:17px/1.6 sans-serif;color:#1c1f25;word-break:keep-all"><b style="font-size:24px">아직 준비 중이에요</b><p>지금은 초대 링크를 받은 분만 들어올 수 있어요.</p></body></html>`;

export function proxy(req: NextRequest) {
  const code = process.env.INVITE_CODE;
  if (!code) return;
  const url = req.nextUrl;
  if (hash(url.searchParams.get("invite") ?? "") === hash(code)) {
    return new Response(null, {
      status: 307,
      headers: {
        location: new URL(url.pathname, url).toString(), // 같은 주소라 Next가 상대 경로로 바꿔 보낸다
        "cache-control": "no-store",
        "set-cookie": `${COOKIE}=${hash(code)}; Path=/; Max-Age=${30 * 24 * 60 * 60}; HttpOnly; Secure; SameSite=Lax`,
      },
    });
  }
  if (req.cookies.get(COOKIE)?.value === hash(code)) return;
  if (url.pathname.startsWith("/api/")) return Response.json({ error: "초대 링크로 다시 들어와 주세요." }, { status: 403, headers: { "cache-control": "no-store" } });
  return new Response(CLOSED, { status: 403, headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" } });
}

// /healthz는 서버가 살아 있는지 배포 환경이 확인하는 주소다
export const config = { matcher: "/((?!_next/static|healthz).*)" };
