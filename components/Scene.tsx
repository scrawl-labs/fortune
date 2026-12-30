import { Bust } from "./Face";

/** 해 질 녘 옥상. 두 사람이 상을 두고 이쪽을 본다. 첫 화면에만 쓴다 */
const WINDOWS = [[18, 268], [30, 268], [18, 284], [42, 284], [96, 252], [108, 252], [96, 270], [120, 288], [182, 262], [194, 278], [182, 294], [262, 246], [274, 262], [262, 278], [286, 278], [338, 266], [350, 266], [338, 284], [362, 284]];
const BULBS = [[30, 143], [84, 164], [140, 175], [196, 179], [252, 175], [308, 163], [362, 142]];

export function Scene({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 390 440" preserveAspectRatio="xMidYMax slice" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="dusk" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#142845" />
          <stop offset=".34" stopColor="#2f4f7c" />
          <stop offset=".58" stopColor="#a37b91" />
          <stop offset=".74" stopColor="#f0a98a" />
        </linearGradient>
        <radialGradient id="glow">
          <stop offset="0" stopColor="#ffe3a8" stopOpacity=".75" />
          <stop offset="1" stopColor="#ffe3a8" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="table" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#c98563" />
          <stop offset="1" stopColor="#8d5240" />
        </linearGradient>
      </defs>
      <rect y="-400" width="390" height="401" fill="#142845" />
      <rect width="390" height="440" fill="url(#dusk)" />
      <g fill="#fff">
        <circle cx="52" cy="36" r="1.2" opacity=".8" /><circle cx="150" cy="22" r="1" opacity=".6" /><circle cx="226" cy="118" r="1" opacity=".5" /><circle cx="348" cy="92" r="1.2" opacity=".7" /><circle cx="24" cy="106" r="1" opacity=".5" />
      </g>
      <path d="M0 262h22v-18h34v30h20v-14h34v24h44v-34h40v20h36v-44h44v30h36v-16h40v26h40v170H0z" fill="#8b6684" opacity=".55" />
      <path d="M0 292h10v-34h42v44h34v-60h46v48h40v-36h34v40h46v-58h44v52h32v-32h42v184H0z" fill="#33446b" />
      <g fill="#ffd48e">{WINDOWS.map(([x, y]) => <rect key={`${x}-${y}`} x={x} y={y} width="6" height="8" rx="1" />)}</g>

      <path d="M-10 122C90 198 300 198 400 122" fill="none" stroke="#101f36" strokeWidth="1.6" />
      {BULBS.map(([x, y]) => (
        <g key={x}>
          <circle cx={x} cy={y + 8} r="24" fill="url(#glow)" />
          <path d={`M${x - 2.5} ${y - 1}h5v5h-5z`} fill="#101f36" />
          <circle cx={x} cy={y + 8} r="5" fill="#fff1cf" />
        </g>
      ))}

      <path d="M0 336h390v104H0z" fill="#22345a" />
      <path d="M0 332h390v7H0z" fill="#445a86" />
      <g transform="translate(18 196) scale(1.5)"><Bust who="nuna" /></g>
      <g transform="translate(192 200) scale(1.5)"><Bust who="chingu" /></g>

      <path d="M-10 372h410l20 80H-30z" fill="url(#table)" />
      <path d="M-10 372h410l1 5H-11z" fill="#eab08a" />
      <path d="M-20 402h430M-24 424h440" stroke="#7a4536" strokeWidth="1.5" opacity=".45" />
      <Cup x={34} y={352} color="#f7cdb8" />
      <Cup x={330} y={354} color="#a9c1dd" />
      <ellipse cx="198" cy="398" rx="44" ry="7" fill="#5f3529" opacity=".5" />
      <path d="M166 380h58l10 16h-78z" fill="#131517" />
      <path d="M169 382h52l8 12h-68z" fill="#f4f5f7" />
      <path d="M173 384.5h16l1 3h-19zM201 389h20l2 3h-21z" fill="#a9c1dd" />
    </svg>
  );
}

function Cup({ x, y, color }: { x: number; y: number; color: string }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse cx="14" cy="37" rx="20" ry="4" fill="#5f3529" opacity=".5" />
      <path d="M2 2h24l-3 34c-4 2-14 2-18 0z" fill="#fffaf3" />
      <path d="M18 2h8l-3 34c-2 1-4 1.4-6 1.5z" fill="#e6d8ca" />
      <path d="M3 12h22l-1 13H4z" fill={color} />
      <ellipse cx="14" cy="2.5" rx="12.5" ry="3" fill="#fff" />
      <ellipse cx="14" cy="2.8" rx="10" ry="2" fill="#5b3326" />
    </g>
  );
}
