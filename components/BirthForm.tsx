"use client";

import { useEffect, useRef, useState } from "react";
import type { Birth, BirthInput, Calendar, Gender, Who } from "@/lib/types";
import { CONCERN_MAX, type Field, InputError, NAME_MAX, parseConcern, parseInput, parseMe, parsePartner, UNNAMED } from "@/lib/validate";
import { Face } from "./Face";
import type { Purchase } from "./purchases";
import { Scene } from "./Scene";

const STEPS = ["고민", "나", "상대"];
export const LAST_STEP = STEPS.length - 1;
const label = "mb-2.5 block text-[15px] font-semibold";

/** 고쳐야 할 것. field가 없으면 맨 아래에 보여준다 */
type Problem = { message: string; field?: Field };
type Draft = { birth: string; calendar: Calendar; time: string; unknown: boolean };
const draftOf = (b?: Partial<Birth> | null): Draft => ({
  birth: b?.birth ?? "",
  calendar: b?.calendar ?? "solar",
  time: b?.time ?? "",
  unknown: b?.time === null,
});
const birthOf = (d: Draft) => ({ birth: d.birth, calendar: d.calendar, time: d.unknown ? null : d.time });

export function BirthForm({ initial, privacyHref, past, step, onNext, onBack, onSubmit }: {
  initial: Partial<BirthInput>;
  privacyHref?: string;
  /** 이 브라우저에서 산 풀이 */
  past: Purchase[];
  step: number;
  onNext: () => void;
  onBack: () => void;
  onSubmit: (v: BirthInput) => Promise<void>;
}) {
  const [concern, setConcern] = useState(initial.concern ?? "");
  const [name, setName] = useState(initial.name ?? "");
  const [gender, setGender] = useState<Gender | undefined>(initial.gender);
  const [mine, setMine] = useState(draftOf(initial));
  const [theirName, setTheirName] = useState(initial.partner && initial.partner.name !== UNNAMED ? initial.partner.name : "");
  const [theirs, setTheirs] = useState(draftOf(initial.partner?.birth));
  const [skip, setSkip] = useState(initial.partner?.birth === null);
  const [problem, setProblem] = useState<Problem | null>(null);
  const [busy, setBusy] = useState(false);

  const form = useRef<HTMLFormElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);

  const me = { ...birthOf(mine), name, gender };
  const partner = { name: theirName, birth: skip ? null : birthOf(theirs) };
  const last = step === LAST_STEP;

  // 단계가 바뀌면 맨 위로 올리고 제목으로 초점을 옮긴다. 브라우저 뒤로 가기로 바뀌어도 같다
  const shown = useRef(step);
  useEffect(() => {
    if (shown.current === step) return;
    shown.current = step;
    setProblem(null);
    form.current?.scrollTo(0, 0);
    heading.current?.focus({ preventScroll: true });
  }, [step]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;
    setProblem(null);
    try {
      [() => parseConcern(concern), () => parseMe(me), () => parsePartner(partner)][step]();
      if (!last) return onNext();
      setBusy(true);
      await onSubmit(parseInput({ ...me, concern, partner }));
    } catch (err) {
      const field = err instanceof InputError ? err.field : undefined;
      setProblem({ message: err instanceof Error ? err.message : "다시 시도해 주세요.", field });
      if (field) document.getElementById(idOf(field))?.focus();
    } finally {
      setBusy(false);
    }
  }

  const intro = step === 0;
  const idOf = (field: Field) => (field === "birth" || field === "time" ? `${last ? "their" : "me"}-${field}` : field);
  const at = (field: Field) => (problem?.field === field ? problem.message : undefined);
  /** 그 칸을 고치기 시작하면 안내를 지운다 */
  const fix = (field?: Field) => setProblem((p) => (p && p.field && p.field !== field ? p : null));
  const fixBirth = (set: (v: Draft) => void) => (v: Draft, field: Field) => {
    set(v);
    fix(field);
  };
  return (
    <form ref={form} onSubmit={submit} noValidate className="flex h-full flex-col overflow-y-auto *:shrink-0">
      {intro && (
        <div className="relative h-[clamp(320px,54%,460px)] overflow-hidden bg-sun [container-type:size]">
          <Scene className="absolute inset-0 size-full" />
          {/* 제목이 곧 누나가 건네는 말이다. 크기는 그림 위에 남는 높이에 맞춘다 */}
          <h1 ref={heading} tabIndex={-1} className="absolute top-[5.4cqh] left-4 flex h-[2.14em] w-[6.16em] origin-bottom-left animate-pop items-center justify-center text-[min(11.3cqw,(100cqh-62cqw-28px)/2.75)] leading-none font-extrabold tracking-[-0.045em] whitespace-nowrap outline-none [@media(max-height:749px)]:top-3 [@media(max-height:749px)]:text-[36px]">
            <svg viewBox="0 0 271 121" aria-hidden="true" className="absolute inset-x-0 top-0 w-full overflow-visible">
              <path d="M26 3C108-2 190 5 245 2Q269 4 268 28L270 66Q268 92 241 92C190 95 135 91 118 93Q106 112 88 121Q92 106 84 92L30 93Q3 92 3 66L2 28Q3 4 26 3Z" fill="#fff" stroke="#1c1f25" strokeWidth="5" strokeLinejoin="round" />
            </svg>
            <span className="relative">무슨 일 있어?</span>
          </h1>
          <div aria-hidden="true" className="text-[14px] font-semibold text-ink [@media(max-height:749px)]:hidden">
            <p className="absolute right-4 bottom-[max(62cqw,57.5cqh)] origin-bottom-right animate-pop rounded-[18px] rounded-br-[5px] border-2 border-ink bg-white px-3.5 py-2 [animation-delay:.6s]">일단 네 얘기부터</p>
          </div>
        </div>
      )}

      <div className={`flex flex-1 flex-col px-5 pb-6 *:shrink-0 ${intro ? "relative -mt-7 rounded-t-[28px] bg-wall pt-6" : "pt-5"}`}>
      <div role="img" aria-label={`${STEPS.length}단계 중 ${step + 1}단계, ${STEPS[step]}`} className={`flex gap-1.5 ${intro ? "hidden" : ""}`}>
        {STEPS.map((s, i) => (
          <span key={s} className="h-1 flex-1 overflow-hidden rounded-full bg-line">
            {i <= step && <span className={`block h-full origin-left rounded-full bg-mine ${i === step ? "animate-grow" : ""}`} />}
          </span>
        ))}
      </div>

      {intro && (
        <>
          <label htmlFor="concern" className="text-[24px] font-bold tracking-[-0.03em]">편하게 말해봐</label>
          <p className="mt-1 mb-3.5 text-[15px] tracking-[-0.02em] break-keep text-soft">내 편 하나, 냉철한 판단 하나. 둘 다 사주 보고 말해줘요.</p>
          <textarea
            id="concern"
            value={concern}
            maxLength={CONCERN_MAX}
            onChange={(e) => { setConcern(e.target.value); fix("concern"); }}
            {...invalid("concern", at("concern"))}
            rows={3}
            placeholder="썸 타는 사람이 답장이 점점 느려져"
            className="field h-auto min-h-[108px] flex-1 resize-none py-[15px] leading-relaxed"
          />
          <Notice id="concern" text={at("concern")} />
          {past.length > 0 && (
            <details className="mt-3 rounded-2xl bg-nuna px-4">
              <summary className="flex h-12 cursor-pointer items-center font-semibold">전에 본 풀이 {past.length}개</summary>
              <ul className="pb-2">
                {past.map((p) => (
                  <li key={p.token} className="border-t border-ink/10">
                    <a href={`/r#${p.token}`} className="flex min-h-12 items-center justify-between gap-3">
                      <span className="truncate font-medium">{p.names}</span>
                      <span className="shrink-0 text-[14px] text-ink/70">{new Date(p.at).toLocaleDateString("ko-KR", { month: "long", day: "numeric" })}</span>
                    </a>
                  </li>
                ))}
              </ul>
            </details>
          )}
        </>
      )}

      {step === 1 && (
        <div className="animate-rise">
          <Asker who="nuna" heading={heading} title="너는 누구야?" sub="생일은 사주만 보고 저장 안 해." />
          <label htmlFor="name" className={label}>이름</label>
          <input id="name" autoComplete="off" maxLength={NAME_MAX} value={name} onChange={(e) => { setName(e.target.value); fix("name"); }} placeholder="성 빼고, 별명도 돼" className="field" {...invalid("name", at("name"))} />
          <Notice id="name" text={at("name")} />
          <p className={`${label} mt-6`}>성별</p>
          <Choice id="gender" label="성별" value={gender} onChange={(v) => { setGender(v); fix("gender"); }} options={[["M", "남자"], ["F", "여자"]]} />
          <Notice id="gender" text={at("gender")} />
          <BirthFields id="me" value={mine} onChange={fixBirth(setMine)} at={at} />
        </div>
      )}

      {step === 2 && (
        <div className="animate-rise">
          <Asker who="chingu" heading={heading} title="상대는 누구야?" sub="아는 만큼만 적어도 돼." />
          <label htmlFor="their-name" className={label}>이름 <span className="font-normal text-soft">안 적어도 돼</span></label>
          <input id="their-name" autoComplete="off" maxLength={NAME_MAX} value={theirName} onChange={(e) => setTheirName(e.target.value)} placeholder="별명도 돼" className="field" />
          <label className="mt-2 flex min-h-11 w-fit cursor-pointer items-center gap-2.5">
            <input id="their-skip" type="checkbox" checked={skip} onChange={(e) => { setSkip(e.target.checked); setProblem(null); }} className="check" />
            생일을 모르거나 아직 상대가 없어
          </label>
          {!skip && <BirthFields id="their" value={theirs} onChange={fixBirth(setTheirs)} at={at} />}
        </div>
      )}

      <div className={`mt-auto ${intro ? "pt-4" : "pt-8"}`}>
        {problem && !problem.field && <p role="alert" className="mb-3 text-sm text-red">{problem.message}</p>}
        <div className="flex gap-2.5">
          {step > 0 && (
            <button type="button" onClick={onBack} className="btn-line w-[104px]">이전</button>
          )}
          <button disabled={busy} className="btn flex-1">{intro ? "무료로 얘기 듣기" : !last ? "다음" : busy ? "단톡방 여는 중" : "단톡방 열기"}</button>
        </div>
        <p className="mt-3 text-center text-[13px] text-soft">
          재미로 보는 풀이예요. {intro ? "가입은 필요 없어요." : "단톡방은 무료예요."}
          {privacyHref && <> <a href={privacyHref} target="_blank" rel="noopener" className="underline underline-offset-2">개인정보처리방침</a></>}
        </p>
      </div>
      </div>
    </form>
  );
}

