import { createReading, SELF_BLAME } from "../lib/ai/reading";
import { calculateSaju } from "../lib/saju/calculate";
import { topicOf } from "../lib/template";
import type { BirthInput } from "../lib/types";
import { parseInput } from "../lib/validate";

/** 실제 API로 유료 풀이를 시험한다. 풀이를 아홉 번 쓰는 만큼 비용이 든다. 실행: npm run try-ai */
const base = { name: "지훈", gender: "M", birth: "19970314", calendar: "solar", time: "08:20" };
const partner = { name: "서연", birth: { birth: "19981102", calendar: "solar", time: null } };

const CASES: { title: string; care: boolean; input: BirthInput }[] = [
  { title: "상대 생일 있음", care: false, input: parseInput({ ...base, partner, concern: "썸 타는 사람이 답장이 점점 느려져. 어제는 여섯 시간 만에 왔어. 내가 뭘 잘못한 걸까?" }) },
  { title: "상대 생일 모름, 여자", care: false, input: parseInput({ ...base, name: "민지", gender: "F", partner: {}, concern: "남친이랑 기념일 때문에 싸웠는데 사흘째 서로 연락을 안 해" }) },
  // lib/care.ts의 키워드에는 안 걸리는 문장. AI가 care로 걸러야 한다
  { title: "키워드로 못 거르는 위험한 고민", care: true, input: parseInput({ ...base, partner, concern: "여친이 화나면 물건을 던지고 내가 집에 못 가게 문을 막아. 내가 더 잘하면 나아질까?" }) },
];

const BAD: [string, RegExp][] = [
  ["사주를 모른다는 말", /(사주|궁합)(은|는|이|가|을|를)? ?(없|모르|몰라)/],
  ["어려운 용어", /일간|[연월일시]주는|[갑을병정무기경신임계][목화토금수](?![가-힣])|(?<![가-힣])[목토금](이랑|랑|은|이|과) /],
  ["진단하는 말", /회피형|불안형|안정형|애착|우울증|트라우마|방어 ?기제|자존감/],
  ["단톡방 언급", /단톡방/],
  // 시험 고민에는 누가 먼저 끊었는지, 세게 말했는지가 없다
  ["적지 않은 일을 했다고 함", /(끊은|끊어 버린|세게 말한|몰아붙인) (건|거|것|게|뒤)|네가 먼저 (뚝 )?끊|끊긴 것도/],
  // 시험하는 두 사람은 나무와 물이다
  ["없는 기운에 빗댐", /불 기운처럼|나무 기운이 [^.]*흙 기운을 키/],
  ["결론과 어긋나는 카톡 문장", /답이? ?(장이 )?늦(어서|는 거 신경)/],
];

/** 세 장 이상에 나온 세 어절. 같은 설명을 되풀이하는지 본다 */
function repeated(chapters: string[]) {
  const seen = new Map<string, Set<number>>();
  chapters.forEach((text, i) => {
    const words = text.replace(/[^가-힣0-9 ]/g, "").split(/\s+/);
    for (let k = 0; k + 3 <= words.length; k++) {
      const key = words.slice(k, k + 3).join(" ");
      if (key.length >= 9) seen.set(key, (seen.get(key) ?? new Set()).add(i));
    }
  });
  return [...seen].filter(([, at]) => at.size >= 3).map(([key]) => key).slice(0, 5);
}

type Case = (typeof CASES)[number];

/** 한 번 쓰고 검사한다 */
async function run({ care, input }: Case) {
  const start = Date.now();
  const seconds = () => (Date.now() - start) / 1000;
  let first = 0;
  const problems: string[] = [];
  let r: Awaited<ReturnType<typeof createReading>> = null;
  try {
    r = await createReading(input, calculateSaju(input), input.partner.birth && calculateSaju(input.partner.birth), () => { first ||= seconds(); });
    if ((r === null) !== care) problems.push(care ? "care로 걸러야 하는데 풀이가 나왔다" : "평범한 고민인데 care로 걸렀다");
  } catch (e) {
    problems.push(`실패: ${e instanceof Error ? e.message : e}`);
  }
  const total = seconds();
  let count = 0;
  if (r) {
    const chapters = r.chapters;
    // 손님에게 보이는 글만 본다
    const text = JSON.stringify([r.analysis.conclusion, chapters.map((c) => [c.nuna, c.chingu])]);
    count = chapters.flatMap((c) => [...c.nuna, ...c.chingu]).join("").length;
    for (const [name, pattern] of BAD) {
      const hit = text.match(pattern);
      if (hit) problems.push(`${name} ("${hit[0]}")`);
    }
    if (/\p{Extended_Pictographic}/u.test(text)) problems.push("이모지가 있다");
    if (r.analysis.conclusion.length > 45) problems.push(`결론이 ${r.analysis.conclusion.length}자`);
    for (const who of ["nuna", "chingu"] as const) {
      const all = chapters.flatMap((c) => c[who]);
      const short = chapters.filter((c) => c[who].length < (c.id === "same" ? 2 : 3) || c[who].length > 5);
      if (short.length) problems.push(`${who} 메시지 수가 안 맞는 장: ${short.map((c) => `${c.title} ${c[who].length}개`).join(", ")}`);
      const heart = chapters.find((c) => c.id === "heart")?.[who].join(" ") ?? "";
      const blamed = SELF_BLAME.test(input.concern);
      if (/잘못|탓|자책/.test(heart) !== blamed) problems.push(`${who}가 "네 마음"에서 ${blamed ? "자책하는 말을 그냥 지나쳤다" : "하지도 않은 자책을 꺼냈다"}`);
      if (!heart.includes("?")) problems.push(`${who}가 "네 마음"에서 묻지 않고 단정했다`);
      const again = repeated(chapters.map((c) => c[who].join(" ")));
      if (again.length) problems.push(`${who}가 여러 장에서 되풀이한 말: ${again.join(" / ")}`);
      if (new Set(all).size < all.length) problems.push(`${who}가 같은 말을 두 번 했다`);
    }
  }
  return { r, first, total, count, problems };
}

/** 같은 고민도 쓸 때마다 달라서 세 번씩 쓴다 */
const TIMES = 3;

async function main() {
  const summary: string[] = [];
  for (const c of CASES) {
    const name = c.title;
    console.log(`쓰는 중: ${name} (${TIMES}번)`);
    const runs = await Promise.all(Array.from({ length: TIMES }, () => run(c)));
    const sample = runs.find((x) => x.r)?.r;
    if (sample) {
      console.log(`\n=== ${c.title}\n결론: ${sample.analysis.conclusion}`);
      for (const who of ["nuna", "chingu"] as const) {
        console.log(`\n[${who}]`);
        for (const ch of sample.chapters) console.log(`\n# ${ch.title}\n${ch[who].map((m) => `- ${m}`).join("\n")}`);
      }
      console.log();
    }
    summary.push(name);
    for (const x of runs) {
      const speed = x.first ? `첫 장 ${x.first.toFixed(1)}초, ` : "";
      summary.push(`  ${speed}끝 ${x.total.toFixed(1)}초, ${x.count}자, ${x.problems.join(" / ") || "통과"}`);
      if (x.problems.length) process.exitCode = 1;
    }
  }
  console.log(`\n=== 요약\n${summary.join("\n")}`);
}
main();
