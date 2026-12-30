import { calculateFourPillars } from "manseryeok";
import type { Birth, Element, Pillar, Saju } from "../types";
import { InputError } from "../validate";

const ELEMENTS: Element[] = ["목", "화", "토", "금", "수"];

/**
 * 사주팔자 계산. 만세력 라이브러리를 아는 곳은 이 파일뿐이라, 바꾸려면 여기만 고치면 된다.
 *
 * 채택한 관법 (서비스마다 달라서 다른 앱과 결과가 다를 수 있음)
 * - 시주: 서울 경도 보정(약 -32분) + 과거 서머타임/표준시 반영, 균시차는 미적용
 * - 자시: 자정에 날짜가 바뀌는 것으로 처리
 */
export function calculateSaju(input: Birth, whose = ""): Saju {
  const [hour, minute] = input.time ? input.time.split(":").map(Number) : [12, 0];
  let r;
  try {
    r = calculateFourPillars({
      year: Number(input.birth.slice(0, 4)),
      month: Number(input.birth.slice(4, 6)),
      day: Number(input.birth.slice(6, 8)),
      hour,
      minute,
      isLunar: input.calendar !== "solar",
      isLeapMonth: input.calendar === "lunar-leap",
      // 시간을 모르면 정오로 두고 연·월·일주만 쓴다
      trueSolarTime: input.time
        ? { longitude: 126.978, applyEquationOfTime: false, applyHistoricalDst: true }
        : undefined,
    });
  } catch (e) {
    if (e instanceof RangeError) throw new InputError(`${whose} 생년월일이 달력에 없는 날짜예요. 양력·음력과 날짜를 확인해 주세요.`.trim());
    throw e;
  }

  const ko = r.toObject();
  const ha = r.toHanjaObject();
  const pick = (label: Pillar["label"], key: "year" | "month" | "day" | "hour"): Pillar => {
    if (key === "hour" && !input.time) return { label, korean: null, hanja: null, elements: null };
    const e = r[`${key}Element`];
    return { label, korean: ko[key], hanja: ha[key].hanja, elements: [e.stem, e.branch] as [Element, Element] };
  };
  const pillars = [pick("시주", "hour"), pick("일주", "day"), pick("월주", "month"), pick("연주", "year")];

  const counts: Record<Element, number> = { 목: 0, 화: 0, 토: 0, 금: 0, 수: 0 };
  for (const p of pillars) for (const e of p.elements ?? []) counts[e]++;
  // 동점이면 일간의 오행을 우선한다
  const own = r.dayElement.stem as Element;
  const strongest = [...ELEMENTS].sort((a, b) => counts[b] - counts[a] || Number(b === own) - Number(a === own))[0];
  const weakest = [...ELEMENTS].sort((a, b) => counts[a] - counts[b])[0];

  return { pillars, dayPillar: ko.day, counts, strongest, weakest };
}
