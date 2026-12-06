/* Paw Quest · Unit 2 — zoomed-in body-part pictures (book page 17, "Faster, faster").
   Owned by the content agent. window.PART_ART[id] is a self-contained inline SVG string:
   viewBox 0 0 100 100, full-bleed background, the important bits kept inside the central
   circle (r ≈ 45) so it can be clipped to a round "magnifying glass". No external refs;
   no ids at all (safe to insert the same picture many times). No <title> on purpose (it would give the answer away). */
"use strict";

(() => {
  const INK = "#2b1d14";
  const svg = inner =>
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100%" height="100%" ` +
    `aria-hidden="true" focusable="false">${inner}</svg>`;
  const bg = fill => `<rect width="100" height="100" fill="${fill}"/>`;
  // Paints everything OUTSIDE `hole` (a closed path) with `fill` — a clip without ids.
  const frame = (hole, fill) =>
    `<path fill-rule="evenodd" fill="${fill}" d="M-2 -2 H102 V102 H-2Z ${hole}"/>`;

  // ---------- teeth: open tiger mouth with big fangs ----------
  const teeth = (() => {
    const upperSmall = [40, 47, 53, 60].map(x =>
      `<polygon points="${x - 3.5},30 ${x + 3.5},30 ${x},41" />`).join("");
    const lowerSmall = [46, 54].map(x =>
      `<polygon points="${x - 3.5},80 ${x + 3.5},80 ${x},70" />`).join("");
    return svg(
      bg("#f59e0b") +
      `<ellipse cx="50" cy="55" rx="40" ry="31" fill="#7f1d1d"/>` +
      `<g>
        <ellipse cx="50" cy="80" rx="22" ry="12" fill="#f472b6"/>
        <path d="M50 72 V86" stroke="#be185d" stroke-width="2"/>
        <rect x="0" y="18" width="100" height="13" fill="#f9a8d4"/>
        <rect x="0" y="79" width="100" height="12" fill="#f9a8d4"/>
        <g fill="#fffdf5" stroke="#9ca3af" stroke-width="1.5" stroke-linejoin="round">
          <polygon points="19,30 35,30 28,64" />
          <polygon points="65,30 81,30 72,64" />
          ${upperSmall}
          <polygon points="31,80 43,80 37,54" />
          <polygon points="57,80 69,80 63,54" />
          ${lowerSmall}
        </g>
      </g>` +
      frame("M10 55 A40 31 0 1 0 90 55 A40 31 0 1 0 10 55Z", "#f59e0b") +
      // tiger stripes around the mouth
      `<g fill="${INK}">
        <path d="M0 8 Q14 14 22 6 Q12 20 0 22Z"/><path d="M100 8 Q86 14 78 6 Q88 20 100 22Z"/>
        <path d="M0 88 Q12 82 20 94 Q8 92 0 100Z"/><path d="M100 88 Q88 82 80 94 Q92 92 100 100Z"/>
      </g>` +
      `<ellipse cx="50" cy="55" rx="40" ry="31" fill="none" stroke="${INK}" stroke-width="4"/>`
    );
  })();

  // ---------- tail: long curly striped tail ----------
  const tail = (() => {
    const d = "M4 96 C30 96 66 92 74 64 C82 36 62 16 42 24 C26 31 32 52 48 50 C58 49 58 38 52 36";
    return svg(
      bg("#bbf7d0") +
      `<g fill="#4ade80" stroke="#15803d" stroke-width="2">
        <path d="M0 20 Q14 2 30 6 Q18 22 0 20Z"/><path d="M100 82 Q90 64 98 50 Q104 70 100 82Z"/>
        <path d="M88 8 Q98 0 100 14 Q92 18 88 8Z"/>
      </g>` +
      `<path d="${d}" fill="none" stroke="${INK}" stroke-width="22" stroke-linecap="round"/>` +
      `<path d="${d}" fill="none" stroke="#e5e7eb" stroke-width="16" stroke-linecap="round"/>` +
      `<path d="${d}" fill="none" stroke="#374151" stroke-width="16" stroke-dasharray="9 9"/>` +
      `<circle cx="52" cy="36" r="8" fill="#374151"/>` +
      `<path d="M14 92 Q22 88 30 92" stroke="#fff" stroke-width="2" fill="none" opacity=".7"/>`
    );
  })();

  // ---------- claws: paw with pink pads and sharp curved claws ----------
  const claws = (() => {
    const toes = [[26, 58, -26], [40, 45, -10], [60, 45, 10], [74, 58, 26]];
    const claw = (x, y, a) =>
      `<g transform="translate(${x} ${y}) rotate(${a})">
        <path d="M-6 -6 Q-7 -28 8 -36 Q2 -24 6 -6Z" fill="#fffdf5" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>
      </g>`;
    const furShape =
      toes.map(([x, y]) => `<circle cx="${x}" cy="${y + 4}" r="12.5"/>`).join("") +
      `<ellipse cx="50" cy="76" rx="38" ry="28"/>`;
    return svg(
      bg("#bfdbfe") +
      `<g stroke="#93c5fd" stroke-width="3" fill="none" stroke-linecap="round">
        <path d="M4 12 L12 4 M88 96 L96 88 M2 64 L8 58 M92 22 L98 16"/></g>` +
      toes.map(t => claw(...t)).join("") +
      // paw fur: dark outline layer, then the fur colour on top (so the toes merge into one paw)
      `<g fill="${INK}" stroke="${INK}" stroke-width="6">${furShape}</g>` +
      `<g fill="#fb923c">${furShape}</g>` +
      `<g fill="#f472b6" stroke="#9d174d" stroke-width="2">` +
      toes.map(([x, y]) => `<ellipse cx="${x}" cy="${y + 7}" rx="7" ry="8"/>`).join("") +
      `<path d="M50 64 C59 64 70 72 70 81 C70 90 61 92 56 90 C52 89 48 89 44 90 C39 92 30 90 30 81 C30 72 41 64 50 64Z"/>` +
      `</g>`
    );
  })();

  // ---------- feathers: fan of red, green and blue feathers ----------
  const feathers = (() => {
    const barbs = [];
    for (let y = -34; y <= 34; y += 7) {
      const w = 13 - Math.abs(y) / 5;
      barbs.push(`M0 ${y} L${-w} ${y - 7} M0 ${y} L${w} ${y - 7}`);
    }
    const feather = (x, y, a, fill, dark) =>
      `<g transform="translate(${x} ${y}) rotate(${a})">
        <path d="M0 46 C-20 22 -18 -22 0 -46 C18 -22 20 22 0 46Z" fill="${fill}" stroke="${INK}" stroke-width="2.5"/>
        <path d="${barbs.join(" ")}" stroke="${dark}" stroke-width="1.6" fill="none" stroke-linecap="round"/>
        <path d="M-11 -6 L-17 -2 M12 14 L17 18" stroke="${INK}" stroke-width="2.5" stroke-linecap="round"/>
        <path d="M0 58 L0 -40" stroke="#fef3c7" stroke-width="3" stroke-linecap="round"/>
      </g>`;
    return svg(
      bg("#e0f2fe") +
      feather(30, 52, -28, "#22c55e", "#15803d") +
      feather(70, 52, 28, "#3b82f6", "#1d4ed8") +
      feather(50, 48, 0, "#ef4444", "#b91c1c")
    );
  })();

  // ---------- whiskers: cat nose and muzzle with long whiskers ----------
  const whiskers = (() => {
    const side = [[34, 58, 1, 46], [34, 63, 0, 63], [34, 68, 2, 80]];
    const lines = side.map(([x1, y1, x2, y2]) =>
      `M${x1} ${y1} Q${(x1 + x2) / 2} ${(y1 + y2) / 2 - 3} ${x2} ${y2} ` +
      `M${100 - x1} ${y1} Q${100 - (x1 + x2) / 2} ${(y1 + y2) / 2 - 3} ${100 - x2} ${y2}`).join(" ");
    return svg(
      bg("#9ca3af") +
      `<g stroke="#6b7280" stroke-width="3" stroke-linecap="round" fill="none">
        <path d="M30 6 Q34 16 30 24 M50 2 Q53 12 50 22 M70 6 Q66 16 70 24"/></g>` +
      // eyes
      `<g stroke="${INK}" stroke-width="2.5">
        <ellipse cx="22" cy="20" rx="12" ry="9" fill="#a3e635"/><ellipse cx="78" cy="20" rx="12" ry="9" fill="#a3e635"/></g>
       <ellipse cx="22" cy="20" rx="2.5" ry="7" fill="${INK}"/><ellipse cx="78" cy="20" rx="2.5" ry="7" fill="${INK}"/>` +
      // muzzle
      `<g fill="#fff" stroke="#d1d5db" stroke-width="1.5">
        <circle cx="38" cy="64" r="16"/><circle cx="62" cy="64" r="16"/></g>` +
      `<g fill="#6b7280"><circle cx="31" cy="60" r="1.6"/><circle cx="36" cy="66" r="1.6"/><circle cx="30" cy="70" r="1.6"/>
        <circle cx="69" cy="60" r="1.6"/><circle cx="64" cy="66" r="1.6"/><circle cx="70" cy="70" r="1.6"/></g>` +
      `<path d="M50 56 V64 M50 64 Q44 73 37 67 M50 64 Q56 73 63 67" stroke="${INK}" stroke-width="2.5" fill="none" stroke-linecap="round"/>` +
      `<path d="M39 44 Q50 38 61 44 Q57 54 50 57 Q43 54 39 44Z" fill="#f472b6" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>` +
      `<path d="${lines}" stroke="${INK}" stroke-width="2.6" fill="none" stroke-linecap="round"/>`
    );
  })();

  // ---------- wings: a pair of spread, feathered bird wings (no body) ----------
  const wings = (() => {
    // A feather hangs down from (x, y), turned `a` degrees outwards; rounded tip, shaft line.
    const feather = (x, y, len, a, w, fill) =>
      `<g transform="translate(${x} ${y}) rotate(${a})">
        <path d="M${-w * 0.6} 0 L${-w} ${len - w} A${w} ${w} 0 0 0 ${w} ${len - w} L${w * 0.6} 0Z" fill="${fill}" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>
        <path d="M0 2 V${len - 4}" stroke="#6b7280" stroke-width="1.5" stroke-linecap="round"/>
      </g>`;
    // [x, y, length, angle] — anchored along the arm, from the shoulder out to the wing tip.
    const primaries = [[45, 54, 24, 8], [41, 47, 28, 13], [37, 40, 32, 18], [33, 33, 35, 22], [29, 26, 37, 25], [25, 19, 38, 28]];
    const coverts = [[45, 52, 13, 9], [41, 45, 15, 14], [37, 38, 17, 19], [33, 31, 18, 23], [29, 24, 18, 26]];
    const one =
      primaries.slice().reverse().map(([x, y, l, a]) => feather(x, y, l, a, 5.5, "#9ca3af")).join("") +
      coverts.slice().reverse().map(([x, y, l, a]) => feather(x, y, l, a, 5.5, "#d1d5db")).join("") +
      // the arm: the curved top edge of the wing
      `<path d="M49 60 C47 38 36 14 22 11 C15 10 14 18 19 21 C32 28 41 44 49 60Z" fill="#e5e7eb" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>`;
    return svg(
      bg("#bae6fd") +
      `<g fill="#fff" opacity=".8"><ellipse cx="20" cy="90" rx="14" ry="6"/><ellipse cx="80" cy="9" rx="12" ry="5"/></g>` +
      `<g transform="translate(0 5)">${one}</g><g transform="translate(100 5) scale(-1 1)">${one}</g>`
    );
  })();

  // ---------- shell: tortoise with a brown hexagon shell ----------
  const shell = (() => {
    const hex = (cx, cy, r) => {
      const pts = [];
      for (let i = 0; i < 6; i++) {
        const a = Math.PI / 3 * i + Math.PI / 6;
        pts.push(`${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}`);
      }
      return `<polygon points="${pts.join(" ")}"/>`;
    };
    const dome = "M6 74 C6 30 26 14 50 14 C74 14 94 30 94 74Z";
    return svg(
      bg("#86efac") +
      `<path d="${dome}" fill="#92400e"/>` +
      `<g fill="#d97706" stroke="#78350f" stroke-width="3">` +
      hex(50, 40, 14) + hex(26, 52, 13) + hex(74, 52, 13) + hex(38, 18, 12) + hex(62, 18, 12) +
      hex(50, 66, 12) + hex(10, 30, 12) + hex(90, 30, 12) +
      `</g>` +
      `<g fill="none" stroke="#fde68a" stroke-width="1.6" opacity=".9">
        <circle cx="50" cy="40" r="6"/><circle cx="26" cy="52" r="5"/><circle cx="74" cy="52" r="5"/></g>` +
      frame(dome, "#86efac") +
      `<rect y="80" width="100" height="20" fill="#4ade80"/>` +
      // legs and head
      `<g fill="#a3e635" stroke="${INK}" stroke-width="2.5">
        <rect x="14" y="72" width="16" height="16" rx="7"/><rect x="70" y="72" width="16" height="16" rx="7"/></g>` +
      `<path d="M4 72 H96 V78 Q50 84 4 78Z" fill="#b45309" stroke="${INK}" stroke-width="2.5"/>` +
      `<path d="${dome}" fill="none" stroke="${INK}" stroke-width="3.5"/>` +
      // head peeking out in front
      `<path d="M80 70 Q84 56 94 58 Q101 61 99 70 Q96 78 84 78Z" fill="#a3e635" stroke="${INK}" stroke-width="2.5"/>` +
      `<circle cx="92" cy="65" r="2.2" fill="${INK}"/><path d="M90 72 Q94 73 97 71" stroke="${INK}" stroke-width="1.6" fill="none" stroke-linecap="round"/>`
    );
  })();

  // ---------- fur: soft fluffy brown fur ----------
  const fur = (() => {
    let seed = 11;
    const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
    // a big fluffy ball of fur: fuzzy curled tufts all round the edge, lighter in the middle
    const fuzz = (cx, cy, R, n, h) => {
      const P = (ang, r) => `${(cx + r * Math.cos(ang)).toFixed(1)} ${(cy + r * Math.sin(ang)).toFixed(1)}`;
      const st = Math.PI * 2 / n;
      let d = `M${P(0, R)}`;
      for (let i = 0; i < n; i++) {
        const a0 = i * st;
        // a soft rounded bump with a little flick at the end
        d += ` Q${P(a0 + st * 0.2, R + h * 1.3)} ${P(a0 + st * 0.6, R + h)}` +
             ` Q${P(a0 + st * 0.95, R + h * 0.9)} ${P(a0 + st, R)}`;
      }
      return d + "Z";
    };
    const strands = [];
    for (let i = 0; i < 70; i++) {
      const ang = rnd() * Math.PI * 2, r = 8 + rnd() * 28, len = 5 + rnd() * 4;
      const x = 50 + r * Math.cos(ang), y = 52 + r * Math.sin(ang);
      const dx = Math.cos(ang + 0.5) * len, dy = Math.sin(ang + 0.5) * len;
      strands.push(`M${x.toFixed(1)} ${y.toFixed(1)} q${(dx * 0.6).toFixed(1)} ${(dy * 0.2).toFixed(1)} ${dx.toFixed(1)} ${dy.toFixed(1)}`);
    }
    return svg(
      bg("#bae6fd") +
      `<g fill="#fff" opacity=".8"><ellipse cx="14" cy="12" rx="14" ry="6"/><ellipse cx="88" cy="92" rx="14" ry="6"/></g>` +
      `<path d="${fuzz(50, 52, 33, 18, 8)}" fill="#8b5a2b" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>` +
      `<path d="${fuzz(47, 49, 23, 14, 7)}" fill="#b7793f"/>` +
      `<path d="${fuzz(44, 45, 12, 9, 5)}" fill="#deb887"/>` +
      `<path d="${strands.join(" ")}" stroke="#5b3216" stroke-width="1.8" fill="none" stroke-linecap="round" opacity=".55"/>`
    );
  })();

  // ---------- beak: toucan's big orange beak with a black tip ----------
  const beak = (() => {
    const top = "M34 34 C52 16 86 14 99 36 C99 42 96 46 92 46 C74 44 54 46 36 56Z";
    const bottom = "M36 56 C54 48 76 46 92 46 C86 56 64 64 38 66Z";
    return svg(
      bg("#22c55e") +
      `<g fill="#16a34a" stroke="#14532d" stroke-width="2">
        <path d="M62 100 Q70 76 92 74 Q86 96 62 100Z"/><path d="M76 6 Q88 -4 100 4 Q92 16 76 6Z"/></g>` +
      // head
      `<circle cx="10" cy="48" r="34" fill="#111827" stroke="${INK}" stroke-width="2.5"/>` +
      `<path d="M-6 64 Q14 58 34 60 Q30 86 8 94 Q-6 92 -6 80Z" fill="#fde047" stroke="${INK}" stroke-width="2"/>` +
      `<circle cx="18" cy="38" r="10" fill="#38bdf8" stroke="${INK}" stroke-width="2"/>` +
      `<circle cx="18" cy="38" r="4.5" fill="#111827"/><circle cx="16.5" cy="36.5" r="1.4" fill="#fff"/>` +
      // beak
      `<path d="${bottom}" fill="#ea580c" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>` +
      `<path d="${top}" fill="#f97316"/>` +
      `<g>
        <path d="M34 34 C46 24 62 20 76 20.6 L66 45.2 C56 47 46 51 36 56Z" fill="#facc15"/>
        <path d="M84 23 Q94 27 99 36 C99 42 96 46 92 46 L84 45.6Z" fill="#111827"/>
        <path d="M44 34 C58 26 74 24 88 28" stroke="#fde68a" stroke-width="3" fill="none" stroke-linecap="round"/>
      </g>` +
      `<path d="${top}" fill="none" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>` +
      `<path d="M84 47 L92 46 L88 54Z" fill="#111827"/>`
    );
  })();

  // ---------- scales: shiny overlapping fish scales ----------
  const scales = (() => {
    const out = [];
    const r = 11;
    for (let row = 11; row >= 0; row--) {
      const y = row * 9 - 6;
      for (let col = -1; col < 6; col++) {
        const x = col * 2 * r + (row % 2 ? r : 0);
        const fill = (row + col) % 3 === 0 ? "#fb923c" : "#f97316";
        out.push(
          `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="#7c2d12" stroke-width="2.2"/>` +
          `<path d="M${x - 6} ${y + 5} Q${x} ${y + 9.5} ${x + 6} ${y + 5}" stroke="#fde68a" stroke-width="2" fill="none" stroke-linecap="round"/>`);
      }
    }
    return svg(bg("#ea580c") + out.join(""));
  })();

  window.PART_ART = { teeth, tail, claws, feathers, whiskers, wings, shell, fur, beak, scales };
})();
