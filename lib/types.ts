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
  | { from: Who; card: Saju; title: string }
  | { from: Who; compare: Compare; names: [string, string] }
  | { from: Who; chapter: string };

/** 두 캐릭터가 공유하는 분석. 말투를 입히기 전 단계라 결론이 갈릴 수 없다 */
export interface Analysis {
  me: string;
  partner: string;
  conclusion: string;
}

/** 두 사주를 글자 단위로 비교한 결과. rows는 표로, 나머지는 풀이의 재료로 쓴다 */
export interface Compare {
  rows: { label: string; me: string; them: string; same: boolean }[];
  same: string[];
  differ: string[];
  fills: string[];
  links: string[];
}

export type ChapterId = "me" | "partner" | "habit" | "fit" | "same" | "differ" | "match" | "now" | "heart" | "cases" | "action";

/** 한 장. 두 캐릭터가 같은 내용을 자기 말투로 말한다 */
export interface Chapter {
  id: ChapterId;
  title: string;
  nuna: string[];
  chingu: string[];
}

export interface Reading {
  analysis: Analysis;
  chapters: Chapter[];
  /** 상대 생일을 모르면 null */
  compare: Compare | null;
  /** sample: API 키 없이 템플릿으로 만든 개발용 풀이 */
  source: "ai" | "sample";
}

/** 쓰는 중인 풀이. 다 쓴 장까지만 들어 있다 */
export type Draft = Pick<Reading, "chapters" | "compare">;

/** 저장된 풀이를 다시 그릴 때 필요한 이름과 호칭 */
export interface People {
  name: string;
  gender: Gender;
  them: string;
}

export type PreviewResult =
  | { kind: "chat"; messages: ChatMessage[] }
  | { kind: "care"; message: string };

export type ReadingResult = { kind: "reading"; reading: Reading } | { kind: "care"; message: string };

export interface CheckoutSession {
  /** 서명한 주문서. 승인할 때 돌려보낸다 */
  ticket: string;
  /** 결제사에 보내는 주문번호 */
  orderId: string;
  orderName: string;
  amount: number;
  provider: "mock" | "toss";
  clientKey?: string;
}

/** 화면이 쓰는 API. Next 앱은 HTTP로, 미리보기는 브라우저 안에서 구현한다 */
/** 1:1 풀이를 열기 전에 묻는 "이 값이면 들을래?"의 답 */
export type Vote = "yes" | "no";

export interface Api {
  /** 풀이를 서버에 저장하고 개인 링크로 다시 볼 수 있는지. 미리보기에는 없다 */
  saves?: boolean;
  /** 개인정보처리방침 주소. 미리보기에는 없다 */
  privacyHref?: string;
  preview(input: BirthInput): Promise<PreviewResult>;
  /** "이 값이면 들을래?"의 답을 센다. 미리보기에는 없다 */
  vote?(vote: Vote): Promise<unknown>;
  checkout(): Promise<CheckoutSession>;
  /** 결제 승인 후 풀이 열람권(token)을 돌려준다. 열람권 하나로 두 캐릭터의 풀이를 다 본다 */
  confirm(p: { ticket: string; paymentKey?: string }): Promise<{ token: string }>;
  /** 쓰는 동안 한 장이 끝날 때마다 onDraft를 부른다 */
  reading(input: BirthInput, token: string, onDraft?: (d: Draft) => void): Promise<ReadingResult>;
}
