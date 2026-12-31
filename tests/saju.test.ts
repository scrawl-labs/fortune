import assert from "node:assert/strict";
import { test } from "node:test";
import { finishedPart } from "../lib/ai/partial";
import { careMessage } from "../lib/care";
import { calculateSaju } from "../lib/saju/calculate";
import { ILJU } from "../lib/saju/ilju";
import { buildPreview, buildSampleReading } from "../lib/template";
import { josa } from "../lib/josa";
import { compareOf, roleOf, seasonOf } from "../lib/saju/compare";
import { matchOf } from "../lib/saju/match";
import type { Birth, BirthInput, Saju } from "../lib/types";
import { parseConcern, parseInput, parseMe, parsePartner } from "../lib/validate";

const base: BirthInput = { birth: "19921024", calendar: "solar", time: "05:50", gender: "M", concern: "썸남이 답장이 느려요", name: "지훈", partner: { name: "서연", birth: null } };
const names = (i: BirthInput) => calculateSaju(i).pillars.map((p) => p.korean).join(" ");

test("알려진 사주와 일치 (시 일 월 연)", () => assert.equal(names(base), "을묘 계유 경술 임신"));
test("음력 입력은 같은 날 양력과 같다", () =>
  assert.equal(names({ ...base, birth: "19920929", calendar: "lunar" }), names(base)));
test("입춘 시각(2024-02-04 17:27) 앞뒤로 연주가 바뀐다", () => {
  const at = (time: string) => calculateSaju({ ...base, birth: "20240204", time }).pillars[3].korean;
  assert.equal(at("17:00"), "계묘");
  assert.equal(at("18:00"), "갑진");
});
test("시간을 모르면 시주를 비우고 여섯 글자만 센다", () => {
  const s = calculateSaju({ ...base, time: null });
  assert.equal(s.pillars[0].korean, null);
  assert.equal(Object.values(s.counts).reduce((a, b) => a + b), 6);
});
test("없는 날짜는 거절한다", () => assert.throws(() => calculateSaju({ ...base, birth: "20230230" }), /달력에 없는/));

test("일주 데이터: 육십갑자가 빠짐없이 있고 어미가 맞는다", () => {
  const s = "갑을병정무기경신임계", b = "자축인묘진사오미신유술해";
  const all = Array.from({ length: 60 }, (_, i) => s[i % 10] + b[i % 12]);
  assert.deepEqual(Object.keys(ILJU).sort(), all.sort());
  for (const [k, [, love, trap]] of Object.entries(ILJU)) {
    assert.ok(love.endsWith(" 타입"), k);
    assert.ok(trap.endsWith(" 거"), k);
  }
});
test("두 캐릭터의 결론이 같다", () => {
  for (const birth of [null, { birth: "19981102", calendar: "solar" as const, time: null }]) for (const concern of ["헤어졌는데 연락하고 싶어", "읽씹당했어요", "그냥 모르겠어요", "어제 크게 싸웠어"]) {
    const input = { ...base, concern, partner: { name: "서연", birth } };
    const r = buildSampleReading(input);
    for (const who of ["nuna", "chingu"] as const)
      assert.ok(r.chapters.some((c) => c.id === "action" && c[who].some((m) => m.includes(r.analysis.conclusion))), `${concern} ${who}`);
  }
});
test("위험한 고민은 풀이 대신 도움을 안내한다", () => {
  assert.match(careMessage("남자친구가 때렸어요")!, /1366/);
  assert.match(careMessage("헤어지고 죽고 싶어")!, /109/);
  assert.equal(buildPreview({ ...base, concern: "남친이 자꾸 협박해" }).kind, "care");
  assert.equal(careMessage("답장이 느려서 서운해"), null);
  assert.equal(careMessage("소개팅에서 바람맞았어"), null);
});
test("이름 조사", () => {
  assert.equal(josa("지훈", "아"), "지훈아");
  assert.equal(josa("서연이", "은"), "서연이는");
  assert.equal(josa("민지", "아"), "민지야");
});
test("궁합: 합, 충, 생극", () => {
  const s = (dayPillar: string, e: string) => ({ dayPillar, pillars: [{ label: "일주", elements: [e, e] }] }) as unknown as Saju;
  assert.match(matchOf(s("갑자", "목"), s("기묘", "토")), /일간끼리 합/);
  assert.match(matchOf(s("갑자", "목"), s("갑오", "목")), /충/);
  assert.match(matchOf(s("갑자", "목"), s("병인", "화")), /살려/);
  assert.match(matchOf(s("병인", "화"), s("갑자", "목")), /받쳐/);
  assert.match(matchOf(s("갑자", "목"), s("무인", "토")), /끌고/);
});
test("상대 생일이 있으면 카드가 두 장, 없으면 한 장", () => {
  const cards = (birth: Birth | null) => {
    const r = buildPreview({ ...base, partner: { name: "서연", birth } });
    return r.kind === "chat" ? r.messages.filter((m) => "card" in m).length : -1;
  };
  assert.equal(cards(null), 1);
  assert.equal(cards({ birth: "19981102", calendar: "solar", time: null }), 2);
});
test("입력 검증", () => {
  assert.throws(() => parseInput({ ...base, name: " " }), /이름/);
  assert.equal(parseInput({ ...base, partner: {} }).partner.name, "그 사람");
  assert.throws(() => parseInput({ ...base, partner: { birth: { birth: "1" } } }), /상대 생년월일/);
  assert.throws(() => parseInput({ ...base, birth: "9210" }), /8자리/);
  assert.throws(() => parseInput({ ...base, time: "" }), /모름/);
  assert.throws(() => parseInput({ ...base, concern: "음" }), /한 문장/);
});
test("입력 화면은 단계별로 그 단계만 검사한다", () => {
  assert.throws(() => parseConcern("음"), /한 문장/);
  assert.equal(parseMe(base).name, "지훈"); // 고민과 상대를 아직 안 적었어도 통과
  assert.throws(() => parseMe({ ...base, birth: "19970230" }), /내 생년월일이 달력에 없는/);
  assert.throws(() => parsePartner({ birth: { birth: "19981301", calendar: "solar", time: null } }), /상대 생년월일이 달력에 없는/);
  assert.equal(parsePartner({ birth: null }).birth, null);
});
test("없는 음력 날짜도 누구 생일인지 알려준다", () =>
  assert.throws(() => buildPreview({ ...base, partner: { name: "서연", birth: { birth: "19980145", calendar: "lunar", time: null } } }), /상대 생년월일이 달력에 없는/));

