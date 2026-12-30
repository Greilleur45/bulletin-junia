import { useEffect, useRef, useState } from "react";
import { PlaneArt } from "./PlaneArt";

const COVERED_AT = 2250, DONE_AT = 3900;
const clamp = (v: number) => Math.max(0, Math.min(1, v));
const smooth = (v: number) => { const t = clamp(v); return t * t * (3 - 2 * t); };
const rand = (a: number, b: number) => a + Math.random() * (b - a);

interface Puff { x: number; y: number; vx: number; vy: number; r: number; grow: number; born: number; life: number; spin: number; sprite: HTMLCanvasElement }

/** Volute de poussière : des boules floues, éclairées par le haut. */
function makeSprite(light: string, shade: string): HTMLCanvasElement {
  const c = document.createElement("canvas"); c.width = c.height = 160;
  const g = c.getContext("2d")!;
  const blob = (x: number, y: number, r: number, color: string) => {
    const grad = g.createRadialGradient(x, y, 0, x, y, r);
    grad.addColorStop(0, `rgba(${color},.75)`); grad.addColorStop(0.55, `rgba(${color},.38)`); grad.addColorStop(1, `rgba(${color},0)`);
    g.fillStyle = grad; g.fillRect(0, 0, 160, 160);
  };
  for (let i = 0; i < 7; i++) {
    const a = rand(0, 6.28), d = rand(6, 32), x = 80 + Math.cos(a) * d, y = 80 + Math.sin(a) * d, r = rand(28, 44);
    blob(x, y + 7, r, shade); blob(x, y - 5, r * 0.85, light);
  }
  return c;
}

/**
 * Décollage : l'avion roule, s'envole, et sa poussière recouvre l'écran.
 * onCovered : l'écran est caché, on peut changer d'interface. onDone : la poussière est retombée.
 */
export function Takeoff({ onCovered, onDone }: { onCovered: () => void; onDone: () => void }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const planeRef = useRef<HTMLDivElement>(null);
  const skipRef = useRef<HTMLButtonElement>(null);
  const [covered, setCovered] = useState(false);
  const cb = useRef({ onCovered, onDone }); cb.current = { onCovered, onDone };
  const isCovered = useRef(false);

  const cover = () => { if (isCovered.current) return; isCovered.current = true; setCovered(true); cb.current.onCovered(); };
  const skip = () => { cover(); cb.current.onDone(); };

  useEffect(() => {
    skipRef.current?.focus({ preventScroll: true });
    // Les étapes suivent des minuteries, pas les images : un onglet en veille va quand même au bout.
    const t1 = setTimeout(cover, COVERED_AT), t2 = setTimeout(() => cb.current.onDone(), DONE_AT);
    const canvas = canvasRef.current!, ctx = canvas.getContext("2d")!, plane = planeRef.current!;
    const W = (canvas.width = innerWidth), H = (canvas.height = innerHeight);
    const dark = document.documentElement.dataset.theme === "dark";
    const [light, shade, fill] = dark ? ["158,142,166", "84,70,104", "112,97,126"] : ["246,234,216", "201,178,152", "229,213,192"];
    const sprites = [0, 1, 2, 3].map(() => makeSprite(light, shade));
    const ground = H * 0.74, pw = plane.offsetWidth, unit = Math.max(W, H);
    const puffs: Puff[] = [];
    const add = (now: number, x: number, y: number, vx: number, vy: number, r: number, grow: number, life: number) =>
      puffs.push({ x, y, vx, vy, r, grow, born: now, life, spin: rand(-0.5, 0.5), sprite: sprites[(Math.random() * 4) | 0] });

    const start = performance.now();
    let last = 0, owed = 0, raf = 0;
    const frame = (time: number) => {
      const t = Math.max(0, (time - start) / 1000), dt = Math.min(0.05, t - last); last = t;
      // Roulage accéléré, puis cabré et montée.
      const roll = Math.max(0, t - 0.3), climb = Math.max(0, t - 1.25);
      const x = W * 0.03 + W * 0.42 * roll * roll, y = -H * 0.62 * climb * climb;
      const shake = roll > 0 && climb === 0 ? Math.sin(t * 70) * 1.3 : 0;
      plane.style.transform = `translate(${x}px, ${y + shake}px) rotate(${-17 * smooth((t - 1.08) / 0.5)}deg)`;
      plane.classList.toggle("is-flying", climb > 0.2);

      if (t < 2.2) {
        const rolling = climb < 0.35 && x < W;
        owed += dt * (rolling ? 40 + 60 * clamp(t) : 0);
        for (; owed >= 1; owed--) add(t, x + pw * rand(0.05, 0.5), ground - rand(0, 12), -W * rand(0.05, 0.28), -H * rand(0.02, 0.12), rand(14, 34), unit * rand(0.06, 0.13), rand(1.6, 2.6));
        // Le nuage soulevé enfle depuis la piste et avale l'écran.
        if (t > 1.2 && puffs.length < 260) for (let i = 0; i < 4; i++)
          add(t, rand(-0.1, 1.1) * W, ground + rand(-0.02, 0.24) * H, W * rand(-0.06, 0.1), -H * rand(0.15, 0.62), unit * rand(0.03, 0.08), unit * rand(0.14, 0.28), rand(2, 3));
      }
      ctx.clearRect(0, 0, W, H);
      const haze = smooth((t - 1.5) / 0.65) * (1 - smooth((t - 2.35) / 0.75));
      const clearing = 1 - smooth((t - 2.45) / 1.35);
      if (haze > 0) { ctx.globalAlpha = haze; ctx.fillStyle = `rgb(${fill})`; ctx.fillRect(0, 0, W, H); }
      for (const p of puffs) {
        const age = t - p.born; if (age > p.life) continue;
        p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= 1 - 0.8 * dt; p.vy *= 1 - 1.1 * dt;
        const r = p.r + p.grow * Math.sqrt(age);
        ctx.globalAlpha = clamp(age / 0.18) * (1 - smooth(age / p.life)) * clearing;
        ctx.setTransform(1, 0, 0, 1, p.x, p.y); ctx.rotate(p.spin * age);
        ctx.drawImage(p.sprite, -r * 1.6, -r * 1.6, r * 3.2, r * 3.2);
      }
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1;
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => { clearTimeout(t1); clearTimeout(t2); cancelAnimationFrame(raf); };
  }, []);

  return (
    <div className={`takeoff${covered ? " is-covered" : ""}`} onKeyDown={(e) => { if (e.key === "Escape") skip(); }}>
      <div className="takeoff__scene"><div className="takeoff__runway" /></div>
      <div className="takeoff__plane" ref={planeRef}><PlaneArt /></div>
      <canvas ref={canvasRef} aria-hidden />
      <button ref={skipRef} className="btn takeoff__skip" onClick={skip}>Passer</button>
    </div>
  );
}
