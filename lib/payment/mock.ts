import type { PaymentProvider } from "./provider";

/** 돈이 오가지 않는 목업. 항상 승인한다 */
export const mockProvider: PaymentProvider = {
  name: "mock",
  free: true,
  async approve() {},
  async refund() {},
};
