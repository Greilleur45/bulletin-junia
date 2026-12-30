import { useEffect, useRef, useState } from "react";
import { parseGrade } from "../lib/calc";
import { fmtGrade } from "../lib/format";

interface Props {
  value: number | undefined;
  onCommit: (v: number | null) => void;
  /** Valide à chaque frappe : les calculs affichés suivent la saisie. */
  live?: boolean;
  className?: string;
  placeholder?: string;
  ariaLabel: string;
}

/** Champ numérique. À la sortie, une saisie illisible rétablit la dernière valeur valide. */
export function NumInput({ value, onCommit, live = false, className = "", placeholder, ariaLabel }: Props) {
  const display = typeof value === "number" ? fmtGrade(value) : "";
  const [local, setLocal] = useState(display);
  const editing = useRef(false);
  useEffect(() => { if (!editing.current) setLocal(display); }, [display]);

  const commit = (text: string) => {
    const t = text.trim(), n = parseGrade(t);
    if (t !== display && (t === "" || n != null)) onCommit(n);
  };

  return (
    <input className={`input-num mono ${className}`} inputMode="decimal" placeholder={placeholder} aria-label={ariaLabel} value={local}
      onFocus={(e) => { editing.current = true; e.target.select(); }}
      onChange={(e) => { setLocal(e.target.value); if (live) commit(e.target.value); }}
      onBlur={() => { editing.current = false; setLocal(display); if (!live) commit(local); }}
      onKeyDown={(e) => { if (e.key === "Enter") e.currentTarget.blur(); }} />
  );
}
