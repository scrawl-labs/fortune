import type { Element, Saju } from "../types";

export const STEM_HAP = ["갑기", "을경", "병신", "정임", "무계"];
export const BRANCH_CHUNG = ["자오", "축미", "인신", "묘유", "진술", "사해"];
export const BRANCH_HAP = ["자축", "인해", "묘술", "진유", "사신", "오미"];
/** 앞의 오행이 뒤를 낳는다 */
export const CYCLE: Element[] = ["목", "화", "토", "금", "수"];

export const has = (list: string[], a: string, b: string) => list.includes(a + b) || list.includes(b + a);

/** 두 사람의 일주만 놓고 보는 간단 궁합. 두 캐릭터가 같이 쓰는 문장 하나를 돌려준다 */
export function matchOf(me: Saju, partner: Saju): string {
  const [s1, b1] = me.dayPillar;
  const [s2, b2] = partner.dayPillar;
  if (has(STEM_HAP, s1, s2)) return "일간끼리 합이라 서로 끌리는 힘이 세. 대신 서로를 당연하게 여기기 쉬워";
  if (has(BRANCH_CHUNG, b1, b2)) return "일지끼리 충이라 생활 방식이 자주 부딪쳐. 안 될 사이라는 게 아니라 맞추는 데 시간이 걸리는 거야";
  if (has(BRANCH_HAP, b1, b2)) return "일지끼리 합이라 같이 있으면 편해. 대신 편해서 할 말을 미루기 쉬워";

  const day = (s: Saju) => CYCLE.indexOf(s.pillars.find((p) => p.label === "일주")!.elements![0]);
  switch ((day(partner) - day(me) + 5) % 5) {
    case 0: return "둘 다 타고난 기운이 같아서 말이 잘 통해. 대신 고집부리는 것도 똑같아";
    case 1: return "네 기운이 상대를 살려 주는 사이라 네가 더 챙기게 돼. 대신 네가 먼저 지치기 쉬워";
    case 2: return "네가 끌고 가기 쉬운 사이야. 대신 상대는 눌린다고 느낄 수 있어";
    case 3: return "상대 말에 네가 쉽게 흔들리는 사이야. 대신 그만큼 자극도 되고";
    default: return "상대가 너를 받쳐 주는 사이야. 대신 네가 받는 걸 당연하게 여기기 쉬워";
  }
}
