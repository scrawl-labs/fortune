import { handle } from "@/lib/http";
import { addVote } from "@/lib/votes";

/** "이 값이면 들을래?" 답 하나를 센다. 누른 사람 정보는 받지 않는다 */
export const POST = (req: Request) =>
  handle(async () => {
    await addVote((await req.json()).vote);
    return { ok: true };
  });