/** 캐릭터가 말을 거는 모양의 단계 제목 */
function Asker({ who, heading, title, sub }: { who: Who; heading: React.Ref<HTMLHeadingElement>; title: string; sub: string }) {
  return (
    <div className="mt-7 mb-8 flex items-end gap-3">
      <Face who={who} className="size-[68px] shrink-0 rounded-full" />
      <div className={`rounded-[22px] rounded-bl-[6px] px-5 py-3.5 ${who === "nuna" ? "bg-nuna" : "bg-chingu"}`}>
        <h1 ref={heading} tabIndex={-1} className="text-[22px] leading-tight font-bold tracking-[-0.03em] outline-none">{title}</h1>
        <p className="mt-1 text-[15px] text-ink/70">{sub}</p>
      </div>
    </div>
  );
}

/** 19970314 → 1997.03.14 */
const dotted = (v: string) => [v.slice(0, 4), v.slice(4, 6), v.slice(6)].filter(Boolean).join(".");

/** 칸 바로 밑에 뜨는 안내 */
function Notice({ id, text }: { id: string; text?: string }) {
  return text ? <p id={`${id}-notice`} role="alert" className="mt-2 text-[14px] text-red">{text}</p> : null;
}
const invalid = (id: string, text?: string) => (text ? { "aria-invalid": true, "aria-describedby": `${id}-notice` } : {});

