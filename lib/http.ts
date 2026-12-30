import { InputError } from "./validate";

/** 라우트 공통 오류 처리. 입력 오류만 문장을 그대로 보여주고 나머지는 숨긴다 */
export async function handle(fn: () => Promise<unknown>): Promise<Response> {
  try {
    return Response.json(await fn());
  } catch (e) {
    if (e instanceof InputError) return Response.json({ error: e.message }, { status: 400 });
    console.error(e);
    return Response.json({ error: "잠깐 문제가 생겼어요. 다시 시도해 주세요." }, { status: 500 });
  }
}
