import { randomUUID } from "node:crypto";
import { handle } from "@/lib/http";
import { getProvider, PRICE } from "@/lib/payment/provider";
import { sign } from "@/lib/payment/token";
import type { CheckoutSession } from "@/lib/types";

export const POST = (req: Request) =>
  handle(async (): Promise<CheckoutSession> => {
    const { who } = await req.json();
    return {
      orderId: sign("order", randomUUID(), 60 * 30),
      orderName: who === "chingu" ? "1:1 팩폭 상담" : "1:1 내 편 상담",
      amount: PRICE, // 금액은 항상 서버가 정한다
      provider: getProvider().name,
    };
  });
