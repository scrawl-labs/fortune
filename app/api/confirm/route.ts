import { handle } from "@/lib/http";
import { getProvider, PRICE } from "@/lib/payment/provider";
import { sign, verify } from "@/lib/payment/token";
import { InputError } from "@/lib/validate";

export const POST = (req: Request) =>
  handle(async () => {
    const { orderId, paymentKey } = await req.json();
    const id = verify("order", orderId);
    if (!id) throw new InputError("주문이 만료됐어요. 다시 결제해 주세요.");
    await getProvider().approve({ orderId: id, amount: PRICE, paymentKey });
    return { token: sign("access", id, 60 * 60) };
  });
