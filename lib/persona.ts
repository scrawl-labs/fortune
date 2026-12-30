import type { Gender, Who } from "./types";

/** 부르는 말만 성별에 따라 바뀐다. 성격과 말투는 같다 */
export const nameOf = (who: Who, g: Gender) =>
  who === "nuna" ? (g === "M" ? "누나" : "언니") : g === "M" ? "여사친" : "찐친";

export const ctaOf = (who: Who, g: Gender) =>
  who === "nuna" ? `${nameOf(who, g)}랑 1:1로 더 얘기하기` : `${nameOf(who, g)}한테 제대로 혼나기`;

export const taglineOf = (who: Who) => (who === "nuna" ? "무조건 네 편" : "틀린 말은 안 함");
