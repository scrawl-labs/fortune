import type { BirthInput, ChapterId } from "./types";

/** 유료 풀이의 목차. 상대 생일을 알면 둘을 비교하고, 모르면 나를 더 깊이 본다 */
export const chapterIds = (hasPartner: boolean): ChapterId[] =>
  hasPartner
    ? ["me", "partner", "same", "differ", "match", "now", "heart", "cases", "action"]
    : ["me", "habit", "fit", "partner", "now", "heart", "cases", "action"];

export function chapterTitle(id: ChapterId, name: string, them: string, hasPartner: boolean): string {
  switch (id) {
    case "me": return `${name}의 연애 스타일`;
    case "partner": return hasPartner ? `${them}의 연애 스타일` : `${them}, 왜 그럴까`;
    case "habit": return "연애할 때 나오는 버릇";
    case "fit": return "너랑 잘 맞는 사람";
    case "same": return "둘이 겹치는 것";
    case "differ": return "둘이 엇갈리는 것";
    case "match": return "둘의 연애 궁합";
    case "now": return "지금 이 상황";
    case "heart": return "네 마음";
    case "cases": return "이럴 땐 이렇게";
    case "action": return "그래서 할 일";
  }
}

export const chapterTitles = ({ name, partner }: BirthInput) =>
  chapterIds(Boolean(partner.birth)).map((id) => chapterTitle(id, name, partner.name, Boolean(partner.birth)));
