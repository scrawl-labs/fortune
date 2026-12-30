import type { Birth, BirthInput } from "./types";

export const CONCERN_MAX = 300;
export const NAME_MAX = 10;
export const UNNAMED = "그 사람";

/** 화면과 API 라우트가 같은 규칙을 쓴다. 문제가 있으면 사용자에게 보여줄 문장을 던진다 */
export class InputError extends Error {}

/** 이름은 프롬프트에도 들어가므로 글자, 숫자, 공백만 남긴다 */
const cleanName = (v: unknown) => String(v ?? "").replace(/[^\p{L}\p{N} ]/gu, "").trim().slice(0, NAME_MAX);

function parseBirth(raw: unknown, whose: string): Birth {
  const v = (raw ?? {}) as Record<string, unknown>;
  const birth = String(v.birth ?? "").replace(/\D/g, "");
  if (birth.length !== 8) throw new InputError(`${whose} 생년월일을 8자리로 적어 주세요. 예: 19970314`);
  const year = Number(birth.slice(0, 4));
  if (year < 1920 || year > new Date().getFullYear()) throw new InputError(`${whose} 태어난 연도를 다시 확인해 주세요.`);
  const { calendar } = v;
  if (calendar !== "solar" && calendar !== "lunar" && calendar !== "lunar-leap")
    throw new InputError(`${whose} 생일이 양력인지 음력인지 골라 주세요.`);
  const time = v.time === null ? null : String(v.time ?? "");
  if (time !== null && !/^([01]\d|2[0-3]):[0-5]\d$/.test(time))
    throw new InputError(`${whose} 태어난 시간을 적거나 '모름'을 골라 주세요.`);
  return { birth, calendar, time };
}

export function parseInput(raw: unknown): BirthInput {
  const v = (raw ?? {}) as Record<string, unknown>;
  const concern = String(v.concern ?? "").trim();
  if (concern.length < 5) throw new InputError("고민을 한 문장이라도 적어 주세요.");
  if (concern.length > CONCERN_MAX) throw new InputError(`고민은 ${CONCERN_MAX}자까지 적을 수 있어요.`);
  const name = cleanName(v.name);
  if (!name) throw new InputError("부를 이름을 적어 주세요. 별명도 괜찮아요.");
  const mine = parseBirth(v, "내");
  if (v.gender !== "M" && v.gender !== "F") throw new InputError("성별을 골라 주세요.");
  const p = (v.partner ?? {}) as Record<string, unknown>;
  return {
    ...mine,
    name,
    gender: v.gender,
    concern,
    partner: { name: cleanName(p.name) || UNNAMED, birth: p.birth ? parseBirth(p.birth, "상대") : null },
  };
}
