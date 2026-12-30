import { useState } from "react";
import { RotateCcw } from "lucide-react";
import type { BulletinState, Ue } from "../types";
import { coeffOf, defaultRetakes, retakePlan, side } from "../lib/calc";
import { fmtCoeff, fmtGrade } from "../lib/format";
import { KindChip } from "./KindChip";

/** UE non validée : on coche les épreuves à repasser, la note de rattrapage remplaçant l'ancienne. */
export function RetakePlanner({ state, ue }: { state: BulletinState; ue: Ue }) {
  const [picked, setPicked] = useState<string[] | null>(null);
  const rows = ue.modules.flatMap((m) => m.assessments.filter((a) => coeffOf(state, a) > 0).map((a) => ({ m, a })));
  const isGraded = (id: string) => typeof state.grades[id] === "number";
  const chosen = (picked ?? defaultRetakes(state, ue)).filter(isGraded);
  const plan = retakePlan(state, ue, chosen);
  const toggle = (id: string) => setPicked(chosen.includes(id) ? chosen.filter((x) => x !== id) : [...chosen, id]);

  return (
    <section className="glass sim">
      <div className="sim__head"><h2><RotateCcw size={17} /> Combien au rattrapage ?</h2></div>
      <p className="muted">Coche les épreuves que tu repasses. La nouvelle note remplace l'ancienne.</p>
      <div className="retake">
        {rows.map(({ m, a }) => {
          const graded = isGraded(a.id), on = !graded || chosen.includes(a.id);
          return (
            <label key={a.id} className={`retake__row${on ? " is-on" : ""}`}>
              <input type="checkbox" checked={on} disabled={!graded} onChange={() => toggle(a.id)} />
              <span className="sim__name">
                <span className="sim__mod">{m.name}</span>
                <span><KindChip name={a.name} /> <span className="muted mono">{fmtCoeff(coeffOf(state, a))} %</span></span>
              </span>
              <span className="retake__nums mono">
                {graded ? <span className={on ? "retake__old" : side(state.grades[a.id])}>{fmtGrade(state.grades[a.id])}</span> : <small className="muted">à passer</small>}
                {on && !plan.outOfReach && plan.min != null && <strong key={plan.min} className="tick">{fmtGrade(plan.min)}</strong>}
              </span>
            </label>
          );
        })}
      </div>
      <div className={`sim__result ${plan.count > 0 && !plan.outOfReach ? "is-ok" : "is-bad"}`} role="status">
        {plan.count === 0
          ? <span>Coche au moins une épreuve.</span>
          : plan.outOfReach
            ? <span>Ça ne suffit pas : au mieux <strong className="mono">{fmtGrade(plan.best)}</strong> de moyenne. Coche une autre épreuve.</span>
            : <span>Il te faut au moins <strong className="mono">{fmtGrade(plan.min)}</strong> {plan.count === 1 ? "à cette épreuve" : `à chacune de ces ${plan.count} épreuves`} pour valider l'UE.</span>}
      </div>
    </section>
  );
}
