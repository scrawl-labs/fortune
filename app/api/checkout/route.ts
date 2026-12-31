import { randomUUID } from "node:crypto";
import { cookies } from "next/headers";
import { handle } from "@/lib/http";
import { canBuy, INVITE_COOKIE } from "@/lib/invite";
import { checkDailyLimit } from "@/lib/orders";
import { getProvider, PRICE } from "@/lib/payment/provider";
import { sign } from "@/lib/payment/token";
import type { CheckoutSession } from "@/lib/types";
import { InputError } from "@/lib/validate";

export const POST = () =>
  handle(async (): Promise<CheckoutSession> => {
    // 주문표가 없으면 결제도 풀이도 못 하니 여기서만 막으면 된다
    if (!canBuy((await cookies()).get(INVITE_COOKIE)?.value)) throw new InputError("1:1 풀이는 곧 열려요.");
    const provider = getProvider();
    await checkDailyLimit(provider.free);
    const orderId = randomUUID();
    return {
      ticket: sign("order", orderId, 60 * 30),
      orderId,
      orderName: "1:1 사주 풀이",
      amount: PRICE, // 금액은 항상 서버가 정한다
      provider: provider.name,
      clientKey: provider.clientKey,
    };
  });
