import { careMessage } from "./care";
import { ILJU } from "./saju/ilju";
import { calculateSaju } from "./saju/calculate";
import { josa } from "./josa";
import { nameOf } from "./persona";
import { matchOf } from "./saju/match";
import type { BirthInput, ChatMessage, Element, PreviewResult, Reading } from "./types";

/** 무료 맛보기: 일주 데이터 + 고민 유형 템플릿. AI를 부르지 않는다 */

interface Topic {
  match: RegExp;
  /** 상대가 그러는 이유 (~거든) */
  partner: string;
  /** 고민 상황에서 내가 하는 실수 (~잖아) */
  fault: string;
  /** 결론. 두 캐릭터가 똑같이 말하는 행동 하나 (~아/어) */
  action: string;
  /** 결론을 실행하는 구체적인 방법 */
  how: string;
}

const TOPICS: Topic[] = [
  {
    match: /헤어|이별|재회|전\s?남친|전\s?여친|전\s?애인|차였|못\s?잊/,
    partner: "상대는 지금 감정이 식었다기보다 지쳐서 거리를 두는 쪽에 가깝거든",
    fault: "헤어진 이유는 그대로인데 연락할 핑계만 찾고 있잖아",
    action: "2주만 연락을 멈추고, 헤어진 이유를 한 줄로 적어 봐",
    how: "그 한 줄이 내 노력으로 바뀌는 거면 그때 한 번만 연락하고, 아니면 거기서 끝내는 거야",
  },
  {
    match: /싸우|싸웠|다퉜|다툼|화가\s?나|화났|서운|삐/,
    partner: "상대는 공격받았다고 느끼면 일단 입부터 닫는 거거든",
    fault: "서운하다는 말 대신 상대가 틀렸다는 증거를 모으고 있잖아",
    action: "누가 맞는지는 빼고, 서운했던 장면 하나만 말해",
    how: "\"그때 그 말 듣고 좀 외로웠어\"처럼 한 문장이면 돼. 지난 일까지 묶어서 꺼내지는 말고",
  },
  {
    match: /연락|답장|읽씹|안읽씹|카톡|잠수|전화/,
    partner: "상대는 연락을 마음의 크기가 아니라 할 일로 보는 사람일 수 있거든",
    fault: "답장 속도로 마음을 재면서 정작 물어보지는 않았잖아",
    action: "답장 속도로 재지 말고, 이번 주에 만나자고 먼저 말해",
    how: "날짜 두 개를 찍어서 골라 달라고 해. 둘 다 안 되고 다른 날도 안 주면 그게 답이야",
  },
  {
    match: /짝사랑|고백|좋아하는\s?사람|혼자\s?좋아/,
    partner: "상대는 네 마음을 모르거나, 알아도 확신이 없어서 가만히 있는 거거든",
    fault: "티도 안 내 놓고 상대가 알아주길 기다리고 있잖아",
    action: "고백 말고, 둘이서만 볼 약속을 먼저 잡아",
    how: "같이 할 일을 하나 정해서 가볍게 물어봐. 두 번 거절하면 거기서 멈추면 돼",
  },
  {
    match: /썸|애매|사귀자|무슨\s?사이|관계\s?정의/,
    partner: "상대도 확신이 없어서 네 반응부터 보고 있는 거거든",
    fault: "너도 확실하게 안 해 놓고 상대만 애매하다고 하고 있잖아",
    action: "떠보는 말은 그만하고, 더 알아 가고 싶다고 분명히 말해",
    how: "다음에 만났을 때 직접 말해. 대답이 흐리면 한 달씩 기다리지 말고 네 시간을 써",
  },
  {
    match: /소개팅|만남|솔로|모솔|새로운\s?사람|인연/,
    partner: "처음 만난 상대도 너만큼 긴장해서 자기 모습을 다 못 보여 주는 거거든",
    fault: "첫인상 30분으로 합격 불합격부터 매기고 있잖아",
    action: "크게 걸리는 게 없으면 두 번은 만나 봐",
    how: "첫 만남은 편했는지만 보고, 설렘은 두 번째에 판단하는 걸로 해",
  },
];

const DEFAULT_TOPIC: Topic = {
  match: /./,
  partner: "상대도 자기 나름의 이유가 있는데 그걸 아직 말로 못 꺼낸 거거든",
  fault: "혼자 결론부터 내고 상대한테는 확인을 안 했잖아",
  action: "추측은 멈추고, 제일 궁금한 거 하나만 직접 물어봐",
  how: "질문은 하나만, 얼굴 보고 해. 대답을 듣기 전까지는 결론 내지 않는 거야",
};

const ELEMENT_HABIT: Record<Element, string> = {
  목: "앞으로 밀고 나가려는 마음",
  화: "바로 표현하고 확인받고 싶은 마음",
  토: "참고 버티려는 마음",
  금: "맞고 틀리고를 가르려는 마음",
  수: "속으로 생각을 키우는 마음",
};

export const topicOf = (concern: string) => TOPICS.find((t) => t.match.test(concern)) ?? DEFAULT_TOPIC;

