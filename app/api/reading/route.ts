import { createReading } from "@/lib/ai/reading";
import { careMessage, CARE_VIOLENCE } from "@/lib/care";
import { handle } from "@/lib/http";
import { verify } from "@/lib/payment/token";
import { calculateSaju } from "@/lib/saju/calculate";
import { buildSampleReading } from "@/lib/template";
import type { ReadingResult } from "@/lib/types";
import { InputError, parseInput } from "@/lib/validate";

export const maxDuration = 180;

/**
 * 결제 한 건에 AI 호출 한 번. 새로고침이나 재시도는 저장된 결과를 돌려준다.
 * 메모리 저장이라 서버가 재시작되거나 서버리스면 사라진다. 출시 전에 DB나 Redis로 바꿀 것.
 */
const cache = new Map<string, Promise<ReadingResult>>();

export const POST = (req: Request) =>
  handle(async () => {
    const body = await req.json();
    const orderId = verify("access", body.token);
    if (!orderId) throw new InputError("결제가 확인되지 않았어요.");
    const input = parseInput(body.input);

    let job = cache.get(orderId);
    if (!job) {
      job = make(input);
      cache.set(orderId, job);
      job.then(
        // 처리방침에 적은 대로 1시간 뒤에 지운다. 열람권도 1시간이라 다시 만들 일은 없다
        () => setTimeout(() => cache.delete(orderId), 60 * 60 * 1000).unref(),
        () => cache.delete(orderId), // 실패한 결제는 다시 시도할 수 있게
      );
    }
    return job;
  });

async function make(input: ReturnType<typeof parseInput>): Promise<ReadingResult> {
  const care = careMessage(input.concern);
  if (care) return { kind: "care", message: care };
  if (!process.env.ANTHROPIC_API_KEY) {
    if (process.env.NODE_ENV === "production") throw new Error("ANTHROPIC_API_KEY가 필요합니다.");
    return { kind: "reading", reading: buildSampleReading(input) };
  }
  const partner = input.partner.birth ? calculateSaju(input.partner.birth) : null;
  const reading = await createReading(input, calculateSaju(input), partner);
  return reading ? { kind: "reading", reading } : { kind: "care", message: CARE_BOTH };
}

const CARE_BOTH = `${CARE_VIOLENCE} 죽고 싶을 만큼 힘들면 109에 전화해 줘.`;
