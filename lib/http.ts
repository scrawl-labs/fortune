import { InputError } from "./validate";

/** 입력 오류만 문장을 그대로 보여주고 나머지는 숨긴다 */
function messageOf(e: unknown) {
  if (e instanceof InputError) return e.message;
  console.error(e);
  return "잠깐 문제가 생겼어요. 다시 시도해 주세요.";
}

/** 라우트 공통 오류 처리 */
export async function handle(fn: () => Promise<unknown>): Promise<Response> {
  try {
    const body = await fn();
    return body instanceof Response ? body : Response.json(body);
  } catch (e) {
    return Response.json({ error: messageOf(e) }, { status: e instanceof InputError ? 400 : 500 });
  }
}

/**
 * 한 줄에 JSON 하나씩 보낸다. 중간 결과는 {draft}, 끝은 {result}나 {error}.
 * 손님이 창을 닫아도 work는 끝까지 간다. done을 after()에 넘겨서 서버가 먼저 꺼지지 않게 한다.
 */
export function streamLines(work: (send: (draft: unknown) => void) => Promise<unknown>): { response: Response; done: Promise<void> } {
  let open = true;
  let done = Promise.resolve();
  const body = new ReadableStream<Uint8Array>({
    start(controller) {
      const encoder = new TextEncoder();
      const line = (value: unknown) => {
        if (open) controller.enqueue(encoder.encode(`${JSON.stringify(value)}\n`));
      };
      done = work((draft) => line({ draft }))
        .then((result) => line({ result }), (e) => line({ error: messageOf(e) }))
        .then(() => {
          if (open) controller.close();
        });
    },
    cancel() {
      open = false;
    },
  });
  // no-transform: 압축하느라 모아 두지 않고 바로 보낸다
  const headers = { "content-type": "application/x-ndjson; charset=utf-8", "cache-control": "no-store, no-transform", "x-accel-buffering": "no" };
  return { response: new Response(body, { headers }), done };
}
