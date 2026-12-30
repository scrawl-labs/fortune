import { josa } from "../josa";
import type { Compare, Element, Saju } from "../types";
import { BRANCH_CHUNG, BRANCH_HAP, CYCLE, STEM_HAP, has } from "./match";

/** 두 사주를 글자 단위로 비교한다. 전부 계산과 정적 문장이라 AI 비용이 들지 않는다. 문구는 이 서비스 말투로 쓴 초안 */

interface Trait {
  image: string;
  core: string;
  contact: string;
  fight: string;
  need: string;
  /** 이런 상대가 [답장이 늦을 때, 싸웠을 때, 나를 서운하게 할 때] 하면 좋은 행동 */
  tips: readonly [string, string, string];
}

/** 일간(태어난 날의 첫 글자) 오행별 연애 스타일 */
export const TRAIT: Record<Element, Trait> = {
  목: {
    image: "나무", core: "좋아하면 관계가 앞으로 나아가는지부터 봐",
    contact: "연락은 먼저 하는 편인데, 반응이 없으면 더 밀거나 아예 뚝 끊어",
    fight: "싸울 때 굽히는 걸 지는 걸로 느껴서 사과가 늦어", need: "다음에 뭘 같이 할지가 보이면 안심해",
    tips: ["재촉하지 말고 다음에 같이 할 일을 하나 던져", "이겼다는 티를 내지 말고 앞으로 어떻게 할지만 정해", "돌려 말하지 말고 바라는 걸 하나로 말해"],
  },
  화: {
    image: "불", core: "좋으면 바로 티가 나고 상대 반응도 바로 보고 싶어 해",
    contact: "연락은 온도가 중요해서 답장이 짧으면 식었다고 느껴",
    fight: "싸우면 그 자리에서 터뜨리고 금방 풀려. 상대는 아직 안 풀렸는데", need: "좋다는 말을 자주 들으면 안심해",
    tips: ["길게 따지지 말고 반가운 티를 먼저 내", "그 자리에서 결론 내지 말고 한 시간만 쉬었다가 얘기해", "그때 기분을 바로, 짧게 말해"],
  },
  토: {
    image: "흙", core: "천천히 믿고, 한번 믿으면 오래 가",
    contact: "연락은 꾸준한 게 중요해. 말수는 적어도 끊기지는 않는 쪽이야",
    fight: "싸우면 참다가 고집으로 버텨. 괜찮다고 하는데 안 괜찮은 거야", need: "약속한 걸 그대로 지켜 주면 안심해",
    tips: ["매일 재촉하지 말고 정해진 시간에 한 번만 연락해", "괜찮다는 말을 그대로 믿지 말고 하루 뒤에 다시 물어봐", "쌓아 두지 말고 작은 일일 때 말해"],
  },
  금: {
    image: "쇠", core: "마음에 자기 기준이 있어서 맞고 틀린 게 분명해",
    contact: "연락은 용건이 있어야 편해. 답장이 짧아도 마음이 없는 건 아닐 수 있어",
    fight: "싸우면 맞는 말을 차갑게 해서 이겨도 남는 게 없어", need: "말과 행동이 똑같으면 안심해",
    tips: ["안부만 묻지 말고 답하기 쉬운 용건을 하나 넣어", "누가 맞는지는 빼고 네가 어떻게 느꼈는지만 말해", "빙빙 돌리지 말고 어떤 행동이 서운했는지 정확히 말해"],
  },
  수: {
    image: "물", core: "겉으로는 잔잔한데 속으로 생각이 많아",
    contact: "연락은 기분을 많이 타. 생각이 많아지면 말수부터 줄어",
    fight: "싸우면 말없이 빠져나가서 혼자 정리해", need: "다그치지 않고 기다려 주면 안심해",
    tips: ["왜 답이 없냐고 묻지 말고 편할 때 달라고 해", "쫓아가지 말고 언제 다시 얘기할지만 정해", "표정으로 말하지 말고 글로라도 천천히 적어 보내"],
  },
};