test("두 사주 비교: 계절, 없는 기운, 합과 충", () => {
  const a = calculateSaju({ birth: "19970314", calendar: "solar", time: "08:20" }); // 경진 을묘 계묘 정축
  const b = calculateSaju({ birth: "19981102", calendar: "solar", time: null }); // 계축 임술 무인
  assert.equal(seasonOf(a), "봄");
  assert.equal(seasonOf(b), "가을");
  assert.equal(roleOf(a).short, "내 방식"); // 을목 일간에 일간 말고도 목이 둘
  const c = compareOf(a, b, "서연");
  assert.ok(c.links.some((l) => l.includes("월주") && l.includes("묘술 합")));
  assert.ok(compareOf(a, a, "나").rows.every((r) => r.same));
});
test("유료 풀이: 모든 장이 두 말투로 차 있고 같은 말을 되풀이하지 않는다", () => {
  for (const birth of ["19981102", "19990101", "19960720", "20000229", null]) {
    const r = buildSampleReading({ ...base, partner: { name: "서연", birth: birth ? { birth, calendar: "solar", time: null } : null } });
    assert.equal(r.chapters.length, birth ? 9 : 8);
    assert.equal(r.compare === null, birth === null);
    for (const who of ["nuna", "chingu"] as const) {
      const all = r.chapters.flatMap((c) => { assert.ok(c[who].length >= 3, `${c.id} ${who}`); return c[who]; });
      assert.equal(new Set(all).size, all.length);
    }
  }
});

test("쓰는 중인 풀이에서 다 쓴 장만 꺼낸다", () => {
  const full = JSON.stringify({ care: false, analysis: { me: "중괄호 } {", partner: '따옴표 " 와 \\', conclusion: "c" }, chapters: { me: { nuna: ["가}"], chingu: ['"나"'] }, now: { nuna: ["다"], chingu: ["라"] } } });
  const counts = Array.from({ length: full.length + 1 }, (_, i) => {
    const part = finishedPart(full.slice(0, i));
    return part ? Object.keys(JSON.parse(part).chapters).length : 0; // 어디서 끊겨도 올바른 JSON이다
  });
  assert.deepEqual([...new Set(counts)], [0, 1, 2]);
  assert.deepEqual(JSON.parse(finishedPart(full)!), JSON.parse(full));
});

test("무료 단톡방은 탓하지 않고, 마지막에 네 마음을 묻는다", () => {
  const concerns = ["헤어진 사람이 생각나", "어제 크게 싸웠어", "답장이 점점 느려져", "짝사랑 중이야", "썸인데 애매해", "소개팅이 어려워", "이 관계가 걱정이야"];
  const asked = concerns.map((concern) => {
    const r = buildPreview({ ...base, concern });
    assert.equal(r.kind, "chat");
    const texts = (r.kind === "chat" ? r.messages : []).slice(1).flatMap((m) => ("text" in m ? [m.text] : []));
    assert.doesNotMatch(texts.join("\n"), /잘못|네 탓/);
    assert.match(texts.at(-1)!, /네 마음은 어땠어/);
    return texts.at(-1);
  });
  assert.equal(new Set(asked).size, concerns.length); // 고민마다 다른 말로 묻는다
  assert.doesNotMatch(JSON.stringify(buildSampleReading(base).chapters.find((c) => c.id === "now")), /잘못/);
});
