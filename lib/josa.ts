/** 이름 뒤에 받침에 맞는 조사를 붙인다. 한글이 아니면 받침이 없는 것으로 본다 */
const PAIRS = { 은: ["은", "는"], 이: ["이", "가"], 도: ["도", "도"], 아: ["아", "야"], 이랑: ["이랑", "랑"], 을: ["을", "를"] } as const;

export function josa(word: string, kind: keyof typeof PAIRS) {
  const code = word.charCodeAt(word.length - 1) - 0xac00;
  const batchim = code >= 0 && code <= 11171 && code % 28 !== 0;
  return word + PAIRS[kind][batchim ? 0 : 1];
}
