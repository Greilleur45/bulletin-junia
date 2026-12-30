import { useState } from "react";
import { Calculator, RotateCcw } from "lucide-react";
import type { BulletinState, Ue } from "../types";
import { clamp, coeffOf, MIN_GRADE, SCALE, ueStatus } from "../lib/calc";
import { fmtCoeff, fmtGrade } from "../lib/format";
import { KindChip } from "./KindChip";
import { NumInput } from "./NumInput";

/**
 * Calculateur : une note supposée sur une épreuve recalcule le minimum à avoir
 * sur toutes les autres pour atteindre l'objectif. Rien n'est enregistré.
 */
export function Simulator({ state, ue }: { state: BulletinState; ue: Ue }) {
  const [sim, setSim] = useState<Record<string, number>>({});
  const pending = ue.modules.flatMap((m) =>
    m.assessments.filter((a) => coeffOf(state, a) > 0 && typeof state.grades[a.id] !== "number").map((a) => ({ m, a })));
  if (pending.length === 0) return null;

  const fixed = pending.filter(({ a }) => sim[a.id] != null);
  const free = pending.length - fixed.length;
  const st = ueStatus({ ...state, grades: { ...state.grades, ...Object.fromEntries(fixed.map(({ a }) => [a.id, sim[a.id]])) } }, ue);
  const min = st.minNeeded ?? MIN_GRADE;
  const goal = fmtCoeff(st.goal);
  const ok = free > 0 ? !st.goalOutOfReach : (st.avg ?? 0) >= st.goal;
  const set = (id: string, v: number | null) => setSim((s) => {
    const next = { ...s };
    if (v == null) delete next[id]; else next[id] = clamp(v, MIN_GRADE, SCALE);
    return next;
  });

  return (
    <section className="glass sim">
      <div className="sim__head">
        <h2><Calculator size={17} /> Combien il me faut ?</h2>
        {fixed.length > 0 && <button className="btn btn--ghost btn--mini" onClick={() => setSim({})}><RotateCcw size={13} /> Remettre</button>}
      </div>
      <p className="muted">Suppose une note : le minimum sur les autres se recalcule. Rien n'est enregistré.</p>
      <div className="sim__rows">
        {pending.map(({ m, a }) => {
          const label = `Note supposée de ${m.name}, ${a.name}`;
          const isFixed = sim[a.id] != null;
          const value = sim[a.id] ?? min;
          return (
            <div key={a.id} className={`sim__row${isFixed ? " is-fixed" : ""}`}>
              <span className="sim__name">
                <span className="sim__mod">{m.name}</span>
                <span><KindChip name={a.name} /> <span className="muted mono">{fmtCoeff(coeffOf(state, a))} %</span></span>
              </span>
              <input type="range" min={MIN_GRADE} max={SCALE} step={0.5} value={value} aria-label={label} onChange={(e) => set(a.id, Number(e.target.value))} />
              <span className="sim__val">
                <small>{isFixed ? "supposée" : st.goalOutOfReach ? "maximum" : "minimum"}</small>
                <NumInput live value={value} ariaLabel={label} onCommit={(v) => set(a.id, v)} />
              </span>
            </div>
          );
        })}
      </div>
      <div className={`sim__result ${ok ? "is-ok" : "is-bad"}`} role="status">
        {free === 0
          ? <span>Moyenne finale : <strong className="mono">{fmtGrade(st.avg)}</strong>, objectif {goal} {ok ? "atteint" : "manqué"}.</span>
          : ok
            ? <span>Il faut au moins <strong className="mono">{fmtGrade(min)}</strong> {free === 1 ? "sur l'épreuve restante" : `sur chacune des ${free} épreuves restantes`} pour atteindre {goal}.</span>
            : <span>Objectif {goal} hors d'atteinte : au mieux <strong className="mono">{fmtGrade(st.bestCase)}</strong>.</span>}
      </div>
    </section>
  );
}
