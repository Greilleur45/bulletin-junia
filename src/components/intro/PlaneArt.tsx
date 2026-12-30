import { useId } from "react";

/** Avion vu de profil, nez à droite, roues posées en bas du cadre. */
export function PlaneArt() {
  const id = useId();
  const blue = `url(#${id}b)`, white = `url(#${id}w)`;
  return (
    <svg className="plane" viewBox="0 0 420 172" aria-hidden>
      <defs>
        <linearGradient id={`${id}b`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#4d9bff" /><stop offset="1" stopColor="#6a3fb0" /></linearGradient>
        <linearGradient id={`${id}w`} x1="0" y1="0" x2="0" y2="1"><stop offset=".3" stopColor="#ffffff" /><stop offset="1" stopColor="#c3c8e6" /></linearGradient>
        <clipPath id={`${id}c`}><path d="M22 74Q40 58 86 56L316 54Q382 57 404 88Q394 112 338 114L122 114Q62 110 22 74Z" /></clipPath>
      </defs>
      <g className="plane__gear">
        <path d="M186 112v38M340 110v40" stroke="#4a4468" strokeWidth="7" />
        {[176, 198, 340].map((x) => <g key={x}><circle cx={x} cy="157" r="12" fill="#1d1530" stroke="#8d85ad" strokeWidth="2.5" /><circle cx={x} cy="157" r="5" fill="#a9a4c4" /></g>)}
      </g>
      <path d="M38 72L12 10Q10 4 17 4h26q6 0 9 5l46 52z" fill={blue} />
      <g clipPath={`url(#${id}c)`}>
        <rect width="420" height="130" fill={white} />
        <path d="M0 92h420v9H0z" fill={blue} />
        <path d="M350 62h60v24h-54q-9 0-9-9z" fill="#24183f" />
        <path d="M356 65l22 2-10 16h-10q-5 0-5-5z" fill="#8fc2ff" opacity=".8" />
      </g>
      {Array.from({ length: 10 }, (_, i) => <rect key={i} x={122 + i * 21} y="69" width="11" height="14" rx="5" fill="#3a5c9c" />)}
      <path d="M72 82L14 70q-7-1-5-6h22l62 14z" fill="#4c3a94" />
      <rect x="196" y="112" width="66" height="28" rx="13" fill={white} /><rect x="244" y="110" width="20" height="32" rx="9" fill="#34265c" />
      <path d="M262 100L142 140q-10 3-20 3h-8q-6 0-2-5l64-38z" fill={blue} />
    </svg>
  );
}
