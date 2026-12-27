// Eight Arms, One Ramen Pot — deterministic code-drawn illustration.
// A focused octopus chef runs a ramen counter: every one of its eight arms
// has a different job (strainer, ladle, serving bowl, knife, chopstick toss,
// seasoning, service bell, teapot), around one steaming central pot.
import { deflateSync } from "node:zlib";
import { mkdirSync, writeFileSync } from "node:fs";

const W = 1024, H = 1024;
const buf = new Uint8Array(W * H * 4);
type C = [number, number, number];
const hex = (s: string): C => [parseInt(s.slice(1, 3), 16), parseInt(s.slice(3, 5), 16), parseInt(s.slice(5, 7), 16)];
const mix = (a: C, b: C, t: number): C => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];

function px(x: number, y: number, c: C, a = 1) {
  x = Math.round(x); y = Math.round(y);
  if (x < 0 || y < 0 || x >= W || y >= H || a <= 0) return;
  const i = (y * W + x) * 4, ia = 1 - a;
  buf[i] = c[0] * a + buf[i] * ia;
  buf[i + 1] = c[1] * a + buf[i + 1] * ia;
  buf[i + 2] = c[2] * a + buf[i + 2] * ia;
  buf[i + 3] = 255;
}
function rect(x: number, y: number, w: number, h: number, c: C, a = 1) {
  for (let j = Math.max(0, Math.floor(y)); j < Math.min(H, y + h); j++)
    for (let i = Math.max(0, Math.floor(x)); i < Math.min(W, x + w); i++) px(i, j, c, a);
}
function ellipse(cx: number, cy: number, rx: number, ry: number, c: C, a = 1) {
  for (let y = Math.floor(cy - ry); y <= cy + ry; y++)
    for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
      const d = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2;
      if (d <= 1) px(x, y, c, a * Math.min(1, (1 - d) * 14 + 0.25));
    }
}
function ring(cx: number, cy: number, rx: number, ry: number, wdt: number, c: C, a = 1, a0 = 0, a1 = Math.PI * 2) {
  const steps = 140;
  let prev: [number, number] | null = null;
  for (let s = 0; s <= steps; s++) {
    const t = a0 + (a1 - a0) * s / steps;
    const p: [number, number] = [cx + Math.cos(t) * rx, cy + Math.sin(t) * ry];
    if (prev) line(prev[0], prev[1], p[0], p[1], wdt, c, a);
    prev = p;
  }
}
function line(x1: number, y1: number, x2: number, y2: number, wdt: number, c: C, a = 1) {
  const r = wdt / 2, minx = Math.floor(Math.min(x1, x2) - r - 1), maxx = Math.ceil(Math.max(x1, x2) + r + 1);
  const miny = Math.floor(Math.min(y1, y2) - r - 1), maxy = Math.ceil(Math.max(y1, y2) + r + 1);
  const dx = x2 - x1, dy = y2 - y1, len2 = dx * dx + dy * dy || 1;
  for (let y = miny; y <= maxy; y++) for (let x = minx; x <= maxx; x++) {
    const t = Math.max(0, Math.min(1, ((x - x1) * dx + (y - y1) * dy) / len2));
    const d = Math.hypot(x - (x1 + dx * t), y - (y1 + dy * t));
    if (d <= r) px(x, y, c, a * Math.min(1, (r - d) * 0.9 + 0.3));
  }
}
function poly(pts: [number, number][], c: C, a = 1) {
  const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
  for (let y = Math.floor(Math.min(...ys)); y <= Math.max(...ys); y++)
    for (let x = Math.floor(Math.min(...xs)); x <= Math.max(...xs); x++) {
      let inside = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const [xi, yi] = pts[i], [xj, yj] = pts[j];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (inside) px(x, y, c, a);
    }
}
function polyline(pts: [number, number][], wdt: number, c: C, a = 1) {
  for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], wdt, c, a);
}
const qbez = (p0: [number, number], p1: [number, number], p2: [number, number], n = 42): [number, number][] =>
  Array.from({ length: n + 1 }, (_, i) => {
    const t = i / n, u = 1 - t;
    return [u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0], u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1]];
  });

