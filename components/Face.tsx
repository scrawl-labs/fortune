import type { Who } from "@/lib/types";

const SKIN = "#ffd9c4";
const LINE = "#2b141c";

/** 두 캐릭터의 얼굴. 누나는 긴 웨이브에 눈웃음, 여사친은 단발에 치켜뜬 눈썹 */
export function Face({ who, className = "" }: { who: Who; className?: string }) {
  const nuna = who === "nuna";
  return (
    <svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice" className={className} aria-hidden="true">
      <rect width="100" height="100" fill={nuna ? "#f59a6b" : "#8fc3e8"} />
      {nuna ? (
        <path d="M50 12C25 12 18 32 20 50c1 12-9 20-8 34 1 10 10 16 16 16h44c8 0 16-6 16-16 1-14-8-22-8-34 2-20-6-38-30-38z" fill="#6d3226" />
      ) : (
        <path d="M50 11C24 11 17 30 17 48c0 12-1 20-3 27h72c-2-7-3-15-3-27 0-19-8-37-33-37z" fill="#2c2733" />
      )}
      <path d="M41 68h18v14c0 5-18 5-18 0z" fill="#f0b89d" />
      <path d={nuna ? "M22 100c2-15 14-20 28-20s26 5 28 20z" : "M20 100c2-14 14-19 30-19s28 5 30 19z"} fill={nuna ? "#fff3e6" : "#c92f1c"} />
      {!nuna && <path d="M38 82l12 9 12-9-4 13H42z" fill="#e8553f" />}
      <path d="M29 46c0-14 9-20 21-20s21 6 21 20c0 17-10 29-21 29S29 63 29 46z" fill={SKIN} />
      {nuna ? (
        <path d="M27 48c1-15 9-21 17-22-3 6-9 11-17 22zm46 0c-1-15-12-22-29-22 7 9 19 11 29 22z" fill="#6d3226" />
      ) : (
        <path d="M27 45c-1-16 9-22 23-22s24 6 23 22c-6-1-9-4-11-8-8 5-24 7-35 8z" fill="#2c2733" />
      )}
      <circle cx="35" cy="59" r="4.5" fill="#f79a86" opacity={nuna ? 0.8 : 0.35} />
      <circle cx="65" cy="59" r="4.5" fill="#f79a86" opacity={nuna ? 0.8 : 0.35} />
      <g fill="none" stroke={LINE} strokeWidth="2.4" strokeLinecap="round">
        {nuna ? (
          <>
            <path d="M36 53c2-3 6-3 8 0M56 53c2-3 6-3 8 0" />
            <path d="M44 64c3 4 9 4 12 0" />
          </>
        ) : (
          <>
            <path d="M35 48l9 1M56 45l9-3" />
            <path d="M45 66c4 1 8 0 11-3" />
          </>
        )}
      </g>
      {!nuna && (
        <g fill={LINE}>
          <circle cx="40" cy="54" r="2.6" />
          <circle cx="60" cy="54" r="2.6" />
        </g>
      )}
    </svg>
  );
}
