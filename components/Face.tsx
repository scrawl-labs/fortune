import type { Who } from "@/lib/types";
import { DOODLES } from "./doodles";

const TINT = { nuna: "#ff8a5c", chingu: "#6ea6e8" };

/** 낙서 하나. 색이 선 밖으로 조금 삐져나온 게 맞다. svg 안에서 쓴다 */
export function Doodle({ name, tint }: { name: keyof typeof DOODLES; tint?: string }) {
  const d: { tint?: string; paper?: string; ink: string } = DOODLES[name];
  return (
    <>
      {d.paper && <path d={d.paper} fill="#fff" />}
      {d.tint && <path fillRule="evenodd" d={d.tint} fill={tint} />}
      {name in TINT && <path d={d.paper} fill="#fff" />}
      <path d={d.ink} fillRule="evenodd" fill="#1c1f25" />
    </>
  );
}

/** 프로필 사진. 누나는 웃고 여사친은 무표정이다 */
export function Face({ who, className = "" }: { who: Who; className?: string }) {
  return (
    <svg viewBox="16 6 90 90" className={`border-[1.5px] border-ink bg-white ${className}`} aria-hidden="true">
      <Doodle name={who} tint={TINT[who]} />
    </svg>
  );
}

/** 팔까지 나오는 상반신. 배경은 놓이는 자리의 색을 쓴다 */
export function Bust({ who, className = "" }: { who: Who; className?: string }) {
  return (
    <svg viewBox="0 0 120 124" className={className} aria-hidden="true">
      <Doodle name={who} tint={TINT[who]} />
    </svg>
  );
}
