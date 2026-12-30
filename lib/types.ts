export type Gender = "M" | "F";
export type Calendar = "solar" | "lunar" | "lunar-leap";
export type Who = "nuna" | "chingu";
export type Element = "목" | "화" | "토" | "금" | "수";

export interface Birth {
  /** YYYYMMDD */
  birth: string;
  calendar: Calendar;
  /** HH:mm, 모르면 null */
  time: string | null;
}

/** 입력 화면에서 넘어오는 값 */
export interface BirthInput extends Birth {
  name: string;
  gender: Gender;
  concern: string;
  /** 상대. 이름을 안 적으면 "그 사람", 생일을 모르면 birth가 null */
  partner: { name: string; birth: Birth | null };
}

export interface Pillar {
  label: "시주" | "일주" | "월주" | "연주";
  /** 예: "계유". 태어난 시간을 모르면 시주는 null */
  korean: string | null;
  hanja: string | null;
  elements: [Element, Element] | null;
}

export interface Saju {
  pillars: Pillar[];
  /** 60일주 정적 데이터의 키 */
  dayPillar: string;
  counts: Record<Element, number>;
  strongest: Element;
  weakest: Element;
}

export type ChatMessage =
  | { from: "me" | Who; text: string }
  | { from: Who; card: Saju; title: string };

/** 두 캐릭터가 공유하는 분석. 말투를 입히기 전 단계라 결론이 갈릴 수 없다 */
export interface Analysis {
  me: string;
  partner: string;
  conclusion: string;
}

export interface Reading {
  analysis: Analysis;
  nuna: string[];
  chingu: string[];
  /** sample: API 키 없이 템플릿으로 만든 개발용 풀이 */
  source: "ai" | "sample";
}

export type PreviewResult =
  | { kind: "chat"; messages: ChatMessage[] }
  | { kind: "care"; message: string };

export type ReadingResult = { kind: "reading"; reading: Reading } | { kind: "care"; message: string };

export interface CheckoutSession {
  orderId: string;
  orderName: string;
  amount: number;
  provider: "mock" | "toss";
}

/** 화면이 쓰는 API. Next 앱은 HTTP로, 미리보기는 브라우저 안에서 구현한다 */
export interface Api {
  /** 개인정보처리방침 주소. 미리보기에는 없다 */
  privacyHref?: string;
  preview(input: BirthInput): Promise<PreviewResult>;
  checkout(who: Who): Promise<CheckoutSession>;
  /** 결제 승인 후 풀이 열람권(token)을 돌려준다 */
  confirm(session: CheckoutSession): Promise<{ token: string }>;
  reading(input: BirthInput, token: string): Promise<ReadingResult>;
}
