"use client";

import { useEffect, useRef, useState } from "react";
import type { Birth, BirthInput, Calendar, Gender } from "@/lib/types";
import { CONCERN_MAX, NAME_MAX, parseConcern, parseInput, parseMe, parsePartner, UNNAMED } from "@/lib/validate";
import { nameOf } from "@/lib/persona";
import { Face } from "./Face";

const STEPS = ["고민", "나", "상대"];
export const LAST_STEP = STEPS.length - 1;
const title = "pt-9 text-[28px] font-bold leading-[1.35] tracking-[-0.03em] outline-none";

type Draft = { birth: string; calendar: Calendar; time: string; unknown: boolean };
const draftOf = (b?: Partial<Birth> | null): Draft => ({
  birth: b?.birth ?? "",
  calendar: b?.calendar ?? "solar",
  time: b?.time ?? "",
  unknown: b?.time === null,
});
const birthOf = (d: Draft) => ({ birth: d.birth, calendar: d.calendar, time: d.unknown ? null : d.time });

export function BirthForm({ initial, step, onNext, onBack, onSubmit }: {
  initial: Partial<BirthInput>;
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
  const [error, setError] = useState("");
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
    setError("");
    form.current?.scrollTo(0, 0);
    heading.current?.focus({ preventScroll: true });
  }, [step]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;
    setError("");
    try {
      [() => parseConcern(concern), () => parseMe(me), () => parsePartner(partner)][step]();
      if (!last) return onNext();
      setBusy(true);
      await onSubmit(parseInput({ ...me, concern, partner }));
    } catch (err) {
      setError(err instanceof Error ? err.message : "다시 시도해 주세요.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form ref={form} onSubmit={submit} noValidate className="flex h-full flex-col overflow-y-auto px-5 pb-8 *:shrink-0">
      <div role="img" aria-label={`${STEPS.length}단계 중 ${step + 1}단계, ${STEPS[step]}`} className="flex gap-1.5 pt-5">
        {STEPS.map((s, i) => <span key={s} className={`h-1 flex-1 rounded-full ${i <= step ? "bg-mine" : "bg-line"}`} />)}
      </div>

      {step === 0 && (
        <>
          <h1 ref={heading} tabIndex={-1} className="pt-7 font-display text-[40px] leading-[1.3] tracking-[-0.04em] outline-none">연애 대책회의</h1>
          <p className="mt-3 text-soft">내 편 하나, 팩폭 하나. 둘 다 너희 사주 보고 말해.</p>

          <div className="mt-8 grid grid-cols-2 gap-3" aria-hidden="true">
            <div>
              <p className="mb-2 rounded-[20px] rounded-bl-md bg-paper px-4 py-2.5 text-[15px] font-medium">누가 우리 애 힘들게 했어</p>
              <Face who="nuna" className="aspect-[5/4] w-full rounded-[26px]" />
            </div>
            <div>
              <p className="mb-2 rounded-[20px] rounded-br-md bg-chingu px-4 py-2.5 text-[15px] font-medium text-on-chingu">일단 네 얘기부터 들어 보고</p>
              <Face who="chingu" className="aspect-[5/4] w-full rounded-[26px]" />
            </div>
          </div>

          <label htmlFor="concern" className="mt-10 mb-3 text-[17px] font-semibold">무슨 일이야?</label>
          <textarea
            id="concern"
            value={concern}
            maxLength={CONCERN_MAX}
            onChange={(e) => setConcern(e.target.value)}
            rows={3}
            placeholder="썸 타는 사람이 답장이 점점 느려져"
            className="field h-auto min-h-[124px] resize-none py-[13px]"
          />
        </>
      )}

      {step === 1 && (
        <>
          <h1 ref={heading} tabIndex={-1} className={title}>너는 누구야?</h1>
          <p className="mt-2 mb-9 text-soft">네 사주부터 볼게.</p>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="name" className="mb-3 block text-[17px] font-semibold">이름</label>
              <input id="name" autoComplete="off" maxLength={NAME_MAX} value={name} onChange={(e) => setName(e.target.value)} placeholder="성 빼고, 별명도 돼" className="field" />
            </div>
            <div>
              <p className="text-[17px] font-semibold">성별</p>
              <Choice label="성별" value={gender} onChange={setGender} options={[["M", "남자"], ["F", "여자"]]} />
            </div>
          </div>
          {gender === "F" && <p className="mt-2 text-sm text-soft">누나 대신 {nameOf("nuna", "F")}가 들어와요.</p>}
          <BirthFields id="me" value={mine} onChange={setMine} />
        </>
      )}

      {step === 2 && (
        <>
          <h1 ref={heading} tabIndex={-1} className={title}>상대는 누구야?</h1>
          <p className="mt-2 mb-9 text-soft">아는 만큼만 적어도 돼.</p>
          <label htmlFor="their-name" className="mb-3 block text-[17px] font-semibold">이름 <span className="font-normal text-soft">안 적어도 돼</span></label>
          <input id="their-name" autoComplete="off" maxLength={NAME_MAX} value={theirName} onChange={(e) => setTheirName(e.target.value)} placeholder="별명도 돼" className="field" />
          <label className="mt-3 flex min-h-11 w-fit cursor-pointer items-center gap-2.5">
            <input id="their-skip" type="checkbox" checked={skip} onChange={(e) => setSkip(e.target.checked)} className="check" />
            생일을 모르거나 아직 상대가 없어
          </label>
          {!skip && <BirthFields id="their" value={theirs} onChange={setTheirs} />}
        </>
      )}

      <div className="mt-auto pt-10">
        {error && <p role="alert" className="mb-3 text-sm text-red">{error}</p>}
        <div className="flex gap-2.5">
          {step > 0 && (
            <button type="button" onClick={onBack} className="btn-line flex-1">이전</button>
          )}
          <button disabled={busy} className="btn flex-1">{!last ? "다음" : busy ? "단톡방 여는 중" : "단톡방 열기"}</button>
        </div>
        <p className="mt-3 text-center text-sm text-soft">재미로 보는 풀이예요. 단톡방은 무료예요.</p>
      </div>
    </form>
  );
}

function BirthFields({ id, value, onChange }: { id: string; value: Draft; onChange: (v: Draft) => void }) {
  const set = (patch: Partial<Draft>) => onChange({ ...value, ...patch });
  return (
    <>
      <label htmlFor={`${id}-birth`} className="mt-8 mb-3 block text-[17px] font-semibold">생년월일</label>
      <input
        id={`${id}-birth`}
        inputMode="numeric"
        autoComplete="off"
        value={value.birth}
        onChange={(e) => set({ birth: e.target.value.replace(/\D/g, "").slice(0, 8) })}
        placeholder="19970314"
        className="field tabular-nums"
      />
      <Choice
        label="달력"
        value={value.calendar}
        onChange={(calendar) => set({ calendar })}
        options={[["solar", "양력"], ["lunar", "음력"], ["lunar-leap", "음력 윤달"]]}
      />
      <label htmlFor={`${id}-time`} className="mt-8 mb-3 block text-[17px] font-semibold">태어난 시간</label>
      <div className="flex items-center gap-3">
        <input
          id={`${id}-time`}
          type="time"
          value={value.unknown ? "" : value.time}
          disabled={value.unknown}
          onChange={(e) => set({ time: e.target.value })}
          className="field min-w-0 flex-1 disabled:opacity-50"
        />
        <label className="flex h-12 shrink-0 cursor-pointer items-center gap-2.5">
          <input
            id={`${id}-unknown`}
            type="checkbox"
            checked={value.unknown}
            onChange={(e) => set({ unknown: e.target.checked })}
            className="check"
          />
          모름
        </label>
      </div>
    </>
  );
}

function Choice<T extends string>({ label, value, onChange, options }: {
  label: string;
  value: T | undefined;
  onChange: (v: T) => void;
  options: [T, string][];
}) {
  return (
    <div role="group" aria-label={label} className="mt-2 flex flex-wrap gap-x-6">
      {options.map(([v, text]) => (
        <button
          key={v}
          type="button"
          aria-pressed={value === v}
          onClick={() => onChange(v)}
          className="option"
        >
          {text}
        </button>
      ))}
    </div>
  );
}