// Palette: warm lamplit kitchen against deep teal shadow.
const INK = hex("#3a1d24"), CREAM = hex("#fff3d6"), PAPER = hex("#ffedbe");
const CORAL = hex("#f2785c"), CORAL_D = hex("#c94f43"), CORAL_L = hex("#ffa07e");
const TEAL = hex("#175e63"), TEAL_D = hex("#0e3f4a"), GOLD = hex("#f6b73c");
const RED = hex("#c93a32"), WOOD = hex("#8a512e"), WOOD_D = hex("#5d3420");
const BROTH = hex("#e89b3c"), NOODLE = hex("#ffd873"), GREEN = hex("#4d9b47");

// ---- background: warm gradient, plank wall, glow ----
for (let y = 0; y < H; y++) {
  const c = y < 620 ? mix(hex("#2c1c33"), hex("#71382a"), y / 620) : mix(hex("#71382a"), hex("#3c2119"), (y - 620) / 404);
  rect(0, y, W, 1, c);
}
for (let x = 32; x < W; x += 86) rect(x, 0, 3, 820, INK, 0.18);
ellipse(512, 430, 470, 400, hex("#ffb45e"), 0.16);
ellipse(512, 430, 320, 285, hex("#ffd27a"), 0.14);

// Noren curtains across the top, with cream crest circles.
for (let i = 0; i < 5; i++) {
  const x = 18 + i * 202;
  rect(x, 0, 184, 128 + (i % 2) * 16, i % 2 ? TEAL : TEAL_D);
  rect(x, 118 + (i % 2) * 16, 184, 10, GOLD, 0.85);
  ring(x + 92, 58, 34, 34, 7, CREAM, 0.9);
  ellipse(x + 92, 58, 9, 9, RED);
}
rect(0, 0, W, 14, WOOD_D);

// Shelves with jars and stacked bowls, both sides.
function shelf(x: number, y: number, flip: number) {
  rect(x, y, 215, 14, WOOD_D); rect(x, y - 6, 215, 6, WOOD);
  const jarCols = [RED, GOLD, TEAL, hex("#e8e0c8")];
  for (let i = 0; i < 4; i++) {
    const jx = x + 18 + i * 52;
    rect(jx, y - 52 - (i % 2) * 12, 36, 52 + (i % 2) * 12, jarCols[(i + flip) % 4]);
    rect(jx - 3, y - 62 - (i % 2) * 12, 42, 12, WOOD_D);
    ellipse(jx + 18, y - 28, 10, 13, CREAM, 0.75);
  }
}
shelf(28, 268, 0); shelf(781, 268, 2);

// Paper lanterns: glow, ribbed body, tassel, simple brush strokes.
function lantern(cx: number, cy: number, body: C) {
  ellipse(cx, cy, 118, 118, hex("#ffb45e"), 0.20);
  line(cx, 96, cx, cy - 72, 5, INK);
  ellipse(cx, cy, 66, 76, INK); ellipse(cx, cy, 60, 70, body);
  ellipse(cx - 18, cy - 16, 30, 46, hex("#ffd27a"), 0.55);
  for (const k of [-0.62, -0.32, 0, 0.32, 0.62]) ring(cx, cy, 60 * Math.cos(k * 1.15), 70, 3, INK, 0.28);
  rect(cx - 26, cy - 84, 52, 16, INK); rect(cx - 26, cy + 68, 52, 16, INK);
  line(cx - 16, cy - 26, cx + 16, cy - 26, 9, INK, 0.8);
  line(cx, cy - 38, cx, cy + 18, 9, INK, 0.8);
  line(cx - 18, cy + 2, cx + 18, cy + 2, 8, INK, 0.8);
  line(cx, cy + 18, cx - 20, cy + 40, 8, INK, 0.8);
  line(cx, cy + 18, cx + 20, cy + 40, 8, INK, 0.8);
  for (let i = -2; i <= 2; i++) line(cx + i * 7, cy + 84, cx + i * 10, cy + 126, 4, GOLD);
}
lantern(128, 392, hex("#e4572e"));
lantern(896, 392, hex("#e8a13a"));

