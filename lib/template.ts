import { careMessage } from "./care";
import { ILJU } from "./saju/ilju";
import { calculateSaju } from "./saju/calculate";
import { josa } from "./josa";
import { nameOf } from "./persona";
import { chapterIds, chapterTitle } from "./chapters";
import { compareOf, dayElement, LACK, missingOf, roleOf, TRAIT } from "./saju/compare";
import { matchOf } from "./saju/match";
import type { BirthInput, Chapter, ChapterId, ChatMessage, Element, PreviewResult, Reading, Saju } from "./types";

/** 무료 맛보기: 일주 데이터 + 고민 유형 템플릿. AI를 부르지 않는다 */

interface Topic {
  match: RegExp;
  /** 상대가 그러는 이유 (~거든) */
  partner: string;
  /** 고민 상황에서 내가 놓치고 있는 것 (~잖아) */
  fault: string;
  /** fault 다음에 찐친이 붙이는 말. 탓하지 않고 왜 바꿔야 하는지만 짚는다 */
  turn: string;
  /** 누나가 네 마음은 어땠는지 물을 때의 순간 */
  when: string;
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
    turn: "그 마음은 알겠는데, 이유가 그대로면 다시 만나도 또 아파",
    when: "문득 보고 싶어질 때",
    action: "2주만 연락을 멈추고, 헤어진 이유를 한 줄로 적어 봐",
    how: "그 한 줄이 내 노력으로 바뀌는 거면 그때 한 번만 연락하고, 아니면 거기서 끝내는 거야",
  },
  {
    match: /싸우|싸웠|다퉜|다툼|화가\s?나|화났|서운|삐/,
    partner: "상대는 공격받았다고 느끼면 일단 입부터 닫는 거거든",
    fault: "서운하다는 말 대신 상대가 틀렸다는 증거를 모으고 있잖아",
    turn: "증거로 이겨도 서운한 건 안 풀려",
    when: "싸우고 혼자 남았을 때",
    action: "누가 맞는지는 빼고, 서운했던 장면 하나만 말해",
    how: "\"그때 그 말 듣고 좀 외로웠어\"처럼 한 문장이면 돼. 지난 일까지 묶어서 꺼내지는 말고",
  },
  {
    match: /연락|답장|읽씹|안읽씹|카톡|잠수|전화/,
    partner: "상대는 연락을 마음의 크기가 아니라 할 일로 보는 사람일 수 있거든",
    fault: "답장 속도로 마음을 재면서 정작 물어보지는 않았잖아",
    turn: "혼자 재 봤자 답은 안 나와. 물어봐야 알아",
    when: "연락 기다릴 때",
    action: "답장 속도로 재지 말고, 이번 주에 만나자고 먼저 말해",
    how: "날짜 두 개를 찍어서 골라 달라고 해. 둘 다 안 되고 다른 날도 안 주면 그게 답이야",
  },
  {
    match: /짝사랑|고백|좋아하는\s?사람|혼자\s?좋아/,
    partner: "상대는 네 마음을 모르거나, 알아도 확신이 없어서 가만히 있는 거거든",
    fault: "티도 안 내 놓고 상대가 알아주길 기다리고 있잖아",
    turn: "말 안 하면 상대는 진짜 몰라",
    when: "그 사람 앞에 있을 때",
    action: "고백 말고, 둘이서만 볼 약속을 먼저 잡아",
    how: "같이 할 일을 하나 정해서 가볍게 물어봐. 두 번 거절하면 거기서 멈추면 돼",
  },
  {
    match: /썸|애매|사귀자|무슨\s?사이|관계\s?정의/,
    partner: "상대도 확신이 없어서 네 반응부터 보고 있는 거거든",
    fault: "너도 확실하게 안 해 놓고 상대만 애매하다고 하고 있잖아",
    turn: "둘 다 기다리기만 하면 계속 이대로야",
    when: "무슨 사이인지 모르겠을 때",
    action: "떠보는 말은 그만하고, 더 알아 가고 싶다고 분명히 말해",
    how: "다음에 만났을 때 직접 말해. 대답이 흐리면 한 달씩 기다리지 말고 네 시간을 써",
  },
  {
    match: /소개팅|만남|솔로|모솔|새로운\s?사람|인연/,
    partner: "처음 만난 상대도 너만큼 긴장해서 자기 모습을 다 못 보여 주는 거거든",
    fault: "첫인상 30분으로 합격 불합격부터 매기고 있잖아",
    turn: "30분이면 너도 네 모습 다 못 보여 줘",
    when: "누굴 만나고 돌아오는 길에",
    action: "크게 걸리는 게 없으면 두 번은 만나 봐",
    how: "첫 만남은 편했는지만 보고, 설렘은 두 번째에 판단하는 걸로 해",
  },
];

