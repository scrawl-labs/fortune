import { Doodle } from "./Face";

/** 노란 종이에 그린 낙서. 두 사람이 상 앞에 앉아 이쪽을 본다. 첫 화면에만 쓴다 */
export function Scene({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 390 420" preserveAspectRatio="xMidYMax slice" className={className} aria-hidden="true">
      <g transform="translate(170 196) rotate(8) scale(.34)"><Doodle name="heart" tint="#ff8a5c" /></g>
      <g transform="translate(0 172) scale(1.55)"><Doodle name="nuna" tint="#ff8a5c" /></g>
      <g transform="translate(204 172) scale(1.55)"><Doodle name="chingu" tint="#6ea6e8" /></g>
      <path d="M-10 366C70 361 150 369 230 364s120-4 180 1v80H-10z" fill="#fff" />
      <path d="M-10 366C70 361 150 369 230 364s120-4 180 1" fill="none" stroke="#1c1f25" strokeWidth="6" />
      <g transform="translate(2 316) scale(.5)"><Doodle name="cup" tint="#ff8a5c" /></g>
      <g transform="translate(330 316) scale(.5)"><Doodle name="cup" tint="#6ea6e8" /></g>
      <g transform="translate(164 324) scale(.55)"><Doodle name="phone" /></g>
    </svg>
  );
}
