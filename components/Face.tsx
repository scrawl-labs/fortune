import type { Who } from "@/lib/types";

const INK = "#1c1f25";
const SKIN = "#ffdcc8";
const SHADE = "#eeb59d";

/** 프로필 사진. 누나는 따뜻한 색, 여사친은 차가운 색 */
export function Face({ who, className = "" }: { who: Who; className?: string }) {
  return (
    <svg viewBox="16 4 88 88" preserveAspectRatio="xMidYMin slice" className={className} aria-hidden="true">
      <rect x="-60" y="-60" width="240" height="260" fill={who === "nuna" ? "#f7cdb8" : "#a9c1dd"} />
      <Bust who={who} />
    </svg>
  );
}

/** 배경 없는 상반신. 폭 120, 높이 130. 빛은 왼쪽 위에서 온다 */
export function Bust({ who }: { who: Who }) {
  return who === "nuna" ? <Nuna /> : <Chingu />;
}

/** 긴 웨이브에 눈웃음 */
function Nuna() {
  return (
    <g strokeLinecap="round" strokeLinejoin="round">
      <path d="M60 11C35 11 25 29 26 50c1 13-8 21-9 35-1 14 5 26 15 32h56c10-6 16-18 15-32-1-14-10-22-9-35C95 29 85 11 60 11z" fill="#4e2822" />
      <path d="M14 134c1-24 13-35 34-38 4 7 20 7 24 0 21 3 33 14 34 38z" fill="#fff6ec" />
      <path d="M81 98c14 5 24 15 25 36H88c0-14-2-25-7-36z" fill="#eadccd" />
      <path d="M51 74h18v20c0 8-18 8-18 0z" fill={SKIN} />
      <path d="M51 79c6 7 12 7 18 1v9c-6 5-13 3-18-4z" fill={SHADE} />
      <path d="M46 95c5 10 23 10 28 0l3 4c-6 12-28 12-34 0z" fill="#fffdf9" />
      <path d="M38 50c0-16 9-25 22-25s22 9 22 25c0 20-11 35-22 35S38 70 38 50z" fill={SKIN} />
      <path d="M82 50c0 20-11 35-22 35-2 0-4-.4-6-1.3C68 82 77 68 77 47z" fill="#fbc9b1" />
      <path d="M36 48c-3 16-12 24-12 40 0 12 6 21 13 26 4-11-2-20 1-33 2-10 4-19 0-31z" fill="#6b3a2f" />
      <path d="M84 48c3 16 12 24 12 40 0 12-6 21-13 26-4-11 2-20-1-33-2-10-4-19 0-31z" fill="#5a2f27" />
      <path d="M62 17c-3 14-11 26-27 36-3-20 5-38 27-38z" fill="#7c4637" />
      <path d="M59 16c5 14 12 27 26 37 3-20-4-37-26-39z" fill="#6b3a2f" />
      <path d="M40 38c4-9 9-14 16-17M31 72c-3 6-4 11-3 17M88 72c3 6 5 11 4 17" fill="none" stroke="#a5654f" strokeWidth="1.8" opacity=".8" />
      <g fill="none" stroke={INK} strokeWidth="2.2">
        <path d="M44.5 57.5c2-3.8 7.5-3.8 9.5 0M66 57.5c2-3.8 7.5-3.8 9.5 0" />
        <path d="M44.5 57.5l-2-1.2M75.5 57.5l2-1.2" strokeWidth="1.6" />
        <path d="M45 49c2.5-1.8 6-2 8.5-.8M66.5 48.2c2.5-1.2 6-1 8.5.8" stroke="#6b3a2f" strokeWidth="1.9" />
        <path d="M60 62.5c1 .8.9 1.9-.6 2.2" stroke="#d98f76" strokeWidth="1.6" />
      </g>
      <ellipse cx="45" cy="65" rx="5" ry="3.2" fill="#ff9c86" opacity=".6" />
      <ellipse cx="75" cy="65" rx="5" ry="3.2" fill="#ff9c86" opacity=".6" />
      <path d="M52.5 69c4.5 1.6 10.5 1.6 15 0-.6 6.5-4 9-7.5 9s-6.9-2.5-7.5-9z" fill="#a8372f" />
      <path d="M54 69.5c4 1.2 8 1.2 12 0l-.5 2.3c-3.5 1-7.5 1-11 0z" fill="#fff" />
      <path d="M56 76.6c2-2 6-2 8 0-2.4 1.8-5.6 1.8-8 0z" fill="#f08a7a" />
      <circle cx="37.5" cy="69" r="1.9" fill="#f0c04f" />
      <circle cx="82.5" cy="69" r="1.9" fill="#d9a63a" />
    </g>
  );
}

