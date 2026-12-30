import { createReading } from "@/lib/ai/reading";
import { careAfterPaid, careMessage, CARE_BOTH } from "@/lib/care";
import { after } from "next/server";
import { handle, streamLines } from "@/lib/http";
import { readOnce, refundCare } from "@/lib/orders";
import { verify } from "@/lib/payment/token";
import { calculateSaju } from "@/lib/saju/calculate";
import { buildSampleReading } from "@/lib/template";
import type { BirthInput, Draft, ReadingResult } from "@/lib/types";
import { InputError, parseInput } from "@/lib/validate";

export const maxDuration = 180;

export const POST = (req: Request) =>
  handle(async () => {
    const body = await req.json();
    const id = verify("access", body.token);
    if (!id) throw new InputError("결제가 확인되지 않았어요.");
    const input = parseInput(body.input);
    const { response, done } = streamLines(async (send) => {
      const result = await readOnce(id, input, () => make(input, send), { kind: "care", message: CARE_BOTH });
      return result.kind === "care" ? { kind: "care", message: careAfterPaid(await refundCare(id)) } : result;
    });
    after(() => done); // 손님이 새로고침해도 끝까지 써서 저장한다
    return response;
  });

async function make(input: BirthInput, onDraft: (d: Draft) => void): Promise<ReadingResult> {
  const care = careMessage(input.concern);
  if (care) return { kind: "care", message: care };
  if (!process.env.ANTHROPIC_API_KEY) {
    if (process.env.NODE_ENV === "production") throw new Error("ANTHROPIC_API_KEY가 필요합니다.");
    return { kind: "reading", reading: buildSampleReading(input) };
  }
  const partner = input.partner.birth ? calculateSaju(input.partner.birth) : null;
  const reading = await createReading(input, calculateSaju(input), partner, onDraft);
  return reading ? { kind: "reading", reading } : { kind: "care", message: CARE_BOTH };
}
