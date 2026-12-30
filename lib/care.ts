/**
 * 사주로 다루면 안 되는 고민을 거른다.
 * 특히 폭력을 겪는 사람에게 "네가 잘못했어"라고 말하는 일이 없도록, 풀이보다 먼저 확인한다.
 * 키워드라 놓치는 문장이 있으므로 유료 풀이에서는 AI가 한 번 더 판단한다. (lib/ai/reading.ts의 care)
 */
const SELF_HARM = /자살|자해|죽고\s*싶|죽을래|죽어\s*버리|살기\s*싫|사라지고\s*싶|목숨/;
const VIOLENCE = /때려|때렸|때린|(?<!멍\s*)때리|(?<!바람\s*)맞았어|폭행|폭력|스토킹|스토커|협박|강제로|성추행|성폭|강간|감금|목을?\s*조/;

export const CARE_SELF_HARM =
  "이건 사주로 넘길 얘기가 아니야. 많이 힘들었겠다. 지금 혼자 버티지 말고 109(자살예방 상담전화)에 전화해 줘. 24시간 받아. 바로 위험한 상황이면 119야.";
export const CARE_VIOLENCE =
  "이건 네 잘못도, 사주 탓도 아니야. 풀이는 여기서 멈출게. 1366(여성긴급전화)에서 24시간 상담받을 수 있고, 지금 위험하면 바로 112에 전화해 줘.";

export const CARE_BOTH = `${CARE_VIOLENCE} 죽고 싶을 만큼 힘들면 109에 전화해 줘.`;

/** 결제한 뒤에 걸러졌을 때 */
export const careAfterPaid = (refunded: boolean) => `${CARE_BOTH} ${refunded ? "결제는 전부 취소했어." : "결제 취소는 아직 처리하고 있어."}`;

export function careMessage(concern: string): string | null {
  if (SELF_HARM.test(concern)) return CARE_SELF_HARM;
  if (VIOLENCE.test(concern)) return CARE_VIOLENCE;
  return null;
}
