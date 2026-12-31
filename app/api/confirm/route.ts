import { handle } from "@/lib/http";
import { checkDailyLimit, createOrder, KEEP_DAYS, exists } from "@/lib/orders";
import { getProvider, PRICE } from "@/lib/payment/provider";
import { sign, verify } from "@/lib/payment/token";
import { InputError } from "@/lib/validate";

export const maxDuration = 90;

export const POST = (req: Request) =>
  handle(async () => {
    const { ticket, paymentKey } = await req.json();
    const id = verify("order", ticket);
    if (!id) throw new InputError("주문이 만료됐어요. 다시 결제해 주세요.");
    const provider = getProvider();
    // DB가 안 되면 돈을 받기 전에 여기서 멈춘다. 이미 끝난 주문을 다시 확인하는 거면 개수를 세지 않는다
    if (!(await exists(id))) await checkDailyLimit(provider.free);
    // 승인 뒤 저장이 실패해도 같은 주문으로 다시 부르면 두 번 결제하지 않고 이어진다
    await provider.approve({ orderId: id, amount: PRICE, paymentKey });
    await createOrder({ id, amount: PRICE, provider: provider.name, paymentKey });
    return { token: sign("access", id, KEEP_DAYS * 24 * 60 * 60) };
  });
