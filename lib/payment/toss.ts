import { InputError } from "../validate";
import type { PaymentProvider } from "./provider";

/**
 * 토스페이먼츠 결제창형 결제. https://docs.tosspayments.com/guides/v2/payment-widget/integration-window
 * 결제창에서 돌아온 것만으로는 돈이 빠져나가지 않는다. 여기서 승인해야 끝난다. 시크릿 키는 서버에서만 쓴다.
 */
const API = "https://api.tosspayments.com/v1/payments";

interface Payment { status: string; orderId: string; totalAmount: number }
type Reply = { ok: true; payment: Payment } | { ok: false; code: string; message: string; status: number };

async function call(secretKey: string, path: string, body?: object, idempotencyKey?: string): Promise<Reply> {
  const res = await fetch(`${API}${path}`, {
    method: body ? "POST" : "GET",
    headers: {
      authorization: `Basic ${Buffer.from(`${secretKey}:`).toString("base64")}`,
      "content-type": "application/json",
      // 응답을 못 받아 다시 보내도 두 번 결제되거나 두 번 취소되지 않는다
      ...(idempotencyKey && { "idempotency-key": idempotencyKey }),
    },
    body: body && JSON.stringify(body),
    signal: AbortSignal.timeout(60_000),
  });
  const data = await res.json().catch(() => ({}));
  return res.ok
    ? { ok: true, payment: data as Payment }
    : { ok: false, status: res.status, code: String(data.code ?? "UNKNOWN"), message: String(data.message ?? "") };
}

/** 손님이 고칠 수 있는 문제(한도 초과, 카드 거절 등)만 토스가 준 문장을 그대로 보여준다 */
const OURS = /KEY|FORBIDDEN|UNAUTHORIZED|INVALID_REQUEST|ORDER|UNKNOWN|IDEMPOTENCY/;

export function tossProvider(clientKey: string, secretKey: string): PaymentProvider {
  const kind = (key: string) => key.split("_")[0];
  if (kind(clientKey) !== kind(secretKey)) throw new Error("토스 클라이언트 키와 시크릿 키의 종류(test, live)가 다릅니다.");
  return {
    name: "toss",
    clientKey,
    free: kind(clientKey) !== "live",
    async approve({ orderId, amount, paymentKey }) {
      if (!paymentKey) throw new InputError("결제 정보가 없어요. 다시 결제해 주세요.");
      const path = `/${encodeURIComponent(paymentKey)}`;
      let r = await call(secretKey, "/confirm", { paymentKey, orderId, amount }, orderId);
      if (!r.ok && (r.code === "ALREADY_PROCESSED_PAYMENT" || r.status >= 500)) {
        // 승인은 됐는데 답만 못 받았을 수 있다. 같은 멱등키로는 첫 오류가 그대로 돌아오니 실제 상태를 조회한다
        const now = await call(secretKey, path);
        if (now.ok && (now.payment.status === "DONE" || r.status < 500)) r = now;
      }
      if (!r.ok) {
        console.error("토스 승인 실패", r.status, r.code, r.message);
        if (r.code === "NOT_FOUND_PAYMENT_SESSION") throw new InputError("결제 시간이 지났어요. 돈은 빠져나가지 않았으니 다시 결제해 주세요.");
        if (r.status >= 500 || r.code === "IDEMPOTENT_REQUEST_PROCESSING") throw new InputError("결제를 확인하고 있어요. 잠시 뒤에 다시 확인을 눌러 주세요.");
        throw new InputError(OURS.test(r.code) || !r.message ? "결제하지 못했어요. 다시 결제해 주세요." : r.message);
      }
      const p = r.payment;
      if (p.orderId !== orderId || p.totalAmount !== amount) throw new Error(`토스 결제가 주문과 다름: ${orderId}`);
      if (p.status === "WAITING_FOR_DEPOSIT") {
        // 가상계좌는 나중에 입금돼서 바로 풀이를 줄 수 없다. 결제 어드민에서 꺼 두어야 한다
        await call(secretKey, `${path}/cancel`, { cancelReason: "가상계좌는 지원하지 않음" }, orderId);
        throw new InputError("가상계좌로는 결제할 수 없어요. 발급된 계좌에 입금하지 말고 다른 방법으로 결제해 주세요.");
      }
      if (p.status !== "DONE") throw new InputError("끝난 결제가 아니에요. 다시 결제해 주세요.");
    },
    async refund({ orderId, paymentKey, reason }) {
      if (!paymentKey) throw new Error(`paymentKey가 없어 취소하지 못함: ${orderId}`);
      const r = await call(secretKey, `/${encodeURIComponent(paymentKey)}/cancel`, { cancelReason: reason }, orderId);
      if (!r.ok && r.code !== "ALREADY_CANCELED_PAYMENT") throw new Error(`토스 취소 실패: ${r.code} ${r.message}`);
    },
  };
}
