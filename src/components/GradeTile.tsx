import { useEffect, useRef } from "react";
import { Check, X } from "lucide-react";
import type { UeStatus } from "../types";
import { SCALE, ueGroup, type UeGroup } from "../lib/calc";
import { burst } from "../lib/burst";
import { fmtGrade } from "../lib/format";

const WORD: Record<UeGroup, string> = {
  passed: "Validée", retake: "Non validée", ongoing: "Au-dessus de 10", watch: "Sous 10", empty: "Pas de note",
};

/** Moyenne d'une UE. Vert ou rouge selon le côté de 10 ; aplat plein une fois le sort de l'UE fixé. */
export function GradeTile({ st, large = false }: { st: UeStatus; large?: boolean }) {
  const group = ueGroup(st);
  const initial = useRef(group);
  const tile = useRef<HTMLSpanElement>(null);
  const previous = useRef(group);
  useEffect(() => {
    if (large && group === "passed" && previous.current !== group && tile.current) burst(tile.current);
    previous.current = group;
  }, [group, large]);
  const Icon = group === "passed" ? Check : group === "retake" ? X : null;
  return (
    <span key={group} ref={tile} className={`grade-tile grade-tile--${group}${large ? " grade-tile--large" : ""}${initial.current !== group ? " just-changed" : ""}`}>
      {large && st.avg != null && <span className="grade-tile__level" style={{ height: `${(st.avg / SCALE) * 100}%` }} aria-hidden />}
      <span className="grade-tile__num mono">{!large && Icon && <Icon size={15} strokeWidth={3.5} aria-hidden />}{fmtGrade(st.avg)}</span>
      {large ? <span className="grade-tile__word">{Icon && <Icon size={15} strokeWidth={3.5} aria-hidden />}{WORD[group]}</span> : Icon && <span className="sr-only">{WORD[group]}</span>}
    </span>
  );
}
