import { useEffect, useRef, useState } from "react";
import { FileDown, FileUp, GraduationCap, Moon, MoreHorizontal, Pencil, Printer, QrCode, RotateCcw, Sun } from "lucide-react";
import type { SpecKey } from "../types";
import { MAQUETTE_YEAR } from "../data/structures";
import { useTheme } from "../theme/ThemeProvider";
import { JetIcon, RobotIcon } from "../icons/BrandIcons";

interface Props {
  specKey: SpecKey;
  specialization: string;
  onExport: () => void;
  onImport: (file: File) => void;
  onShare: () => void;
  onReset: () => void;
  onReplayTour: () => void;
}

export function TopBar({ specKey, specialization, onExport, onImport, onShare, onReset, onReplayTour }: Props) {
  const { theme, toggle, mode, setMode } = useTheme();
  const fileRef = useRef<HTMLInputElement>(null);
  const [menu, setMenu] = useState(false);
  const editing = mode === "advanced";
  const Icon = specKey === "aero" ? JetIcon : RobotIcon;
  const run = (fn: () => void) => () => { setMenu(false); fn(); };

  useEffect(() => {
    if (!menu) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setMenu(false); };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [menu]);

  return (
    <header className="topbar">
      <div className="brand">
        <div className="brand__logo"><Icon size={30} interactive={false} /></div>
        <div>
          <div className="brand__title"><span className="brand__junia">JUNIA</span> Bulletin HEI5</div>
          <div className="brand__sub">{specialization} · {MAQUETTE_YEAR}</div>
        </div>
      </div>

      <input ref={fileRef} type="file" accept="application/json" hidden
        onChange={(e) => { const f = e.target.files?.[0]; if (f) onImport(f); e.target.value = ""; }} />
      <div className="menu-wrap">
        <button className="btn btn--ghost btn--icon" aria-label="Menu" aria-expanded={menu} onClick={() => setMenu((m) => !m)}><MoreHorizontal size={20} /></button>
        {menu && (
          <>
            <div className="menu-shade" onClick={() => setMenu(false)} />
            <div className="menu">
              <button className="menu__item" onClick={run(onShare)}><QrCode size={16} /> Transférer (QR)</button>
              <button className="menu__item" onClick={run(onExport)}><FileDown size={16} /> Sauvegarder (JSON)</button>
              <button className="menu__item" onClick={run(() => fileRef.current?.click())}><FileUp size={16} /> Importer une sauvegarde</button>
              <button className="menu__item" onClick={run(() => window.print())}><Printer size={16} /> Imprimer / PDF</button>
              <div className="menu__sep" />
              <button className="menu__item" onClick={run(() => setMode(editing ? "simple" : "advanced"))}><Pencil size={16} /> {editing ? "Terminer l'édition" : "Modifier la maquette"}</button>
              <button className="menu__item" onClick={run(toggle)}>{theme === "light" ? <><Moon size={16} /> Thème sombre</> : <><Sun size={16} /> Thème clair</>}</button>
              <button className="menu__item" onClick={run(onReplayTour)}><GraduationCap size={16} /> Revoir le tutoriel</button>
              <div className="menu__sep" />
              <button className="menu__item danger" onClick={run(onReset)}><RotateCcw size={16} /> Réinitialiser le bulletin</button>
            </div>
          </>
        )}
      </div>
    </header>
  );
}
