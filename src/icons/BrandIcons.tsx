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
