/** Robot — spécialité Mécatronique-Robotique (accent or). */
export function RobotIcon({ size = 64, interactive = true }: { size?: number; interactive?: boolean }) {
  return (
    <svg className={interactive ? "brand-icon" : undefined} width={size} height={size} viewBox="0 0 64 64" fill="none" style={{ overflow: "visible" }}>
      <defs>
        <linearGradient id="g-robot" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="var(--gold)" /><stop offset="1" stopColor="var(--orange)" />
        </linearGradient>
      </defs>
      <circle cx="32" cy="9" r="3" fill="var(--gold)" />
      <path d="M32 12v6" stroke="url(#g-robot)" strokeWidth="2.5" strokeLinecap="round" />
      <rect x="14" y="18" width="36" height="30" rx="9" stroke="url(#g-robot)" strokeWidth="2.5" />
      <rect x="9" y="27" width="5" height="12" rx="2.5" stroke="url(#g-robot)" strokeWidth="2.5" />
      <rect x="50" y="27" width="5" height="12" rx="2.5" stroke="url(#g-robot)" strokeWidth="2.5" />
      <circle cx="24" cy="31" r="3.6" fill="var(--gold)" />
      <circle cx="40" cy="31" r="3.6" fill="var(--gold)" />
      <path d="M24 41h16" stroke="url(#g-robot)" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M22 48v6M42 48v6" stroke="url(#g-robot)" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  );
}

/** Avion — spécialité Aéronautique (accent bleu). */
export function JetIcon({ size = 64, interactive = true }: { size?: number; interactive?: boolean }) {
  return (
    <svg className={interactive ? "brand-icon" : undefined} width={size} height={size} viewBox="0 0 64 64" fill="none" style={{ overflow: "visible" }}>
      <defs>
        <linearGradient id="g-jet" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="var(--blue)" /><stop offset="1" stopColor="var(--violet-2)" />
        </linearGradient>
      </defs>
      <path d="M32 6c3 4 5 11 5 19v10l9 7v5l-14-5-14 5v-5l9-7V25c0-8 2-15 5-19Z"
        stroke="url(#g-jet)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M27 48l5 8 5-8" stroke="url(#g-jet)" strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M32 56v6" stroke="var(--blue)" strokeWidth="3" strokeLinecap="round" />
      <circle cx="32" cy="20" r="2.6" fill="var(--blue)" />
    </svg>
  );
}

/** Logo wordmark JUNIA HEI. */
export function JuniaWordmark() {
  const letters = "JUNIA".split("");
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
      <div style={{ display: "flex", gap: "0.06em" }}>
        {letters.map((l, i) => (
          <span key={i} className="neon-letter reveal" style={{ animationDelay: `${0.08 + i * 0.07}s` }}>{l}</span>
        ))}
      </div>
      <span className="neon-sub reveal" style={{ animationDelay: "0.5s" }}>HEI</span>
    </div>
  );
}
