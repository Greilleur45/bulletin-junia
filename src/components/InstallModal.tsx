import { FileDown, X } from "lucide-react";

/** Sur iPhone et iPad, l'app installée a son propre stockage : elle démarre vide. */
export function InstallModal({ open, onClose, onExport }: { open: boolean; onClose: () => void; onExport: () => void }) {
  if (!open) return null;
  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="glass modal" role="dialog" aria-modal="true" aria-labelledby="install-title" onClick={(e) => e.stopPropagation()}>
        <div className="sim__head">
          <h3 id="install-title">Installer l'app</h3>
          <button className="btn btn--ghost btn--icon" onClick={onClose} aria-label="Fermer"><X size={18} /></button>
        </div>
        <ol className="steps">
          <li>Sauvegarde ton bulletin, car l'app installée démarre vide. <button className="btn btn--mini" onClick={onExport}><FileDown size={14} /> Sauvegarder</button></li>
          <li>Dans ton navigateur, ouvre le menu Partager, puis choisis « Sur l'écran d'accueil ».</li>
          <li>Ouvre l'app et choisis « Importer une sauvegarde ».</li>
        </ol>
      </div>
    </div>
  );
}