const DEFAULT_TOPIC: Topic = {
  match: /./,
  partner: "상대도 자기 나름의 이유가 있는데 그걸 아직 말로 못 꺼낸 거거든",
  fault: "혼자 결론부터 내고 상대한테는 확인을 안 했잖아",
  turn: "네 짐작이 맞는지는 상대만 알아",
  when: "이 일이 떠오를 때",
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
    { from: "chingu", text: `좋게 말하면 그렇고. 문제는 ${trap}. 지금도 ${t.fault}. ${t.turn}` },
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
    // 이 서비스가 하려는 일. 상대 얘기로 끝내지 않고 자기 마음을 한번 보게 한다
    { from: "nuna", text: `근데 ${t.when} 네 마음은 어땠어? 답은 안 해도 되니까, 오늘은 그 마음도 한번 들여다봐 줘` },
  );
  return { kind: "chat", messages };
}

/** 답장, 다툼, 서운함. 상대 사주를 모를 때 쓰는 상황별 행동 */
const CASES = ["답장이 늦을 때는", "싸웠을 때는", "서운할 때는"] as const;
const PLAIN_TIPS = ["한 번만 더 묻고 네 할 일을 해", "그날 안에 풀려고 하지 말고 언제 다시 얘기할지만 정해", "지난 일은 빼고 이번 일 하나만 말해"] as const;

/** 나에게 적은 기운을 채워 주는 사람의 모습 */
export const FIT: Record<Element, string> = {
  목: "먼저 뭘 하자고 제안하고 관계를 앞으로 끌어 주는 사람",
  화: "좋으면 좋다고 바로 말해 주는 사람",
  토: "기복이 적고 약속을 그대로 지키는 사람",
  금: "된다 안 된다가 분명한 사람",
  수: "다그치지 않고 얘기를 끝까지 들어 주는 사람",
};

/** 상대 일간별로, 지금 행동을 다르게 읽어 볼 실마리 */
const CLUE: Record<Element, string> = {
  목: "앞이 안 보인다고 느끼면 발을 멈춰. 싫어진 게 아니라 어디로 가는 사이인지 헷갈리는 걸 수도 있어",
  화: "반응이 미지근하면 금방 힘이 빠져. 네가 먼저 식은 줄 알고 있을 수도 있어",
  토: "마음이 있어도 속도를 안 내. 느린 걸 싫다는 뜻으로 읽으면 틀릴 수 있어",
  금: "할 말이 없으면 굳이 안 해. 짧은 답이 꼭 나쁜 신호는 아닐 수 있어",
  수: "생각할 게 생기면 조용해져. 조용한 게 정리하는 건지 쉬는 건지는 물어봐야 알아",
};

const missing = (s: Saju, whose: string) => {
  const list = missingOf(s);
  return list.length
    ? `${whose} 사주에 없는 것도 봐야 해. ${list.map((e) => `${e} 기운이 없어서 ${LACK[e]}`).join(". ")}`
    : `${whose} 사주에는 다섯 기운이 다 들어 있어. 어느 쪽 사람을 만나도 맞춰 갈 힘은 있는 거야`;
};

