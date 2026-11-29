/**
 * A ripe banana in SVG, shared by the robotics labs (the ER scene and the arm): a curved body with tapered ends, a brown
 * stem and nub, yellow shading that greens towards the stem, ridges and a few speckles. bananaSvg draws it about 210 units
 * long, centred on (x, y); BANANA_DEFS holds its gradients and the soft shadow (put it once in the picture's <svg>).
 */
export const BANANA_DEFS = [
  `<filter id="ers-soft" x="-30%" y="-80%" width="160%" height="260%"><feGaussianBlur stdDeviation="9"/></filter>`,
  `<linearGradient id="ers-ban" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff0a0"/><stop offset="0.35" stop-color="#ffd83a"/><stop offset="0.75" stop-color="#f0b81a"/><stop offset="1" stop-color="#c98a0e"/></linearGradient>`,
  `<linearGradient id="ers-ban-tip" x1="0" y1="0" x2="1" y2="0"><stop offset="0.7" stop-color="#9bbf3a" stop-opacity="0"/><stop offset="1" stop-color="#8fb43a" stop-opacity="0.65"/></linearGradient>`,
  `<linearGradient id="ers-stem" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#9a7a34"/><stop offset="1" stop-color="#4f3a16"/></linearGradient>`,
].join("");

/** A ripe banana lying on its side, centred on (x, y): curved body, tapered ends, stem and nub, ridges and speckles. */
export function bananaSvg(x: number, y: number): string {
  const body = "M-100 -8 C-60 63 50 65 92 -16 L86 -26 C40 22 -55 22 -98 -16 Z";
  const ridge = "M-92 -11 C-50 40 45 42 88 -20";
  const ridge2 = "M-96 -13 C-55 30 45 32 87 -23";
  const spots = [[-58, 20, 3.2, 2.2], [-30, 31, 2.4, 1.8], [-8, 26, 3.6, 2.4], [18, 33, 2.2, 1.6], [40, 22, 3, 2], [55, 28, 2, 1.5], [-70, 8, 2.2, 1.6], [6, 38, 1.8, 1.3]];
  return `<g transform="translate(${x} ${y - 3})">`
    + `<ellipse cx="-2" cy="44" rx="96" ry="9" fill="#3a2410" opacity="0.28" filter="url(#ers-soft)"/>`
    + `<path d="${body}" fill="url(#ers-ban)" stroke="#a5760c" stroke-width="3" stroke-linejoin="round"/>`
    + `<path d="${body}" fill="url(#ers-ban-tip)"/>`
    + `<path d="M-96 -4 C-58 58 48 60 88 -14 C50 50 -55 50 -96 -4 Z" fill="#b97a08" opacity="0.35"/>`
    + `<path d="${ridge}" fill="none" stroke="#c48d10" stroke-width="2.5" opacity="0.55"/>`
    + `<path d="${ridge2}" fill="none" stroke="#fff6c0" stroke-width="3" opacity="0.6"/>`
    + spots.map(([sx, sy, rx, ry]) => `<ellipse cx="${sx}" cy="${sy}" rx="${rx}" ry="${ry}" fill="#6b4416" opacity="0.75"/>`).join("")
    + `<ellipse cx="-99" cy="-12" rx="5" ry="6" fill="#3a2612"/>`
    + `<path d="M84 -25 Q95 -29 102 -38 L108 -34 Q99 -22 91 -15 Z" fill="url(#ers-stem)" stroke="#3d2c10" stroke-width="1.5" stroke-linejoin="round"/>`
    + `<ellipse cx="105.5" cy="-37" rx="4.5" ry="5.5" transform="rotate(35 105.5 -37)" fill="#33240c"/>`
    + `</g>`;
}

