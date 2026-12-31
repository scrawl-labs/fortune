import { cookies } from "next/headers";
import { Home } from "@/components/Home";
import { canBuy, INVITE_COOKIE } from "@/lib/invite";

export default async function Page() {
  return <Home soon={!canBuy((await cookies()).get(INVITE_COOKIE)?.value)} />;
}
