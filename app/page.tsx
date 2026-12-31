import { cookies } from "next/headers";
import { Home } from "@/components/Home";
import { canBuy, INVITE_COOKIE } from "@/lib/invite";
import { PRICE } from "@/lib/payment/provider";

export default async function Page() {
  return <Home pollPrice={canBuy((await cookies()).get(INVITE_COOKIE)?.value) ? undefined : PRICE} />;
}
