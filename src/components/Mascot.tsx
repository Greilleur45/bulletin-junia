import { useState } from "react";
import type { SpecKey } from "../types";
import { PlaneArt } from "./intro/PlaneArt";
import { RobotArt } from "./intro/RobotArt";

/** Logo vivant de l'en-tête : au clic, le robot décolle ou l'avion fait un aller-retour. */
export function Mascot({ specKey }: { specKey: SpecKey }) {
  const [trick, setTrick] = useState(false);
  return (
    <button className={`mascot mascot--${specKey}${trick ? " is-trick" : ""}`} aria-label={specKey === "aero" ? "Faire voler l'avion" : "Faire décoller le robot"} onClick={() => setTrick(true)}>
      <span className="mascot__art" onAnimationEnd={(e) => { if (e.target === e.currentTarget) setTrick(false); }}>
        {specKey === "aero" ? <PlaneArt /> : <RobotArt />}
      </span>
    </button>
  );
}