/** 템플릿의 "상대는/상대도"를 실제 이름으로 바꾼다 */
const withName = (text: string, name: string) =>
  text.replace(/^상대는/, josa(name, "은")).replace(/^상대도/, josa(name, "도"));

function readBoth(input: BirthInput) {
  const saju = calculateSaju(input, "내");
  const partner = input.partner.birth ? calculateSaju(input.partner.birth, "상대") : null;
  return { saju, partner, match: partner && matchOf(saju, partner) };
}

export function buildPreview(input: BirthInput): PreviewResult {
  const care = careMessage(input.concern);
  if (care) return { kind: "care", message: care };

  const { saju, partner, match } = readBoth(input);
  const [image, love, trap] = ILJU[saju.dayPillar];
  const t = topicOf(input.concern);
  const nuna = nameOf("nuna", input.gender);
  const you = josa(input.name, "아");
  const them = input.partner.name;

  const messages: ChatMessage[] = [
    { from: "me", text: input.concern },
    { from: "nuna", text: `에고 ${you}, 혼자 끙끙댔겠네. 잘 왔어` },
    { from: "chingu", text: partner ? "위로는 나중에. 둘 다 사주부터 까 보자" : "위로는 나중에. 사주부터 까 보자" },
    { from: "chingu", card: saju, title: input.name },
  ];
  if (partner) messages.push({ from: "chingu", card: partner, title: them });
  messages.push(
    { from: "nuna", text: `${josa(input.name, "은")} ${saju.dayPillar}일주네. ${image} 같은 사람이야. ${love}이지` },
    { from: "chingu", text: `좋게 말하면 그렇고. 문제는 ${trap}. 지금도 ${t.fault}. 그건 네가 잘못한 거야` },
    {
      from: "nuna",
      text: `얘 말이 세서 그렇지. 너는 사주에 ${saju.strongest} 기운이 많아서 ${ELEMENT_HABIT[saju.strongest]}이 먼저 나와. 그럴 수밖에 없었어`,
    },
  );
  if (partner) {
    const [, theirLove, theirTrap] = ILJU[partner.dayPillar];
    messages.push(
      { from: "nuna", text: `${josa(them, "은")} ${partner.dayPillar}일주라 ${theirLove}이야. 약한 데가 있다면 ${theirTrap}. 그쪽도 그럴 수밖에 없는 거야` },
      { from: "chingu", text: `둘을 붙여 보면 ${match}` },
    );
  } else {
    messages.push({ from: "nuna", text: `그리고 ${withName(t.partner, them)}. 그쪽도 그럴 수밖에 없는 거야` });
  }
  messages.push(
    { from: "chingu", text: `그러니까 ${t.action}. 딴 거 하지 말고` },
    { from: "nuna", text: `${nuna} 생각도 같아. ${t.action}. ${you}, 너 충분히 할 수 있어` },
  );
  return { kind: "chat", messages };
}

/** API 키가 없을 때 쓰는 개발용 1:1 풀이. 실제 서비스에서는 lib/ai/reading.ts가 만든다 */
export function buildSampleReading(input: BirthInput): Reading {
  const { saju, partner, match } = readBoth(input);
  const [image, love, trap] = ILJU[saju.dayPillar];
  const t = topicOf(input.concern);
  const habit = ELEMENT_HABIT[saju.strongest];
  const you = josa(input.name, "아");
  const them = input.partner.name;
  const why = withName(t.partner, them);
  const theirs = partner && ILJU[partner.dayPillar];
  return {
    source: "sample",
    analysis: { me: `${image}. ${trap}`, partner: theirs ? `${theirs[0]}. ${theirs[2]}` : why, conclusion: t.action },
    nuna: [
      `${you}, 단톡방에서는 다 못 한 얘기가 있어. 편하게 들어`,
      `너는 ${love}이잖아. 그거 아무나 못 하는 거야`,
      `${trap}, 그것도 ${habit}이 커서 그래. 네가 모자라서가 아니라 ${image} 같은 사주라 그럴 수밖에 없어`,
      ...(theirs ? [`${josa(them, "은")} ${theirs[0]} 같은 사람이야. ${theirs[2]}, 그것도 일부러 그러는 건 아닐 거야`, `둘 사이는 ${match}`] : []),
      `${why}. 그러니까 너무 미워하지는 말자`,
      `이제 이렇게 해 보자. ${t.action}`,
      `${t.how}. 결과가 어떻든 나는 네 편이야`,
    ],
    chingu: [
      `${input.name} 왔냐. 여기서는 안 봐준다`,
      `너 ${love}인 건 인정. 근데 ${trap}, 이번에도 그거야`,
      `사주에 ${saju.strongest} 기운이 제일 많아. ${habit}이 앞서니까 ${t.fault}. 그건 네 잘못 맞아`,
      ...(theirs ? [`${them} 사주도 봐. ${theirs[0]}, 그래서 ${theirs[2]}. 이건 네가 고칠 수 있는 게 아니야`, `둘 사이는 ${match}`] : []),
      `${why}. 네가 싫어서 그런다고 단정하지 마`,
      `할 일은 하나야. ${t.action}`,
      `${t.how}. 했는지 안 했는지 내가 물어본다`,
    ],
  };
}