// Order-ticket rail, upper right of the chef.
line(676, 196, 972, 196, 6, WOOD_D);
for (let i = 0; i < 4; i++) {
  const x = 692 + i * 72, tilt = (i % 2 ? 6 : -5);
  poly([[x, 198], [x + 54, 198 + tilt], [x + 50, 268 + tilt], [x - 4, 268]], PAPER);
  ellipse(x + 25, 208, 6, 6, RED);
  for (let r = 0; r < 3; r++) line(x + 9, 228 + r * 14, x + 42 - r * 7, 228 + r * 14 + tilt / 2, 4, INK, 0.55);
}
// Menu board, upper left.
rect(52, 470, 128, 168, WOOD_D); rect(62, 480, 108, 148, PAPER);
for (let r = 0; r < 5; r++) {
  ellipse(84, 506 + r * 27, 9, 9, r % 2 ? TEAL : RED);
  line(102, 506 + r * 27, 156 - (r % 3) * 12, 506 + r * 27, 6, INK, 0.6);
}

// ---- tentacles: tapered, outlined, with sucker dots ----
function arm(p0: [number, number], p1: [number, number], p2: [number, number], w0 = 62, w1 = 30) {
  const pts = qbez(p0, p1, p2);
  for (const [extra, col] of [[13, INK], [0, CORAL]] as [number, C][]) {
    for (let i = 1; i < pts.length; i++) {
      const t = i / pts.length;
      line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], w0 + (w1 - w0) * t + extra, col);
    }
  }
  for (let i = 7; i < pts.length - 2; i += 6) {
    const t = i / pts.length, r = (w0 + (w1 - w0) * t) * 0.17;
    ellipse(pts[i][0], pts[i][1] + r * 0.9, r, r * 0.8, hex("#ffd9b8"), 0.9);
  }
  ellipse(p2[0], p2[1], w1 * 0.52, w1 * 0.52, CORAL);
  return p2;
}

// Back arms first (behind the head): strainer, chopstick toss, seasoning.
arm([372, 452], [238, 330], [196, 356], 60, 30);          // 1 strainer
arm([652, 442], [790, 300], [842, 322], 60, 30);          // 5 chopsticks
arm([668, 532], [782, 462], [758, 502], 58, 30);          // 6 seasoning
arm([356, 536], [238, 560], [252, 632], 58, 30);          // 2 ladle

// ---- octopus body + apron ----
ellipse(512, 640, 205, 165, INK);
ellipse(512, 640, 194, 154, CORAL);
poly([[408, 585], [616, 585], [652, 812], [372, 812]], TEAL);
poly([[408, 585], [616, 585], [628, 650], [396, 650]], TEAL_D);
ring(512, 700, 46, 46, 8, CREAM, 0.9);
ellipse(512, 700, 13, 13, GOLD);
rect(448, 748, 128, 54, TEAL_D); rect(448, 748, 128, 10, GOLD, 0.8);
line(408, 600, 372, 812, 8, INK, 0.5); line(616, 600, 652, 812, 8, INK, 0.5);

// ---- head ----
ellipse(512, 402, 202, 188, INK);
ellipse(512, 402, 191, 177, CORAL);
ellipse(448, 330, 118, 92, CORAL_L, 0.65);
for (const [x, y, r] of [[372, 330, 15], [404, 292, 11], [636, 316, 13], [662, 372, 10], [350, 410, 9]] as const)
  ellipse(x, y, r, r * 0.8, CORAL_D, 0.55);