/** 일간에서 본 다섯 관계(십성 묶음). 일간 오행에서 상생 순서로 몇 칸 떨어졌는지가 번호다 */
export const ROLE = [
  { short: "내 방식", text: "내 방식을 지키려는 힘", love: "맞춰 주다가도 결국 자기 방식으로 돌아와" },
  { short: "표현", text: "표현하려는 힘", love: "느낀 걸 말하거나 티 내야 속이 풀려" },
  { short: "현실", text: "현실을 챙기는 힘", love: "말보다 시간, 돈, 행동을 얼마나 쓰는지를 봐" },
  { short: "책임", text: "선을 지키려는 힘", love: "사이가 분명해야 편하고, 애매하면 조심스러워져" },
  { short: "생각", text: "헤아리고 받으려는 힘", love: "말하기 전에 오래 생각하고, 알아주길 기다려" },
] as const;

const SEASON_LOVE = {
  봄: "시작할 때 설렘이 커", 여름: "표현과 결정이 빨라", 가을: "이 관계가 맞는지 자꾸 따져 봐", 겨울: "마음을 여는 데 시간이 걸려",
} as const;
const PLACE = { 연주: "첫인상과 자란 환경을 보는 자리", 월주: "평소 생활을 보는 자리", 일주: "둘만 있을 때를 보는 자리", 시주: "속마음을 보는 자리" } as const;

/** 없는 기운이 연애에서 드러나는 모습 */
export const LACK: Record<Element, string> = {
  목: "먼저 제안하거나 시작하는 게 어색할 때가 있어",
  화: "좋아해도 티를 잘 못 내서 상대가 모르고 지나갈 수 있어",
  토: "마음이 자주 흔들려서 가만히 기다리는 걸 힘들어해",
  금: "딱 잘라 거절하거나 끝맺는 걸 어려워해",
  수: "한발 물러나 생각하기 전에 말이 먼저 나가",
};

const day = (s: Saju) => s.pillars.find((p) => p.label === "일주")!;
export const dayElement = (s: Saju) => day(s).elements![0];
export const missingOf = (s: Saju) => CYCLE.filter((e) => s.counts[e] === 0);
export function seasonOf(s: Saju) {
  const branch = s.pillars.find((p) => p.label === "월주")!.korean![1];
  return (["봄", "여름", "가을", "겨울"] as const)[Math.floor("인묘진사오미신유술해자축".indexOf(branch) / 3)];
}
/** 나 자신인 일간은 빼고 센다. 동점이면 앞의 것 */
export function roleOf(s: Saju) {
  const own = CYCLE.indexOf(dayElement(s));
  const n = CYCLE.map((_, i) => s.counts[CYCLE[(own + i) % 5]] - Number(i === 0));
  return ROLE[n.indexOf(Math.max(...n))];
}

/** 한 사람의 사주에서 연애에 쓰는 사실들 */
export function traitsOf(s: Saju): string[] {
  const t = TRAIT[dayElement(s)];
  const missing = missingOf(s);
  return [
    `일간이 ${dayElement(s)}(${t.image}) 기운이라 ${t.core}`, t.contact, t.fight, t.need,
    `${roleOf(s).text}이 제일 세서 ${roleOf(s).love}`,
    `${seasonOf(s)}에 태어나서 ${SEASON_LOVE[seasonOf(s)]}`,
    missing.length ? missing.map((e) => `사주에 ${e} 기운이 없어서 ${LACK[e]}`).join(". ") : "다섯 기운이 하나씩은 다 있어",
  ];
}

