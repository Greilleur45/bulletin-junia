import { useRef, useState } from "react";
import { FilePlus2, FolderOpen, ArrowLeft } from "lucide-react";
import type { SpecKey } from "../types";
import { JuniaWordmark, RobotIcon, JetIcon } from "../icons/BrandIcons";
import { MAQUETTE_LABEL, SPEC_LABELS } from "../data/structures";
import { accentVars } from "../lib/colors";

export function Landing({ onCreate, onImport, initialScreen = "main" }: { initialScreen?: "main" | "spec"; onCreate: (spec: SpecKey) => void; onImport: (file: File) => void }) {
  const [screen, setScreen] = useState<"main" | "spec">(initialScreen);
  const [picked, setPicked] = useState<SpecKey | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  return (
    <div style={{ minHeight: "100%", display: "grid", placeItems: "center", padding: 20 }}>
      <div className="glass reveal" style={{ width: "min(560px, 100%)", padding: "40px 32px", textAlign: "center" }}>
        <JuniaWordmark />
        <p className="muted reveal" style={{ marginTop: 10, fontSize: 14, animationDelay: "0.7s" }}>Suivi de notes & validation des UE · {MAQUETTE_LABEL}</p>

        {screen === "main" ? (
          <div className="reveal" style={{ marginTop: 28, display: "flex", flexDirection: "column", gap: 12, animationDelay: "0.4s" }}>
            <button className="btn btn--primary" style={{ justifyContent: "center", padding: 14 }} onClick={() => setScreen("spec")}><FilePlus2 size={18} /> Créer un nouveau bulletin</button>
            <button className="btn" style={{ justifyContent: "center", padding: 14 }} onClick={() => fileRef.current?.click()}><FolderOpen size={18} /> Importer une sauvegarde (JSON)</button>
            <input ref={fileRef} type="file" accept="application/json" hidden onChange={(e) => { const f = e.target.files?.[0]; if (f) onImport(f); e.target.value = ""; }} />
            <p className="muted" style={{ fontSize: 12, marginTop: 4 }}>Tes notes restent sur cet appareil. L'export JSON et le QR servent de pont vers un autre appareil.</p>
          </div>
        ) : (
          <div className="fade" style={{ marginTop: 28 }}>
            <h2 style={{ fontSize: 18, marginBottom: 16 }}>Choisis ta spécialité</h2>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
              {(["meca", "aero"] as SpecKey[]).map((s) => (
                <button key={s} className="glass spec-card" onClick={() => setPicked(s)}
                  style={{ ...accentVars("SPEC", s), border: picked === s ? "1px solid var(--accent)" : undefined, boxShadow: picked === s ? "0 8px 28px var(--accent-soft)" : undefined }}>
                  {s === "meca" ? <RobotIcon size={56} /> : <JetIcon size={56} />}
                  <span style={{ fontFamily: "var(--font-display)", fontWeight: 600, fontSize: 14 }}>{SPEC_LABELS[s]}</span>
                </button>
              ))}
            </div>
            <div style={{ display: "flex", gap: 10, justifyContent: "space-between", marginTop: 20 }}>
              <button className="btn btn--ghost" onClick={() => { setScreen("main"); setPicked(null); }}><ArrowLeft size={16} /> Retour</button>
              <button className="btn btn--primary" disabled={!picked} onClick={() => picked && onCreate(picked)}>Continuer</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
