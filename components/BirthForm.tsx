"use client";

import { useState } from "react";
import type { Birth, BirthInput, Calendar, Gender } from "@/lib/types";
import { CONCERN_MAX, NAME_MAX, parseInput, UNNAMED } from "@/lib/validate";
import { nameOf } from "@/lib/persona";
import { Face } from "./Face";

const field = "h-12 w-full rounded-xl border border-line bg-paper px-4 text-base text-ink placeholder:text-soft";

type Draft = { birth: string; calendar: Calendar; time: string; unknown: boolean };
const draftOf = (b?: Partial<Birth> | null): Draft => ({
  birth: b?.birth ?? "",
  calendar: b?.calendar ?? "solar",
  time: b?.time ?? "",
  unknown: b?.time === null,
});
const birthOf = (d: Draft) => ({ birth: d.birth, calendar: d.calendar, time: d.unknown ? null : d.time });

export function BirthForm({ initial, onSubmit }: { initial: Partial<BirthInput>; onSubmit: (v: BirthInput) => Promise<void> }) {
  const [concern, setConcern] = useState(initial.concern ?? "");
  const [name, setName] = useState(initial.name ?? "");
  const [gender, setGender] = useState<Gender | undefined>(initial.gender);
  const [mine, setMine] = useState(draftOf(initial));
  const [theirName, setTheirName] = useState(initial.partner && initial.partner.name !== UNNAMED ? initial.partner.name : "");
  const [theirs, setTheirs] = useState(draftOf(initial.partner?.birth));
  const [skip, setSkip] = useState(initial.partner?.birth === null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      await onSubmit(
        parseInput({
          ...birthOf(mine),
          name,
          gender,
          concern,
          partner: { name: theirName, birth: skip ? null : birthOf(theirs) },
        }),
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "다시 시도해 주세요.");
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} noValidate className="flex h-full flex-col overflow-y-auto px-5 pb-8 *:shrink-0">
      <h1 className="pt-8 font-display text-[40px] leading-[1.05]">연애 대책회의</h1>
      <p className="mt-2 text-soft">내 편 하나, 팩폭 하나. 둘 다 너희 사주 보고 말해.</p>

      <div className="mt-5 grid grid-cols-2 gap-3" aria-hidden="true">
        <div>
          <p className="mb-2 rounded-2xl rounded-bl-sm bg-paper px-3 py-2 text-[15px]">누가 우리 애 힘들게 했어</p>
          <Face who="nuna" className="aspect-[5/4] w-full rounded-2xl" />
        </div>
        <div>
          <p className="mb-2 rounded-2xl rounded-br-sm bg-chingu px-3 py-2 text-[15px] text-on-chingu">일단 네 얘기부터 들어 보고</p>
          <Face who="chingu" className="aspect-[5/4] w-full rounded-2xl" />
        </div>
      </div>

      <label htmlFor="concern" className="mt-6 mb-2 font-semibold">무슨 일이야?</label>
      <textarea
        id="concern"
        value={concern}
        maxLength={CONCERN_MAX}
        onChange={(e) => setConcern(e.target.value)}
        rows={3}
        placeholder="썸 타는 사람이 답장이 점점 느려져"
        className="w-full resize-none rounded-xl border border-line bg-paper px-4 py-3 text-base text-ink placeholder:text-soft"
      />

      <fieldset className="mt-7 border-t border-line pt-5">
        <legend className="float-left mb-3 w-full font-display text-2xl">너</legend>
        <div className="clear-both grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="name" className="mb-2 block font-semibold">이름</label>
            <input id="name" autoComplete="off" maxLength={NAME_MAX} value={name} onChange={(e) => setName(e.target.value)} placeholder="성 빼고, 별명도 돼" className={field} />
          </div>
          <div>
            <p className="font-semibold">성별</p>
            <Choice label="성별" value={gender} onChange={setGender} options={[["M", "남자"], ["F", "여자"]]} />
          </div>
        </div>
        {gender === "F" && <p className="mt-2 text-sm text-soft">누나 대신 {nameOf("nuna", "F")}가 들어와요.</p>}
        <BirthFields id="me" value={mine} onChange={setMine} />
      </fieldset>

      <fieldset className="mt-7 border-t border-line pt-5">
        <legend className="float-left mb-3 w-full font-display text-2xl">상대</legend>
        <label htmlFor="their-name" className="clear-both mb-2 block font-semibold">이름 <span className="font-normal text-soft">안 적어도 돼</span></label>
        <input id="their-name" autoComplete="off" maxLength={NAME_MAX} value={theirName} onChange={(e) => setTheirName(e.target.value)} placeholder="별명도 돼" className={field} />
        <label className="mt-3 flex h-11 w-fit items-center gap-2">
          <input id="their-skip" type="checkbox" checked={skip} onChange={(e) => setSkip(e.target.checked)} className="size-5 accent-mine" />
          생일을 모르거나 아직 상대가 없어
        </label>
        {!skip && <BirthFields id="their" value={theirs} onChange={setTheirs} />}
      </fieldset>

      {error && <p role="alert" className="mt-5 font-semibold text-ink">{error}</p>}
      <button disabled={busy} className="mt-6 h-14 w-full shrink-0 rounded-2xl bg-mine text-lg font-bold text-white disabled:opacity-60">
        {busy ? "단톡방 여는 중" : "단톡방 열기"}
      </button>
      <p className="mt-3 text-center text-sm text-soft">재미로 보는 풀이예요. 단톡방은 무료예요.</p>
    </form>
  );
}

function BirthFields({ id, value, onChange }: { id: string; value: Draft; onChange: (v: Draft) => void }) {
  const set = (patch: Partial<Draft>) => onChange({ ...value, ...patch });
  return (
    <>
      <label htmlFor={`${id}-birth`} className="mt-4 mb-2 block font-semibold">생년월일</label>
      <input
        id={`${id}-birth`}
        inputMode="numeric"
        autoComplete="off"
        value={value.birth}
        onChange={(e) => set({ birth: e.target.value.replace(/\D/g, "").slice(0, 8) })}
        placeholder="19970314"
        className={`${field} tabular-nums`}
      />
      <Choice
        label="달력"
        value={value.calendar}
        onChange={(calendar) => set({ calendar })}
        options={[["solar", "양력"], ["lunar", "음력"], ["lunar-leap", "음력 윤달"]]}
      />
      <label htmlFor={`${id}-time`} className="mt-4 mb-2 block font-semibold">태어난 시간</label>
      <div className="flex items-center gap-3">
        <input
          id={`${id}-time`}
          type="time"
          value={value.unknown ? "" : value.time}
          disabled={value.unknown}
          onChange={(e) => set({ time: e.target.value })}
          className={`${field} min-w-0 flex-1 disabled:opacity-50`}
        />
        <label className="flex h-12 shrink-0 items-center gap-2">
          <input
            id={`${id}-unknown`}
            type="checkbox"
            checked={value.unknown}
            onChange={(e) => set({ unknown: e.target.checked })}
            className="size-5 accent-mine"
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
    <div role="group" aria-label={label} className="mt-2 flex gap-2">
      {options.map(([v, text]) => (
        <button
          key={v}
          type="button"
          aria-pressed={value === v}
          onClick={() => onChange(v)}
          className="h-11 flex-1 rounded-xl border border-line bg-paper aria-pressed:border-ink aria-pressed:bg-ink aria-pressed:font-bold aria-pressed:text-wall"
        >
          {text}
        </button>
      ))}
    </div>
  );
}
