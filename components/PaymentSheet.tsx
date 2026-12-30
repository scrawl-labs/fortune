"use client";

import { useEffect, useRef, useState } from "react";
import type { Api, CheckoutSession, Gender, Who } from "@/lib/types";
import { ctaOf, nameOf } from "@/lib/persona";
import { Bust } from "./Face";

/** 결제 목업. 토스페이먼츠를 붙일 때 pay()에서 결제창을 띄우면 된다 (lib/payment/provider.ts 참고) */
export function PaymentSheet({ api, who, gender, chapters, onClose, onPaid }: {
  api: Api;
  who: Who;
  gender: Gender;
  /** 풀이 목차 */
  chapters: string[];
  onClose: () => void;
  onPaid: (token: string) => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [session, setSession] = useState<CheckoutSession | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [agreed, setAgreed] = useState(false);

  useEffect(() => {
    if (!dialog.current?.open) dialog.current?.showModal();
    let alive = true;
    api.checkout().then(
      (s) => alive && setSession(s),
      (e: Error) => alive && setError(e.message),
    );
    return () => { alive = false; };
  }, [api]);

  async function pay() {
    if (!session) return;
    if (!agreed) return setError("동의해야 풀이를 만들 수 있어요.");
    setBusy(true);
    setError("");
    try {
      onPaid((await api.confirm(session)).token);
    } catch (e) {
      setError(e instanceof Error ? e.message : "결제하지 못했어요.");
      setBusy(false);
    }
  }

  return (
    <dialog
      ref={dialog}
      onClose={onClose}
      onClick={(e) => e.target === dialog.current && dialog.current?.close()}
      aria-labelledby="pay-title"
      className="m-auto max-h-[calc(100%-24px)] w-[min(380px,100%-32px)] rounded-[28px] bg-wall text-ink open:animate-rise backdrop:bg-[#0a0d1880]"
    >
      <div className="flex h-[112px] justify-center gap-3 overflow-hidden bg-sun">
        <Bust who="nuna" className="mt-2 h-[132px]" />
        <Bust who="chingu" className="mt-2 h-[132px]" />
      </div>
      <div className="px-6 pt-5 pb-3">
        <h2 id="pay-title" className="text-[22px] font-bold leading-tight tracking-[-0.02em]">{ctaOf(who, gender)}</h2>
        <p className="mt-1.5 text-[15px] text-soft">사주로 보는 1:1 풀이 {chapters.length}장이에요. 한 번 결제하면 {nameOf("nuna", gender)}와 {nameOf("chingu", gender)} 얘기를 둘 다 들을 수 있어요.</p>
        <ul className="mt-3 flex flex-wrap gap-1.5">
          {chapters.map((c) => <li key={c} className="rounded-full bg-paper px-3 py-1 text-[14px] font-medium">{c}</li>)}
        </ul>
        <p className="mt-4 flex items-baseline justify-between border-t border-dashed border-edge pt-4">
          <span>{session?.orderName ?? "주문 준비 중"}</span>
          <strong className="text-2xl tabular-nums">{session ? `${session.amount.toLocaleString("ko-KR")}원` : ""}</strong>
        </p>
        {/* 받는 곳, 항목, 기간은 처리방침의 "국외로 보내는 정보"에 있다 */}
        <div className="mt-3 flex min-h-11 items-center justify-between gap-2 text-[14px]">
          <label className="flex min-h-11 cursor-pointer items-center gap-2.5">
            <input id="agree" type="checkbox" checked={agreed} onChange={(e) => { setAgreed(e.target.checked); setError(""); }} className="check" />
            <span>개인정보 국외 이전 동의 <span className="whitespace-nowrap">(만 14세 이상)</span></span>
          </label>
          {api.privacyHref && <a href={`${api.privacyHref}#overseas`} target="_blank" rel="noopener" className="shrink-0 py-3 text-soft underline underline-offset-2">보기</a>}
        </div>
        {error && <p role="alert" className="mt-3 text-sm text-red">{error}</p>}
        <button onClick={pay} disabled={!session || busy} className="btn mt-2 w-full">
          {busy ? "확인 중" : "테스트로 결제하기"}
        </button>
        <button onClick={() => dialog.current?.close()} className="mt-1 h-12 w-full text-[15px] font-semibold text-soft">다음에 할게</button>
        {session?.provider !== "toss" && <p className="pb-2 text-center text-[13px] text-soft">목업이라 돈은 빠져나가지 않아요.</p>}
      </div>
    </dialog>
  );
}