function BirthFields({ id, value, onChange, at }: { id: string; value: Draft; onChange: (v: Draft, field: Field) => void; at: (field: Field) => string | undefined }) {
  const set = (patch: Partial<Draft>, field: Field) => onChange({ ...value, ...patch }, field);
  return (
    <>
      <label htmlFor={`${id}-birth`} className={`${label} mt-6`}>생년월일</label>
      <input
        id={`${id}-birth`}
        inputMode="numeric"
        autoComplete="off"
        value={dotted(value.birth)}
        onChange={(e) => set({ birth: e.target.value.replace(/\D/g, "").slice(0, 8) }, "birth")}
        placeholder="1997.03.14"
        className="field text-[18px] font-semibold tracking-[0.02em] tabular-nums placeholder:font-normal"
        {...invalid(`${id}-birth`, at("birth"))}
      />
      <Notice id={`${id}-birth`} text={at("birth")} />
      <div className="h-2" />
      <Choice
        label="달력"
        value={value.calendar}
        onChange={(calendar) => set({ calendar }, "birth")}
        options={[["solar", "양력"], ["lunar", "음력"], ["lunar-leap", "음력 윤달"]]}
      />
      <label htmlFor={`${id}-time`} className={`${label} mt-6`}>태어난 시간 <span className="font-normal text-soft">몰라도 돼</span></label>
      <div className="flex items-center gap-3">
        <input
          id={`${id}-time`}
          type="time"
          value={value.unknown ? "" : value.time}
          disabled={value.unknown}
          onChange={(e) => set({ time: e.target.value }, "time")}
          {...invalid(`${id}-time`, at("time"))}
          className="field min-w-0 flex-1 disabled:opacity-50"
        />
        <label className="flex h-12 shrink-0 cursor-pointer items-center gap-2.5">
          <input
            id={`${id}-unknown`}
            type="checkbox"
            checked={value.unknown}
            onChange={(e) => set({ unknown: e.target.checked }, "time")}
            className="check"
          />
          모름
        </label>
      </div>
      <Notice id={`${id}-time`} text={at("time")} />
    </>
  );
}

function Choice<T extends string>({ id, label, value, onChange, options }: {
  id?: string;
  label: string;
  value: T | undefined;
  onChange: (v: T) => void;
  options: [T, string][];
}) {
  return (
    <div role="group" aria-label={label} className="options">
      {options.map(([v, text], i) => (
        <button
          key={v}
          id={i === 0 ? id : undefined}
          type="button"
          aria-pressed={value === v}
          onClick={() => onChange(v)}
        >
          {text}
        </button>
      ))}
    </div>
  );
}
