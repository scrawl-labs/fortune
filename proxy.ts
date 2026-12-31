import type { NextRequest } from "next/server";
import { INVITE_COOKIE, invitation } from "./lib/invite";

/** 초대 링크(/?invite=코드)로 들어오면 쿠키를 심고 주소에서 코드를 지운다 */
export function proxy(req: NextRequest) {
  const url = req.nextUrl;
  const value = invitation(url.searchParams.get("invite"));
  if (!value) return;
  return new Response(null, {
    status: 307,
    headers: {
      location: new URL(url.pathname, url).toString(), // 같은 주소라 Next가 상대 경로로 바꿔 보낸다
      "cache-control": "no-store",
      "set-cookie": `${INVITE_COOKIE}=${value}; Path=/; Max-Age=${30 * 24 * 60 * 60}; HttpOnly; Secure; SameSite=Lax`,
    },
  });
}

export const config = { matcher: "/((?!_next/static|healthz).*)" };