export function compareOf(a: Saju, b: Saju, them: string): Compare {
  const [ea, eb] = [dayElement(a), dayElement(b)];
  const [ma, mb] = [missingOf(a), missingOf(b)];
  const [sa, sb] = [seasonOf(a), seasonOf(b)];
  const [ra, rb] = [roleOf(a), roleOf(b)];
  const they = josa(them, "은");
  const list = (m: Element[]) => m.join(", ") || "다 있음";
  const rows = [
    { label: "타고난 기운", me: `${ea} (${TRAIT[ea].image})`, them: `${eb} (${TRAIT[eb].image})`, same: ea === eb },
    { label: "제일 많은 기운", me: `${a.strongest} ${a.counts[a.strongest]}개`, them: `${b.strongest} ${b.counts[b.strongest]}개`, same: a.strongest === b.strongest },
    { label: "없는 기운", me: list(ma), them: list(mb), same: list(ma) === list(mb) },
    { label: "태어난 계절", me: sa, them: sb, same: sa === sb },
    { label: "앞서는 힘", me: ra.short, them: rb.short, same: ra === rb },
  ];

  const same: string[] = [];
  const differ: string[] = [];
  if (ea === eb) same.push(`둘 다 태어난 날이 ${ea} 기운이라 ${TRAIT[ea].core}. 설명하지 않아도 통하는 게 많은 이유야`);
  else differ.push(`너는 ${TRAIT[ea].core}. 그런데 ${they} ${TRAIT[eb].core}. 같은 일을 겪어도 보는 데가 달라`);
  if (a.strongest === b.strongest) same.push(`둘 다 ${a.strongest} 기운이 제일 많아서 힘을 주는 데가 같아. 좋을 땐 두 배로 좋고 부딪칠 때도 두 배야`);
  if (sa === sb) same.push(`둘 다 ${sa}에 태어나서 ${SEASON_LOVE[sa]}. 속도는 비슷한 편이야`);
  else differ.push(`너는 ${sa}에 태어나서 ${SEASON_LOVE[sa]}. ${they} ${sb}에 태어나서 ${SEASON_LOVE[sb]}. 그래서 속도가 안 맞는다고 느낄 수 있어`);
  if (ra === rb) same.push(`둘 다 ${ra.text}이 세서 ${ra.love}`);
  else differ.push(`너는 ${ra.text}이 세서 ${ra.love}. ${they} ${rb.text}이 세서 ${rb.love}`);
  const both = ma.filter((e) => mb.includes(e));
  if (both.length) same.push(`둘 다 ${both.join(", ")} 기운이 없어. 서로 채워 주기 어려운 자리라 말로 정해 두는 게 좋아`);
  if (!same.length) same.push("큰 줄기에서 겹치는 건 거의 없어. 그래서 상대도 너랑 같을 거라고 짐작하면 자꾸 빗나가");

  const fills: string[] = [];
  for (const e of ma) if (b.counts[e] >= 2) fills.push(`너한테 없는 ${e} 기운이 ${them}한테는 ${b.counts[e]}개 있어. ${LACK[e].replace(/어$/, "는데")}, 그 자리를 ${josa(them, "이")} 채워 줘`);
  for (const e of mb) if (a.counts[e] >= 2) fills.push(`${them}한테 없는 ${e} 기운은 너한테 ${a.counts[e]}개 있어. ${josa(them, "이")} 어려워하는 걸 너는 쉽게 해 줄 수 있어`);

  const links: string[] = [];
  a.pillars.forEach((p, i) => {
    const q = b.pillars[i];
    if (!p.korean || !q.korean) return;
    const at = `${PLACE[p.label]}(${p.label})는`;
    if (has(STEM_HAP, p.korean[0], q.korean[0])) links.push(`${at} 윗글자가 ${p.korean[0]}${q.korean[0]} 합이야. 그래서 이 부분은 서로 끌려`);
    if (has(BRANCH_HAP, p.korean[1], q.korean[1])) links.push(`${at} 아랫글자가 ${p.korean[1]}${q.korean[1]} 합이야. 합은 붙으려는 힘이라 이 부분은 애쓰지 않아도 잘 맞아`);
    if (has(BRANCH_CHUNG, p.korean[1], q.korean[1])) links.push(`${at} 아랫글자가 ${p.korean[1]}${q.korean[1]} 충이야. 충은 밀어내는 힘이라 이 부분은 맞추는 데 시간이 걸려`);
  });
  if (!links.length) links.push("같은 자리끼리는 크게 끌어당기는 합도, 세게 부딪치는 충도 없어. 사주보다 둘이 어떻게 하느냐가 더 커");
  return { rows, same, differ, fills, links };
}
