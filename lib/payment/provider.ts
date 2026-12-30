import type { CheckoutSession } from "../types";
import { mockProvider } from "./mock";

/**
 * 결제사 하나가 구현할 것. 화면과 풀이 라우트는 이 인터페이스만 안다.
 *
 * 토스페이먼츠를 붙일 때
 * 1. toss.ts에서 approve()를 구현한다. 토스 결제 승인 API를 서버에서 부르고,
 *    승인된 금액이 PRICE와 같은지 반드시 확인한다.
 * 2. components/PaymentSheet.tsx의 결제 버튼에서 토스 결제창을 띄운다.
 * 3. 아래 getProvider에 연결한다.
 */
export interface PaymentProvider {
  name: CheckoutSession["provider"];
  /** 결제가 실제로 끝났는지 서버에서 확인한다. 실패하면 예외를 던진다 */
  approve(p: { orderId: string; amount: number; paymentKey?: string }): Promise<void>;
}

/** 임시 가격 */
export const PRICE = 3900;

export function getProvider(): PaymentProvider {
  if (process.env.NODE_ENV === "production" && process.env.ALLOW_MOCK_PAYMENT !== "1")
    throw new Error("운영 환경에 결제사가 연결되지 않았습니다.");
  return mockProvider;
}