// Headband (hachimaki) with red disc and fluttering tails.
poly([[700, 322], [772, 300], [758, 338], [800, 356], [724, 378], [696, 352]], CREAM);
line(700, 322, 772, 300, 6, INK, 0.45); line(724, 378, 800, 356, 6, INK, 0.45);
poly([[326, 300], [512, 252], [698, 300], [690, 356], [512, 312], [334, 356]], INK);
poly([[334, 302], [512, 258], [690, 302], [682, 348], [512, 306], [342, 348]], CREAM);
ellipse(512, 300, 34, 30, RED); ellipse(500, 290, 11, 9, hex("#ff9a7a"), 0.8);
// One stray noodle stuck to the headband — the rush is real.
polyline(qbez([612, 282], [648, 330], [622, 386], 20), 8, NOODLE);
polyline(qbez([612, 282], [648, 330], [622, 386], 20), 3, hex("#e8a13a"));
// Focused face: brows down, eyes on the pot, determined mouth, sweat drops.
line(388, 392, 478, 418, 17, INK); line(636, 392, 546, 418, 17, INK);
ellipse(440, 446, 42, 48, INK); ellipse(584, 446, 42, 48, INK);
ellipse(440, 446, 36, 42, hex("#ffffff")); ellipse(584, 446, 36, 42, hex("#ffffff"));
ellipse(456, 462, 17, 21, INK); ellipse(568, 462, 17, 21, INK);
ellipse(462, 454, 6, 7, hex("#ffffff")); ellipse(574, 454, 6, 7, hex("#ffffff"));
ellipse(392, 512, 34, 19, hex("#ff9d8a"), 0.75); ellipse(632, 512, 34, 19, hex("#ff9d8a"), 0.75);
polyline(qbez([472, 536], [512, 522], [552, 536], 18), 11, INK);
poly([[498, 532], [526, 532], [518, 552], [506, 552]], hex("#ffffff")); // one determined tooth
for (const [x, y] of [[300, 372], [724, 420], [694, 356]] as const) {
  poly([[x, y - 26], [x + 15, y + 8], [x - 15, y + 8]], hex("#bfe8ff"));
  ellipse(x, y + 10, 15, 13, hex("#bfe8ff"));
}

// Front arms: serving bowl, knife, bell, teapot.
arm([384, 622], [226, 668], [168, 748], 60, 32);          // 3 serving bowl
arm([650, 630], [806, 690], [878, 772], 60, 32);         // 7 service bell
arm([430, 668], [262, 738], [292, 834], 56, 30);         // 4 knife hand, round the pot
// Arm 8 (teapot) is drawn after the pot so it stays readable across it.

// ---- the one big pot, centre stage ----
ellipse(512, 742, 238, 150, hex("#ffb45e"), 0.22);
for (let i = -3; i <= 3; i++) { // stove flames
  const fx = 512 + i * 52;
  poly([[fx - 20, 858], [fx, 806 - Math.abs(i) * -6], [fx + 20, 858]], i % 2 ? GOLD : hex("#e4572e"));
}
rect(330, 842, 364, 26, INK);
ring(300, 742, 42, 30, 16, hex("#6b7280")); ring(724, 742, 42, 30, 16, hex("#6b7280"));
poly([[318, 690], [706, 690], [682, 846], [342, 846]], INK);
poly([[330, 696], [694, 696], [672, 838], [352, 838]], hex("#9aa3ad"));
poly([[330, 696], [430, 696], [414, 838], [352, 838]], hex("#c7ced6"), 0.8);
rect(330, 768, 364, 12, hex("#6b7280"), 0.7);
ellipse(512, 694, 196, 52, INK);
ellipse(512, 692, 186, 46, BROTH);
ellipse(512, 688, 150, 34, hex("#f6b73c"));
for (let i = 0; i < 7; i++) // noodle swirls in the broth
  ring(408 + i * 34, 686 + (i % 3) * 9, 24, 9, 6, NOODLE, 0.95, 0.2, Math.PI * 1.7);
for (let i = 0; i < 16; i++) ellipse(368 + (i * 53) % 292, 668 + (i * 29) % 44, 7, 5, GREEN);
ellipse(430, 676, 26, 15, hex("#fff3d6")); ellipse(430, 676, 12, 8, GOLD); // egg in pot

// Steam: layered white curls from pot and bowls.
function steam(cx: number, cy: number, h: number, wdt: number, a: number) {
  for (const off of [-52, 0, 52]) {
    const pts: [number, number][] = [];
    for (let i = 0; i <= 26; i++) {
      const t = i / 26;
      pts.push([cx + off * (1 - t * 0.4) + Math.sin(t * 7 + off) * 20 * t, cy - t * h]);
    }
    polyline(pts, wdt, hex("#ffffff"), a);
  }
}
steam(512, 652, 96, 19, 0.30);
steam(512, 652, 78, 11, 0.38);
arm([584, 632], [664, 792], [724, 846], 52, 30);          // 8 teapot, across the pot