/** 단발에 반쯤 뜬 눈, 한쪽만 올라간 입꼬리 */
function Chingu() {
  return (
    <g strokeLinecap="round" strokeLinejoin="round">
      <path d="M60 11C33 11 23 31 24 52c0 14-2 25-6 35 9 6 24 6 34 3h16c10 3 25 3 34-3-4-10-6-21-6-35C97 31 87 11 60 11z" fill="#1d1c27" />
      <path d="M12 134c2-23 15-33 36-36h24c21 3 34 13 36 36z" fill="#1f3f68" />
      <path d="M84 101c14 5 22 15 24 33H90c1-13-1-23-6-33z" fill="#173152" />
      <path d="M51 74h18v22c0 8-18 8-18 0z" fill={SKIN} />
      <path d="M51 79c6 7 12 7 18 1v9c-6 5-13 3-18-4z" fill={SHADE} />
      <path d="M43 94c4 12 30 12 34 0 9 3 11 9 6 15-10 11-36 11-46 0-5-6-3-12 6-15z" fill="#2f5789" />
      <path d="M77 94c9 3 11 9 6 15-4 4-10 7-17 8 8-5 12-13 11-23z" fill="#274a77" />
      <path d="M50 111v13M70 111v10" stroke="#fff" strokeWidth="2.2" />
      <path d="M38 50c0-16 9-25 22-25s22 9 22 25c0 20-11 35-22 35S38 70 38 50z" fill={SKIN} />
      <path d="M82 50c0 20-11 35-22 35-2 0-4-.4-6-1.3C68 82 77 68 77 47z" fill="#fbc9b1" />
      <path d="M36 46c0 14 0 28-6 42-4 0-8-1-12-2 4-10 6-20 6-34z" fill="#2c2b3a" />
      <path d="M84 46c0 14 0 28 6 42 4 0 8-1 12-2-4-10-6-20-6-34z" fill="#23222f" />
      <path d="M35 54c-4-22 7-36 25-36s29 14 25 36c-3-3-5-7-6.5-11-1 2.5-2.5 4.5-4.5 6.5-1.8-2.5-2.8-5-3.3-7.5-1.7 3.5-4 6-7 8-.8-2.5-1-5-.7-7.5C58.5 47 54 49.5 48.5 51c.9-1.8 1.3-3.5 1.3-5.3C46 49.5 41 52.5 35 54z" fill="#2c2b3a" />
      <path d="M41 36c4-8 10-12 19-12" fill="none" stroke="#6a6a86" strokeWidth="2" opacity=".85" />
      <ellipse cx="49.5" cy="58.5" rx="4.6" ry="2.9" fill="#fff" />
      <ellipse cx="71" cy="58.5" rx="4.6" ry="2.9" fill="#fff" />
      <circle cx="51" cy="58.6" r="2.7" fill={INK} />
      <circle cx="72.5" cy="58.6" r="2.7" fill={INK} />
      <circle cx="50.2" cy="57.9" r=".8" fill="#fff" />
      <circle cx="71.7" cy="57.9" r=".8" fill="#fff" />
      <g fill="none" stroke={INK}>
        <path d="M43.5 57c3-1.5 8-1.5 11 .2M65.5 57.2c3-1.7 8-1.7 11-.2" strokeWidth="2.5" />
        <path d="M44 52l9.5 1.2" strokeWidth="2" />
        <path d="M66.5 50.5c3-2.2 7-2.5 10-.7" strokeWidth="2" />
        <path d="M60 63c1 .8.9 1.9-.6 2.2" stroke="#d98f76" strokeWidth="1.6" />
        <path d="M54 73c5 1.3 9 .2 12.5-3.2M65.8 68.8l1.3 1.1" strokeWidth="1.9" />
      </g>
      <ellipse cx="44.5" cy="66" rx="4.2" ry="2.5" fill="#ff9c86" opacity=".35" />
      <ellipse cx="76" cy="66" rx="4.2" ry="2.5" fill="#ff9c86" opacity=".35" />
    </g>
  );
}
