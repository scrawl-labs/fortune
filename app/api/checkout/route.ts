import { randomUUID } from "node:crypto";
import { handle } from "@/lib/http";
import { checkDailyLimit } from "@/lib/orders";
import { getProvider, PRICE } from "@/lib/payment/provider";
import { sign } from "@/lib/payment/token";
import type { CheckoutSession } from "@/lib/types";

export const POST = () =>
  handle(async (): Promise<CheckoutSession> => {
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