// ---- arm props, each telling its own job ----
// 1. Strainer lifting noodles over a side burner (left).
ellipse(196, 486, 86, 30, INK); ellipse(196, 482, 78, 25, BROTH);
poly([[124, 486], [268, 486], [250, 552], [142, 552]], hex("#7c8794"));
line(196, 356, 196, 404, 12, WOOD_D);
ring(196, 424, 58, 34, 9, hex("#c7ced6"));
for (let i = -3; i <= 3; i++) line(196 + i * 16, 398, 196 + i * 13, 452, 3, hex("#8b95a1"), 0.8);
for (let i = 0; i < 6; i++) { // dripping noodle strands
  const x = 156 + i * 16;
  polyline(qbez([x, 438], [x + 8, 478], [x - 4, 512 + (i % 3) * 14], 14), 7, NOODLE);
}
ellipse(196, 416, 44, 20, NOODLE);
steam(196, 470, 96, 13, 0.30);

// 5. Chopsticks tossing a high noodle arc into a waiting bowl (right).
line(818, 300, 902, 238, 10, WOOD_D); line(852, 338, 928, 282, 10, WOOD_D);
for (let i = 0; i < 5; i++) {
  const x = 838 + i * 15;
  polyline(qbez([x, 292 + i * 8], [x + 42, 420], [856 + i * 6, 520], 24), 8, NOODLE);
}
ring(884, 300, 66, 92, 7, GOLD, 0.55, -1.2, 1.1); // motion arc

// 6. Seasoning shaker raining green flakes into the waiting bowl.
poly([[726, 470], [790, 470], [782, 544], [734, 544]], INK);
poly([[734, 476], [782, 476], [776, 538], [740, 538]], RED);
rect(736, 452, 44, 22, hex("#c7ced6"));
ellipse(758, 508, 15, 19, CREAM);
for (let i = 0; i < 14; i++) ellipse(772 + (i * 37) % 118, 552 + (i * 13) % 30, 6, 4, GREEN);

// 2. Ladle pouring broth, golden stream.
line(252, 632, 306, 690, 13, WOOD_D);
ellipse(322, 704, 40, 30, INK); ellipse(322, 700, 34, 24, hex("#c7ced6"));
ellipse(322, 696, 27, 17, BROTH);
polyline(qbez([344, 716], [372, 726], [404, 712], 14), 9, GOLD, 0.9);