/** API 키가 없을 때 쓰는 개발용 1:1 풀이. 실제 서비스에서는 lib/ai/reading.ts가 만든다 */
export function buildSampleReading(input: BirthInput): Reading {
  const { saju, partner, match } = readBoth(input);
  const [image, love, trap] = ILJU[saju.dayPillar];
  const t = topicOf(input.concern);
  const you = josa(input.name, "아");
  const them = input.partner.name;
  const why = withName(t.partner, them);
  const compare = partner && compareOf(saju, partner, them);
  const mine = TRAIT[dayElement(saju)];
  const role = roleOf(saju);

  /** 두 캐릭터가 함께 쓰는 근거에 앞뒤 말만 다르게 붙인다 */
  const both = (facts: string[], nuna: [string, string], chingu: [string, string]) => ({
    nuna: [nuna[0], ...facts, nuna[1]],
    chingu: [chingu[0], ...facts, chingu[1]],
  });

  const write = (id: ChapterId): Pick<Chapter, "nuna" | "chingu"> => {
    switch (id) {
      case "me":
        return both(
          [
            `너는 ${saju.dayPillar}일주, ${image} 같은 사람이야. ${love}이지. 태어난 날이 ${dayElement(saju)} 기운이라 ${mine.core}`,
            mine.contact,
            `${role.text}이 제일 세. 그래서 ${role.love}`,
            missing(saju, "네"),
          ],
          [`${you}, 네 얘기부터 천천히 해 줄게`, `${trap}, 이건 약점이 아니라 ${saju.strongest} 기운이 많아서 나오는 습관이야. 그럴 수밖에 없었어`],
          [`${input.name} 왔냐. 여기서는 안 봐준다`, `문제는 ${trap}. ${saju.strongest} 기운이 많아서 그런 건 알겠는데, 상대는 그걸 모르잖아`],
        );
      case "habit":
        return both(
          [`${mine.fight}. 그러고 나서 제일 후회하는 것도 너고`, `평소에는 ${ELEMENT_HABIT[saju.strongest]}이 먼저 나와. 사이가 좋을 때는 이게 매력인데, 불안할 때는 상대한테 부담이 돼`, `너는 ${mine.need}. 그러니까 그걸 짐작하게 두지 말고 해 달라고 말하는 게 제일 빨라`],
          ["네가 연애할 때마다 비슷한 데서 힘들었다면 이유가 있어", "버릇을 없애라는 게 아니야. 나올 때 알아차리기만 해도 충분해"],
          ["매번 비슷한 데서 꼬였으면 상대 탓만은 아니야", "버릇 나오면 보내기 전에 10분만 멈춰. 그거 하나면 반은 줄어"],
        );
      case "fit":
        return both(
          [`네 사주에는 ${saju.weakest} 기운이 제일 적어. 그래서 ${FIT[saju.weakest]}이랑 있으면 편해`, `반대로 너처럼 ${saju.strongest} 기운이 센 사람을 만나면 처음엔 잘 통하는데, 같은 데서 같이 막혀`],
          ["너는 이런 사람 옆에서 제일 편하게 웃어", "지금 떠오르는 사람이 여기 안 맞아도 괜찮아. 없는 건 말로 부탁하면 돼"],
          ["설레는 사람 말고 너랑 맞는 사람 얘기야", "지금 그 사람이 이쪽이 아니면, 바라는 걸 말로 해야 알아. 눈치껏은 안 돼"],
        );
      case "partner": {
        if (!partner) {
          return both([why, "이건 네가 적어 준 얘기로만 짐작한 거라, 진짜 이유는 물어봐야 알아"], [`${them} 입장도 한번 볼까`, "그쪽도 그럴 수밖에 없는 사정이 있을 거야"], [`이제 ${them} 얘기`, "그러니까 네가 싫어서 그런다고 단정하지 마"]);
        }
        const [theirImage, theirLove, theirTrap] = ILJU[partner.dayPillar];
        const their = TRAIT[dayElement(partner)];
        return both(
          [
            `${josa(them, "은")} ${partner.dayPillar}일주, ${theirImage} 같은 사람이야. ${theirLove}이지. 태어난 날이 ${dayElement(partner)} 기운이라 ${their.core}`,
            `${josa(them, "은")} 이래. ${their.contact}`,
            `${roleOf(partner).text}이 제일 센 사람이라 ${roleOf(partner).love}`,
            missing(partner, `${them}의`),
          ],
          [`${josa(them, "이")} 왜 그러는지도 보여`, `${theirTrap}, 그것도 일부러 그러는 건 아닐 거야`],
          [`${them} 사주도 봐`, `약한 데는 ${theirTrap}. 이건 네가 고칠 수 있는 게 아니야`],
        );
      }
      case "same":
        return compare!.rows.some((r) => r.same)
          ? both(compare!.same, ["표에서 노란 줄이 둘이 똑같은 데야", "닮은 데가 있으면 상대가 왜 그러는지 짐작하기 쉬워. 그건 큰 힘이야"], ["노란 줄 보이지? 그게 겹치는 데야", "닮았다고 좋기만 한 거 아니야. 똑같이 고집부리면 아무도 안 풀어"])
          : both(compare!.same, ["둘을 나란히 놓고 봤어", "안 닮아서 끌리는 사이도 많아. 다르다는 걸 알고 시작하면 덜 서운해"], ["나란히 놓고 봐. 같은 줄이 하나도 없지", "그러니까 '나라면 안 그럴 텐데'는 이제 금지. 쟤는 네가 아니야"]);
      case "differ":
        return both([...compare!.differ, `싸울 때도 봐. 너는 ${mine.fight}. ${josa(them, "은")} ${TRAIT[dayElement(partner!)].fight}`], ["여기가 서로 오해하기 쉬운 데야", "누가 틀린 게 아니라 순서가 다른 거야. 너도 상대도 자기 방식대로 한 거야"], ["네가 헷갈린 이유가 여기 있어", "네 기준으로 상대 마음을 채점하지 마. 기준부터 다른데 점수가 맞겠냐"]);
      case "match":
        return both([match!, ...compare!.links, ...compare!.fills, `너는 ${mine.need}. ${josa(them, "은")} ${TRAIT[dayElement(partner!)].need}. 이거 하나씩만 서로 해 줘도 사이가 많이 편해져`], ["둘이 붙여 놓고 보면 이래", "궁합은 정해진 결말이 아니라 사용 설명서 같은 거야. 알고 있으면 덜 다쳐"], ["제일 궁금했던 거지", "궁합 좋다고 저절로 되는 것도 아니고 나쁘다고 끝도 아니야. 알고도 안 하면 그게 문제지"]);
      case "now":
        return both(
          partner
            ? [why, `${josa(them, "은")} ${dayElement(partner)} 기운이라 ${CLUE[dayElement(partner)]}`, "아직 모르는 건 상대 속마음이고, 확실한 건 네가 적어 준 일뿐이야. 둘을 섞어서 생각하면 더 불안해져"]
            : ["아직 모르는 건 상대 속마음이고, 확실한 건 네가 적어 준 일뿐이야. 둘을 섞어서 생각하면 더 불안해져"],
          ["이제 네가 적어 준 얘기로 돌아와 보자", `너는 ${ELEMENT_HABIT[saju.strongest]}이 큰 사람이라 불안했을 거야. 그럴 수밖에 없었고, ${them} 쪽도 자기 방식대로 한 거야`],
          ["그래서 지금 왜 이러냐면", `근데 ${t.fault}. ${t.turn}. 상대 마음은 확인하고 나서 판단해`],
        );
      case "heart":
        return both(
          ["화가 난 것 같아도 그 밑에는 서운함이나 불안이 있을 때가 많아. 네 마음은 어느 쪽에 더 가까워?", "소중한 사람 일이니까 마음이 흔들리는 거야. 아무렇지 않으면 그게 더 이상하지", `너는 ${mine.need}. 이번에도 정말 받고 싶었던 건 그거 아니었을까?`],
          ["상대 얘기 잠깐 내려놓고, 네 마음 먼저 들여다보자", "친한 친구가 똑같은 일로 속상해하면 뭐라고 해 줄 것 같아? 그 말을 오늘은 너한테 해 줘"],
          ["야, 쟤 말고 네 얘기 좀 하자", "친구가 이 일로 울면 '네 탓이야'라고 안 할 거잖아. 근데 왜 너한테만 그래. 너한테도 똑같이 해 줘"],
        );
      case "cases": {
        const tips = partner ? TRAIT[dayElement(partner)].tips : PLAIN_TIPS;
        const lines = CASES.map((when, i) => `${when} ${tips[i]}`);
        return {
          nuna: [`${lines[0]}. 기다리는 동안 너를 탓하지는 말고`, `${lines[1]}. 먼저 말 꺼내는 게 지는 거 아니야`, `${lines[2]}. 네가 서운한 건 서운한 거니까 말해도 돼`],
          chingu: [`${lines[0]}. 답장 시간 재고 있지 말고`, `${lines[1]}. 이겨서 뭐 하게`, `${lines[2]}. 말 안 하면 상대는 진짜 몰라`],
        };
      }
      case "action":
        return both([t.action, t.how, "그리고 답이 어떻게 오든 오늘 저녁은 너 좋아하는 걸로 챙겨 먹어"], ["여기까지 들었으면 할 일은 하나야", `결과가 어떻든 나는 네 편이야. ${you}, 너 충분히 할 수 있어`], ["길게 말했는데 할 일은 하나야", "했는지 안 했는지 내가 물어본다"]);
    }
  };

  return {
    source: "sample",
    analysis: { me: `${image}. ${trap}`, partner: partner ? ILJU[partner.dayPillar].join(". ") : why, conclusion: t.action },
    compare,
    chapters: chapterIds(Boolean(partner)).map((id) => ({ id, title: chapterTitle(id, input.name, them, Boolean(partner)), ...write(id) })),
  };
}
