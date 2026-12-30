"use client";

import { useEffect, useRef, useState } from "react";
import type { Api, CheckoutSession, Gender, Who } from "@/lib/types";
import { ctaOf } from "@/lib/persona";

/** 결제 목업. 토스페이먼츠를 붙일 때 pay()에서 결제창을 띄우면 된다 (lib/payment/provider.ts 참고) */
export function PaymentSheet({ api, who, gender, onClose, onPaid }: {
  api: Api;
  who: Who;
  gender: Gender;
  onClose: () => void;
  onPaid: (token: string) => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [session, setSession] = useState<CheckoutSession | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!dialog.current?.open) dialog.current?.showModal();
    let alive = true;
    api.checkout(who).then(
      (s) => alive && setSession(s),
      (e: Error) => alive && setError(e.message),
    );
    return () => { alive = false; };
  }, [api, who]);

  async function pay() {
    if (!session) return;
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
      className="mx-auto mt-auto mb-0 w-full max-w-[520px] rounded-t-3xl bg-paper text-ink backdrop:bg-black/50"
    >
      <div className="px-5 pt-6 pb-7">
        <h2 id="pay-title" className="font-display text-2xl leading-tight">{ctaOf(who, gender)}</h2>
        <p className="mt-2 text-soft">적어 준 고민을 하나하나 짚어 주는 1:1 풀이예요.</p>
        <p className="mt-5 flex items-baseline justify-between border-t border-line pt-4">
          <span>{session?.orderName ?? "주문 준비 중"}</span>
          <strong className="text-2xl tabular-nums">{session ? `${session.amount.toLocaleString("ko-KR")}원` : ""}</strong>
        </p>
        {error && <p role="alert" className="mt-3 font-semibold">{error}</p>}
        <button onClick={pay} disabled={!session || busy} className="mt-5 h-14 w-full rounded-2xl bg-mine text-lg font-bold text-white disabled:opacity-60">
          {busy ? "확인 중" : "테스트로 결제하기"}
        </button>
        <button onClick={() => dialog.current?.close()} className="mt-1 h-12 w-full text-soft">다음에 할게</button>
        {session?.provider !== "toss" && <p className="mt-1 text-center text-sm text-soft">목업이라 돈은 빠져나가지 않아요.</p>}
      </div>
    </dialog>
  );
}
