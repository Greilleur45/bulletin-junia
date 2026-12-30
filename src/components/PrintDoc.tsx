import type { BulletinState, Verdict } from "../types";
import { maquetteYear } from "../data/structures";
import { coeffOf, ectsSummary, globalAverage, isPassed, moduleAverage, ueStatus } from "../lib/calc";
import { fmtCoeff, fmtGrade } from "../lib/format";

const LABELS: Record<Verdict, string> = {
  validated: "Validée", secured: "Validée (garantie)", inProgress: "En cours",
  failed: "Non validée", impossible: "Rattrapage", empty: "Sans note",
};

/** Version A4 du bulletin, visible uniquement à l'impression. */
export function PrintDoc({ state }: { state: BulletinState }) {
  const rows = state.structure.ues.map((ue) => ({ ue, st: ueStatus(state, ue) }));
  const counted = rows.filter((r) => r.st.totalW > 0);
  const passed = counted.filter((r) => isPassed(r.st.verdict)).length;
  const ects = ectsSummary(state);
  const today = new Date().toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" });

  return (
    <div className="print-only print-doc">
      <header className="print-band">
        <div>
          <div className="print-brand">JUNIA <span>HEI</span></div>
          <div className="print-sub">Bulletin de suivi · {maquetteYear(state.structure.maquette)}</div>
        </div>
        <div className="print-spec">{state.structure.specialization}<br /><span>édité le {today}</span></div>
      </header>
      <div className="print-summary">
        <div><strong>{passed}/{counted.length}</strong> UE validées (≥ 10)</div>
        <div>Moyenne générale <strong>{fmtGrade(globalAverage(state))}</strong></div>
        {ects.total > 0 && <div>ECTS acquis <strong>{ects.earned}/{ects.total}</strong></div>}
      </div>
      {rows.map(({ ue, st }) => (
        <table key={ue.id} className="print-table">
          <colgroup>{["34%", "17%", "25%", "10%", "14%"].map((width, i) => <col key={i} style={{ width }} />)}</colgroup>
          <thead>
            <tr className="print-ue">
              <th colSpan={3}>{ue.name}{ue.ects ? ` · ${ue.ects} ECTS` : ""}</th>
              <th>{fmtGrade(st.avg)}</th>
              <th className={`print-verdict v-${st.verdict}`}>{LABELS[st.verdict]}</th>
            </tr>
            <tr className="print-cols"><th>Module</th><th>Intervenant</th><th>Épreuve (poids)</th><th>Note</th><th>Moy. module</th></tr>
          </thead>
          <tbody>
            {ue.modules.map((m) => m.assessments.map((a, i) => (
              <tr key={a.id}>
                {i === 0 && <td rowSpan={m.assessments.length}>{m.name}</td>}
                {i === 0 && <td rowSpan={m.assessments.length}>{m.teacher || "—"}</td>}
                <td>{a.name} ({fmtCoeff(coeffOf(state, a))} %)</td>
                <td className="num">{fmtGrade(state.grades[a.id])}</td>
                {i === 0 && <td rowSpan={m.assessments.length} className="num">{fmtGrade(moduleAverage(state, m))}</td>}
              </tr>
            )))}
          </tbody>
        </table>
      ))}
      <p className="print-foot">Document indicatif généré par l'outil de suivi personnel — ne remplace pas le relevé officiel de JUNIA.</p>
    </div>
  );
}
