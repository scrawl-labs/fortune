"use client";

import { useState } from "react";

export interface ReadingLink {
  token: string;
  /** 저장된 풀이 화면에서만 지울 수 있다 */
  onErase?: () => Promise<void>;
}

/** 나중에 다시 볼 링크를 복사하거나 풀이를 지운다 */
export function LinkBox({ token, onErase }: ReadingLink) {
  const [note, setNote] = useState("");
  const [sure, setSure] = useState(false);
  const url = `${window.location.origin}/r#${token}`;

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setNote("링크를 복사했어요.");
    } catch {
      setNote(url);
    }
  }
  return (
    <div className="mt-3 rounded-2xl bg-paper px-4 pt-4 pb-1.5 text-left text-[14px]">
      <p>90일 동안 다시 볼 수 있어요. 링크가 있으면 누구나 볼 수 있으니 나만 보관해 주세요.</p>
      <p className="flex gap-5 font-semibold">
        <button onClick={copy} className="h-11 underline underline-offset-4">링크 복사</button>
        {onErase && (
          <button
            onClick={() => (sure ? onErase().catch((e: Error) => setNote(e.message)) : setSure(true))}
            className="h-11 text-red underline underline-offset-4"
          >
            {sure ? "한 번 더 누르면 지워져요" : "이 풀이 지우기"}
          </button>
        )}
      </p>
      {note && <p role="status" className="pb-3 break-all text-soft select-all">{note}</p>}
    </div>
  );
}
