import type { CheckoutSession } from "../types";
import { mockProvider } from "./mock";
import { tossProvider } from "./toss";

/** 결제사 하나가 구현할 것. 화면과 풀이 라우트는 이 인터페이스만 안다 */
export interface PaymentProvider {
  name: CheckoutSession["provider"];
  /** 브라우저에서 결제창을 여는 공개 키 */
  clientKey?: string;
  /** 돈이 안 나가는 시험용 결제인지 */
  free: boolean;
  /** 결제를 서버에서 확정한다. 금액과 주문이 다르거나 실패하면 예외를 던진다. 같은 주문으로 다시 불러도 한 번만 결제된다 */
  approve(p: { orderId: string; amount: number; paymentKey?: string }): Promise<void>;
  /** 전액 취소한다. 이미 취소됐으면 그냥 끝난다 */
  refund(p: { orderId: string; paymentKey: string | null; reason: string }): Promise<void>;
}

/** 임시 가격 */
export const PRICE = 3900;

export function getProvider(): PaymentProvider {
  const { TOSS_CLIENT_KEY: client, TOSS_SECRET_KEY: secret } = process.env;
  if (client && secret) return tossProvider(client, secret);
  if (client || secret) throw new Error("TOSS_CLIENT_KEY와 TOSS_SECRET_KEY가 둘 다 필요합니다.");
  if (process.env.NODE_ENV === "production" && process.env.ALLOW_MOCK_PAYMENT !== "1")
    throw new Error("운영 환경에 결제사가 연결되지 않았습니다.");
  return mockProvider;
}
