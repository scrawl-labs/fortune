import { careAfterPaid } from "@/lib/care";
import { handle } from "@/lib/http";
import { erase, refundCare, savedOf } from "@/lib/orders";
import { verify } from "@/lib/payment/token";
import { InputError } from "@/lib/validate";

async function idOf(req: Request) {
  const id = verify("access", (await req.json()).token);
  if (!id) throw new InputError("링크가 잘못됐거나 보관 기간이 지났어요.");
  return id;
}

/** 저장된 풀이 읽기. 열람권이 접속 기록에 남지 않게 주소가 아니라 본문으로 받는다 */
export const POST = (req: Request) =>
  handle(async () => {
    const id = await idOf(req);
    const saved = await savedOf(id);
    return saved.status === "care" ? { ...saved, message: careAfterPaid(await refundCare(id)) } : saved;
  });

export const DELETE = (req: Request) =>
  handle(async () => {
    await erase(await idOf(req));
    return { ok: true };
  });