// Ramen bowl builder: broth, egg, naruto, nori, chashu, onions.
function bowl(cx: number, cy: number, w: number, body: C, band: C) {
  const rx = w / 2, ry = w * 0.17;
  const arc: [number, number][] = [];
  for (let i = 0; i <= 28; i++) {
    const t = Math.PI * i / 28;
    arc.push([cx - Math.cos(t) * rx, cy + Math.sin(t) * w * 0.42]);
  }
  poly(arc, INK);
  const inner = arc.map(([x, y]): [number, number] => [cx + (x - cx) * 0.94, cy + (y - cy) * 0.94 + 4]);
  poly(inner, body);
  ring(cx, cy + w * 0.13, rx * 0.82, w * 0.30, w * 0.045, band, 0.9, 0.25, Math.PI - 0.25);
  rect(cx - w * 0.17, cy + w * 0.40, w * 0.34, w * 0.07, INK);
  ellipse(cx, cy, rx, ry, INK);
  ellipse(cx, cy, rx * 0.94, ry * 0.9, BROTH);
  ellipse(cx, cy - 2, rx * 0.72, ry * 0.62, hex("#f6b73c"));
  for (let i = 0; i < 5; i++) ring(cx - rx * 0.5 + i * rx * 0.25, cy + (i % 2) * 7 - 3, rx * 0.17, ry * 0.34, 6, NOODLE, 0.95, 0.2, Math.PI * 1.7);
  ellipse(cx - rx * 0.52, cy - ry * 0.25, w * 0.11, w * 0.075, hex("#fff8e6")); // egg
  ellipse(cx - rx * 0.52, cy - ry * 0.25, w * 0.055, w * 0.04, GOLD);
  ellipse(cx + rx * 0.48, cy - ry * 0.3, w * 0.09, w * 0.06, hex("#ffffff")); // naruto
  ring(cx + rx * 0.48, cy - ry * 0.3, w * 0.045, w * 0.03, 5, hex("#f28bb4"));
  poly([[cx + rx * 0.18, cy - ry * 1.5], [cx + rx * 0.52, cy - ry * 1.35], [cx + rx * 0.44, cy - ry * 0.2], [cx + rx * 0.14, cy - ry * 0.3]], hex("#173d2c")); // nori
  ellipse(cx + rx * 0.05, cy + ry * 0.35, w * 0.13, w * 0.07, hex("#b9704f")); // chashu
  ellipse(cx + rx * 0.05, cy + ry * 0.35, w * 0.07, w * 0.035, hex("#e8b48c"));
  for (let i = 0; i < 10; i++) ellipse(cx - rx * 0.7 + (i * 41) % (rx * 1.4), cy - ry * 0.5 + (i * 17) % (ry * 0.9), 6, 4, GREEN);
}
bowl(862, 548, 196, TEAL, GOLD);          // waiting bowl under the toss
steam(862, 520, 92, 12, 0.30);
bowl(168, 758, 228, RED, CREAM);          // 3. bowl being served, front-left
steam(168, 724, 92, 13, 0.32);

// ---- counter ----
poly([[0, 884], [1024, 884], [1024, 1024], [0, 1024]], WOOD_D);
poly([[0, 852], [1024, 852], [1024, 892], [0, 892]], WOOD);
rect(0, 852, W, 10, hex("#c98a4b"));
for (let x = 70; x < W; x += 150) rect(x, 906, 118, 96, hex("#4c2a18"), 0.85);
for (let x = 70; x < W; x += 150) rect(x, 906, 118, 8, hex("#c98a4b"), 0.5);

// 4. Chopping board with green onions + knife.
poly([[238, 842], [452, 842], [470, 884], [220, 884]], hex("#d9a45f"));
for (let i = 0; i < 9; i++) ellipse(272 + (i * 23) % 130, 856 + (i * 11) % 18, 13, 8, i % 2 ? GREEN : hex("#bfe3a0"));
poly([[312, 800], [424, 838], [406, 860], [304, 828]], INK); // blade outline
poly([[318, 804], [416, 838], [402, 852], [312, 826]], hex("#eef1f5")); // blade
line(292, 834, 322, 812, 16, WOOD_D);
ring(430, 812, 44, 26, 6, GOLD, 0.6, -2.4, -0.6); // chop motion arc

// 7. Service bell, just rung — sound arcs + a fresh ticket.
ellipse(892, 830, 62, 16, INK);
poly(qbez([838, 828], [892, 756], [946, 828], 24), hex("#ffd65a"));
ellipse(874, 792, 20, 26, hex("#fff0b0"), 0.85);
rect(882, 748, 20, 18, INK); ellipse(892, 744, 15, 15, RED);
for (const r of [54, 82]) ring(892, 782, r, r * 0.8, 7, GOLD, 0.75, -2.5, -0.7);
poly([[806, 842], [862, 836], [866, 884], [810, 888]], PAPER);
line(818, 856, 852, 853, 5, INK, 0.6); line(819, 870, 846, 868, 5, INK, 0.6);

// 8. Teapot pouring into a small cup.
ellipse(714, 868, 58, 44, INK); ellipse(714, 868, 51, 38, TEAL);
ellipse(696, 852, 22, 16, hex("#3f9aa3"), 0.8);
poly([[758, 846], [806, 824], [812, 842], [762, 872]], TEAL); // spout
ring(664, 862, 26, 30, 11, TEAL_D, 1, Math.PI * 0.45, Math.PI * 1.55);
ellipse(714, 828, 17, 11, WOOD_D);
polyline(qbez([808, 838], [822, 866], [820, 892], 12), 7, hex("#c97b2d"), 0.95);
ellipse(820, 908, 34, 12, INK); ellipse(820, 904, 30, 10, CREAM);
ellipse(820, 903, 22, 7, hex("#c97b2d"));

