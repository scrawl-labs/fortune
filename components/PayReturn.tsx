"use client";

import { useEffect, useRef, useState } from "react";
import type { Gender } from "@/lib/types";
import { httpApi } from "@/lib/api-client";
import { Writing } from "./Writing";
import { holdPending, listPurchases, pendingFor, pendingWho, remember } from "./purchases";

/** 결제창에서 받은 인증을 서버에서 확정하고 풀이로 보낸다 */
export function PayReturn() {
  const [names, setNames] = useState<string[]>();
  const [gender, setGender] = useState<Gender>();
  const [error, setError] = useState("");
  /** 승인을 다시 확인해 볼 수 있는 오류인지 */
  const [retry, setRetry] = useState(false);
  const [attempt, setAttempt] = useState(0);
  /** 같은 확인을 두 번 보내지 않는다 */
  const asked = useRef(-1);

  useEffect(() => {
    if (asked.current === attempt) return;
    asked.current = attempt;
    setError("");
    const q = new URLSearchParams(window.location.search);
    const ticket = q.get("order") ?? "";
    const paymentKey = q.get("paymentKey");
    const open = (token: string) => window.location.replace(`/r#${token}`);

    const bought = listPurchases().find((p) => p.order === ticket);
    if (bought) return open(bought.token);
    const input = pendingFor(ticket);
    if (!paymentKey) {
      setError(q.get("code") === "PAY_PROCESS_CANCELED" ? "결제를 취소했어요." : q.get("message") || "결제하지 못했어요.");
      return;
    }
    // 고민이 없으면 풀이를 만들 수 없다. 아직 승인 전이라 여기서 멈추면 돈이 빠져나가지 않는다
    if (!input) {
      setError("다른 창에서 이어져서 적은 고민을 찾지 못했어요. 결제는 끝내지 않아서 돈이 빠져나가지 않았어요. 처음부터 다시 해 주세요.");
      return;
    }
    setNames([input.name, input.partner.name]);
    setGender(input.gender);
    httpApi.confirm({ ticket, paymentKey }).then(
      ({ token }) => {
        remember(token, `${input.name}, ${input.partner.name}`, ticket);
        holdPending(token, input, pendingWho());
        open(token);
      },
      (e: Error) => {
        setRetry(true);
        setError(e.message);
      },
    );
  }, [attempt]);

  if (!error) return <Writing names={names} gender={gender} title="결제 확인하는 중" sub="창을 닫지 마세요" />;
  return (
    <div className="grid h-full place-content-center gap-3 px-6 text-center">
      <p role="alert" className="mb-1 break-keep">{error}</p>
      {retry && <button onClick={() => { setRetry(false); setAttempt(attempt + 1); }} className="btn">다시 확인</button>}
      <button onClick={() => window.location.replace("/")} className={retry ? "btn-line" : "btn"}>돌아가기</button>
    </div>
  );
}
