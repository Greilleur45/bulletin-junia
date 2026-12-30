import { useId } from "react";

/** Robot au jetpack. Les parties animées portent une classe (voir intro.css). */
export function RobotArt() {
  const id = useId();
  const body = `url(#${id}b)`, dark = `url(#${id}d)`, fire = `url(#${id}f)`;
  return (
    <svg className="robot" viewBox="0 0 200 270" aria-hidden>
      <defs>
        <linearGradient id={`${id}b`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#ffd35c" /><stop offset="1" stopColor="#ff8a2b" /></linearGradient>
        <linearGradient id={`${id}d`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#5b3a8f" /><stop offset="1" stopColor="#2a1646" /></linearGradient>
        <linearGradient id={`${id}f`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff3b8" /><stop offset=".4" stopColor="#ffb52e" /><stop offset="1" stopColor="#ff4a1c" stopOpacity="0" /></linearGradient>
      </defs>
      {[38, 134].map((x) => (
        <g key={x}>
          <path className="robot__flame" d={`M${x + 4} 184 Q${x - 2} 214 ${x + 14} 262 Q${x + 30} 214 ${x + 24} 184Z`} fill={fire} />
          <path d={`M${x + 5} 172h18l5 14h-28z`} fill="#1d1033" />
          <rect x={x} y="112" width="28" height="64" rx="13" fill={dark} />
          <rect x={x + 6} y="120" width="5" height="34" rx="2.5" fill="#fff" opacity=".28" />
        </g>
      ))}
      <g className="robot__legs">
        <path d="M84 172v22M116 172v22" stroke="#2a1646" strokeWidth="11" strokeLinecap="round" />
        <path d="M70 206q0-14 14-14h8v14zM130 206q0-14-14-14h-8v14z" fill={body} />
      </g>
      <path d="M66 132q-22 8-18 34" fill="none" stroke="#2a1646" strokeWidth="11" strokeLinecap="round" />
      <circle cx="48" cy="169" r="10" fill={body} />
      <g className="robot__arm">
        <path d="M134 132q26-4 32-32" fill="none" stroke="#2a1646" strokeWidth="11" strokeLinecap="round" />
        <circle cx="167" cy="95" r="11" fill={body} />
      </g>
      <rect x="62" y="112" width="76" height="68" rx="22" fill={body} />
      <rect x="78" y="128" width="44" height="32" rx="10" fill={dark} />
      <path d="M90 144l7 7 13-14" fill="none" stroke="#5ff0b4" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
      <g className="robot__head">
        <path d="M100 38V20" stroke="#2a1646" strokeWidth="6" strokeLinecap="round" />
        <circle className="robot__led" cx="100" cy="15" r="8" fill="#ff5a2c" />
        <rect x="38" y="60" width="16" height="30" rx="8" fill={dark} /><rect x="146" y="60" width="16" height="30" rx="8" fill={dark} />
        <rect x="46" y="36" width="108" height="78" rx="28" fill={body} />
        <rect x="59" y="50" width="82" height="48" rx="21" fill={dark} />
        <g className="robot__eyes" fill="#fff3b8"><ellipse cx="82" cy="70" rx="6.5" ry="9" /><ellipse cx="118" cy="70" rx="6.5" ry="9" /></g>
        <path d="M91 86q9 6 18 0" fill="none" stroke="#fff3b8" strokeWidth="4" strokeLinecap="round" />
      </g>
    </svg>
  );
}
