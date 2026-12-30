import type { CheckoutSession } from "@/lib/types";

/**
 * 토스 결제창을 띄운다. 결제하면 /pay로 옮겨 가므로 돌아오지 않는다.
 * 손님이 창을 닫으면 false, 열지 못하거나 결제를 시작하지 못하면 예외.
 */
export async function openToss(session: CheckoutSession): Promise<false> {
  const { ANONYMOUS, loadTossPayments } = await import("@tosspayments/tosspayments-sdk");
  const widgets = (await loadTossPayments(session.clientKey!)).widgets({ customerKey: ANONYMOUS });
  await widgets.setAmount({ value: session.amount, currency: "KRW" });
  const { orderId, orderName } = session;
  const paymentWindow = await widgets.renderPaymentWindow({ orderName, variantKey: { paymentMethod: "DEFAULT", agreement: "AGREEMENT" } });
  const back = `${window.location.origin}/pay?order=${encodeURIComponent(session.ticket)}`;
  try {
    return await new Promise<false>((resolve, reject) => {
      paymentWindow.on("cancel", async () => resolve(false));
      paymentWindow.on("paymentRequest", async () => {
        await widgets.requestPayment({ orderId, orderName, successUrl: back, failUrl: back }).catch(reject);
      });
    });
  } finally {
    await paymentWindow.destroy().catch(() => {});
  }
}
