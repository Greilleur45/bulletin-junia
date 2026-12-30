import { reducedMotion } from "../components/intro/motion";

const COLORS = ["#ffd35c", "#ff5a2c", "#5ff0b4", "#6aa8ff", "#d6219a"];

/** Petite gerbe de confettis depuis un élément : une UE vient d'être validée. */
export function burst(from: Element) {
  if (reducedMotion()) return;
  const { left, top, width, height } = from.getBoundingClientRect();
  for (let i = 0; i < 26; i++) {
    const bit = document.createElement("i");
    bit.className = "confetti";
    bit.style.left = `${left + width / 2}px`; bit.style.top = `${top + height / 2}px`; bit.style.background = COLORS[i % COLORS.length];
    document.body.append(bit);
    const angle = Math.random() * Math.PI * 2, reach = 70 + Math.random() * 110;
    const x = Math.cos(angle) * reach, y = Math.sin(angle) * reach - 50, turn = Math.random() * 720 - 360;
    const anim = bit.animate([
      { transform: "translate(0, 0) scale(.4)", opacity: 1 },
      { transform: `translate(${x}px, ${y}px) rotate(${turn / 2}deg)`, opacity: 1, offset: 0.45, easing: "ease-in" },
      { transform: `translate(${x * 1.25}px, ${y + 150}px) rotate(${turn}deg)`, opacity: 0 },
    ], { duration: 850 + Math.random() * 350, easing: "cubic-bezier(.1,.8,.3,1)" });
    anim.onfinish = anim.oncancel = () => bit.remove();
  }
}