// Foreground hero bowl, bottom centre, chopsticks lifting noodles.
bowl(478, 926, 284, hex("#274b8f"), GOLD);
line(556, 860, 648, 772, 11, WOOD_D); line(590, 876, 686, 802, 11, WOOD_D);
for (let i = 0; i < 5; i++) {
  const x = 562 + i * 13;
  polyline(qbez([x, 852 + i * 7], [x - 26, 900], [x - 8, 936], 16), 8, NOODLE);
}
steam(424, 892, 96, 13, 0.28);

// Tiny crab customer at the counter edge, ticket held high (humour beat).
ellipse(940, 952, 42, 30, INK); ellipse(940, 952, 36, 25, hex("#e4572e"));
ellipse(924, 922, 10, 13, hex("#ffffff")); ellipse(956, 922, 10, 13, hex("#ffffff"));
ellipse(924, 924, 5, 6, INK); ellipse(956, 924, 5, 6, INK);
ellipse(898, 936, 17, 13, hex("#e4572e")); ellipse(982, 936, 17, 13, hex("#e4572e"));
poly([[976, 884], [1014, 884], [1014, 932], [978, 930]], PAPER);
line(983, 900, 1007, 900, 4, INK, 0.6); line(983, 914, 1002, 914, 4, INK, 0.6);
polyline(qbez([926, 962], [940, 972], [954, 962], 10), 5, INK);

// Sparkles and broth droplets flying in the rush.
for (const [x, y, s] of [[262, 252, 15], [742, 238, 12], [120, 660, 12], [930, 660, 14], [512, 196, 13]] as const) {
  poly([[x, y - s], [x + s * 0.28, y - s * 0.28], [x + s, y], [x + s * 0.28, y + s * 0.28],
        [x, y + s], [x - s * 0.28, y + s * 0.28], [x - s, y], [x - s * 0.28, y - s * 0.28]], GOLD, 0.95);
}
for (const [x, y] of [[300, 640], [716, 640], [392, 612], [640, 606]] as const)
  ellipse(x, y, 8, 11, GOLD, 0.9);
// Warm vignette corners.
for (const [x, y] of [[0, 0], [W, 0], [0, H], [W, H]] as const)
  ellipse(x, y, 330, 330, hex("#1d0f16"), 0.28);

// ---- PNG encode (filter 0 rows, zlib deflate) ----
const crcTable = new Int32Array(256);
for (let n = 0; n < 256; n++) {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  crcTable[n] = c;
}
function crc32(data: Uint8Array): number {
  let c = 0xffffffff;
  for (const b of data) c = crcTable[(c ^ b) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}
function chunk(type: string, data: Uint8Array): Uint8Array {
  const out = new Uint8Array(12 + data.length);
  const dv = new DataView(out.buffer);
  dv.setUint32(0, data.length);
  out.set(new TextEncoder().encode(type), 4);
  out.set(data, 8);
  dv.setUint32(8 + data.length, crc32(out.subarray(4, 8 + data.length)));
  return out;
}
const ihdr = new Uint8Array(13);
{
  const dv = new DataView(ihdr.buffer);
  dv.setUint32(0, W); dv.setUint32(4, H);
  ihdr[8] = 8; ihdr[9] = 6; // 8-bit RGBA
}
const raw = new Uint8Array(H * (1 + W * 4));
for (let y = 0; y < H; y++) raw.set(buf.subarray(y * W * 4, (y + 1) * W * 4), y * (1 + W * 4) + 1);
const png = Buffer.concat([
  Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
  chunk("IHDR", ihdr),
  chunk("IDAT", deflateSync(raw, { level: 9 })),
  chunk("IEND", new Uint8Array(0)),
]);
mkdirSync("/output", { recursive: true });
writeFileSync("/output/entry.png", png);
console.log(`wrote /output/entry.png ${W}x${H} ${png.length} bytes`);
