"use client";

import { useCallback, useEffect, useRef, useState } from "react";

const KEY = "yeonae";
type Entry = { id: string; view: number; depth: number };

/**
 * 화면 번호를 브라우저 기록에 쌓아서 뒤로 가기가 이전 화면으로 가게 한다. 주소는 바뀌지 않는다.
 * 기록에는 번호만 남기고 입력 내용은 넣지 않는다. 그래서 새로고침하면 남은 기록을 건너뛰고 처음(0)으로 돌아간다.
 */
export function useBackStack() {
  const [view, setView] = useState(0);
  const now = useRef<Entry>({ id: "", view: 0, depth: 0 });
  const leaving = useRef(false);

  useEffect(() => {
    const id = (now.current.id ||= `${Date.now()}-${Math.random()}`);
    const sync = () => {
      leaving.current = false;
      const entry = window.history.state?.[KEY] as Entry | undefined;
      if (entry?.id === id) now.current = entry;
      else if (entry && entry.depth > 0) return window.history.go(-entry.depth); // 새로고침 전의 기록
      else {
        now.current = { id, view: 0, depth: 0 };
        window.history.replaceState({ ...window.history.state, [KEY]: now.current }, "");
      }
      setView(now.current.view);
    };
    sync();
    window.addEventListener("popstate", sync);
    return () => window.removeEventListener("popstate", sync);
  }, []);

  const push = useCallback((next: number) => {
    now.current = { ...now.current, view: next, depth: now.current.depth + 1 };
    window.history.pushState({ ...window.history.state, [KEY]: now.current }, "");
    setView(next);
  }, []);

  /** 빠르게 두 번 눌러도 한 번만 돌아간다 */
  const back = useCallback(() => {
    if (leaving.current || now.current.depth === 0) return;
    leaving.current = true;
    window.history.back();
  }, []);

  /** 기다리는 동안 다른 화면으로 옮겼는지 확인할 때 쓴다 */
  const isAt = useCallback((v: number) => now.current.view === v, []);

  return { view, push, back, isAt };
}
