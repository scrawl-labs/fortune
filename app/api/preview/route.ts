import { handle } from "@/lib/http";
import { buildPreview } from "@/lib/template";
import { parseInput } from "@/lib/validate";

/** 무료 맛보기. AI를 부르지 않는다 */
export const POST = (req: Request) => handle(async () => buildPreview(parseInput(await req.json())));
