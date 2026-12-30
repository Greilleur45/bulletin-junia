const KINDS: { test: RegExp; label: string; color: string }[] = [
  { test: /^proj/i, label: "Projet", color: "var(--kind-violet)" },
  { test: /^rap/i, label: "Rapport", color: "var(--kind-blue)" },
  { test: /^sout/i, label: "Soutenance", color: "var(--kind-magenta)" },
  { test: /finale|^ef$|^ds/i, label: "Épreuve finale", color: "var(--kind-orange)" },
  { test: /^tp/i, label: "TP", color: "var(--kind-teal)" },
];

/** Pastille du type d'épreuve ; un nom personnalisé reste visible à côté du type. */
export function KindChip({ name }: { name: string }) {
  const kind = KINDS.find((k) => k.test.test(name.trim()));
  return (
    <span className="kind-chip" style={{ ["--kind" as string]: kind?.color ?? "var(--muted)" }}>
      {!kind || kind.label === name ? name : `${kind.label} · ${name}`}
    </span>
  );
}
