// ============================================================================
// Sacred geometry atlas art for Impulse Tato.
// Ancient desert-temple language: sandstone idols, obsidian constructs,
// hexagrams, 8-point Islamic stars, sun disks, and glowing carved runes.
// Drawn once into a high-resolution atlas. Coordinates scale with `size`.
// ============================================================================

const OBSIDIAN = '#140e0c';
const STONE = '#c4a074';
const STONE_DEEP = '#8c5a3c';
const TERRACOTTA = '#c4653a';
const TURQUOISE = '#2ec4b6';
const TURQUOISE_DEEP = '#146e68';
const MOLTEN = '#ff7a2f';
const GOLD = '#e8c27a';
const SAND = '#f3e2c4';
const INK = '#1a100c';

export const SACRED_CELL = 192;
export const SACRED_CELL_LARGE = 384;

function hashStr(str: string): number {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return h >>> 0;
}

function starPath(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  points: number,
  outer: number,
  inner: number,
  rot = -Math.PI / 2,
): void {
  ctx.beginPath();
  const n = Math.max(3, points) * 2;
  for (let i = 0; i < n; i++) {
    const r = i % 2 === 0 ? outer : inner;
    const a = rot + (i * Math.PI) / points;
    const x = cx + Math.cos(a) * r;
    const y = cy + Math.sin(a) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
}

function polygonPath(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  sides: number,
  r: number,
  rot: number,
): void {
  ctx.beginPath();
  for (let i = 0; i < sides; i++) {
    const a = rot + (i * Math.PI * 2) / sides;
    const x = cx + Math.cos(a) * r;
    const y = cy + Math.sin(a) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
}

function hexagramPath(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number): void {
  ctx.beginPath();
  for (let t = 0; t < 2; t++) {
    const rot = -Math.PI / 2 + t * Math.PI;
    for (let i = 0; i < 3; i++) {
      const a = rot + (i * Math.PI * 2) / 3;
      const x = cx + Math.cos(a) * r;
      const y = cy + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
  }
}

function fillStroke(
  ctx: CanvasRenderingContext2D,
  fill: string | CanvasGradient,
  stroke: string,
  width: number,
): void {
  ctx.fillStyle = fill;
  ctx.fill();
  if (width > 0) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = width;
    ctx.stroke();
  }
}

function radial(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  inner: string,
  outer: string,
): CanvasGradient {
  const g = ctx.createRadialGradient(cx - r * 0.25, cy - r * 0.3, r * 0.1, cx, cy, r);
  g.addColorStop(0, inner);
  g.addColorStop(1, outer);
  return g;
}

type ZoneKey = 'sand' | 'abyss' | 'jungle';

function zoneOf(id: string): ZoneKey {
  if (id.includes('abyss')) return 'abyss';
  if (id.includes('jungle')) return 'jungle';
  return 'sand';
}

function drawSunDisk(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  rays: number,
  disk: string,
  ray: string,
): void {
  ctx.save();
  ctx.fillStyle = ray;
  ctx.strokeStyle = INK;
  ctx.lineWidth = Math.max(1.25, r * 0.06);
  ctx.lineJoin = 'round';
  for (let i = 0; i < rays; i++) {
    const a = -Math.PI / 2 + (i * Math.PI * 2) / rays;
    const x0 = cx + Math.cos(a) * r * 0.72;
    const y0 = cy + Math.sin(a) * r * 0.72;
    const x1 = cx + Math.cos(a) * r * 1.35;
    const y1 = cy + Math.sin(a) * r * 1.35;
    const px = Math.cos(a + Math.PI / 2) * r * 0.1;
    const py = Math.sin(a + Math.PI / 2) * r * 0.1;
    ctx.beginPath();
    ctx.moveTo(x0 + px, y0 + py);
    ctx.lineTo(x1, y1);
    ctx.lineTo(x0 - px, y0 - py);
    ctx.closePath();
    ctx.fill();
  }
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  fillStroke(ctx, disk, INK, Math.max(1.5, r * 0.08));
  ctx.beginPath();
  ctx.arc(cx, cy, r * 0.62, 0, Math.PI * 2);
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = Math.max(1.2, r * 0.06);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(cx, cy, r * 0.28, 0, Math.PI * 2);
  ctx.fillStyle = MOLTEN;
  ctx.fill();
  ctx.restore();
}

function drawEightStar(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  fill: string,
  stroke: string,
  width: number,
): void {
  ctx.save();
  ctx.lineJoin = 'round';
  polygonPath(ctx, cx, cy, 4, r, Math.PI / 4);
  fillStroke(ctx, fill, stroke, width);
  polygonPath(ctx, cx, cy, 4, r, 0);
  fillStroke(ctx, fill, stroke, width);
  ctx.beginPath();
  ctx.arc(cx, cy, r * 0.28, 0, Math.PI * 2);
  ctx.fillStyle = GOLD;
  ctx.fill();
  ctx.restore();
}

function drawTile(ctx: CanvasRenderingContext2D, id: string, size: number): void {
  const zone = zoneOf(id);
  const variant = hashStr(id) % 4;
  const stone = zone === 'abyss' ? '#1b2428' : zone === 'jungle' ? '#3e4a32' : '#c4a074';
  const stoneDark = zone === 'abyss' ? '#101618' : zone === 'jungle' ? '#2a3324' : '#8d6244';
  const inlay = zone === 'abyss' ? TURQUOISE : zone === 'jungle' ? '#d7e27a' : TERRACOTTA;
  const line = zone === 'abyss' ? '#2ec4b6' : zone === 'jungle' ? '#e8c27a' : '#6b3a28';

  const g = ctx.createLinearGradient(0, 0, size, size);
  g.addColorStop(0, stone);
  g.addColorStop(1, stoneDark);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);

  ctx.save();
  ctx.strokeStyle = line;
  ctx.globalAlpha = zone === 'abyss' ? 0.55 : 0.4;
  ctx.lineWidth = Math.max(2, size * 0.012);
  ctx.beginPath();
  ctx.moveTo(0, size / 2);
  ctx.lineTo(size, size / 2);
  ctx.moveTo(size / 2, 0);
  ctx.lineTo(size / 2, size);
  ctx.moveTo(0, 0);
  ctx.lineTo(size, size);
  ctx.moveTo(size, 0);
  ctx.lineTo(0, size);
  ctx.stroke();
  ctx.restore();

  const corners: Array<[number, number]> = [
    [0, 0],
    [size, 0],
    [0, size],
    [size, size],
  ];
  for (const [x, y] of corners) {
    drawEightStar(ctx, x, y, size * 0.2, inlay, INK, Math.max(1.5, size * 0.01));
  }
  starPath(ctx, size / 2, 0, 4, size * 0.08, size * 0.035, 0);
  fillStroke(ctx, GOLD, INK, 1.2);
  starPath(ctx, size / 2, size, 4, size * 0.08, size * 0.035, 0);
  fillStroke(ctx, GOLD, INK, 1.2);
  starPath(ctx, 0, size / 2, 4, size * 0.08, size * 0.035, Math.PI / 2);
  fillStroke(ctx, GOLD, INK, 1.2);
  starPath(ctx, size, size / 2, 4, size * 0.08, size * 0.035, Math.PI / 2);
  fillStroke(ctx, GOLD, INK, 1.2);

  const med = size * 0.22;
  if (variant === 0) {
    drawSunDisk(ctx, size / 2, size / 2, med * 0.72, 12, zone === 'abyss' ? '#12343a' : '#e7c48a', MOLTEN);
  } else if (variant === 1) {
    hexagramPath(ctx, size / 2, size / 2, med);
    fillStroke(ctx, inlay, INK, Math.max(2, size * 0.012));
    ctx.beginPath();
    ctx.arc(size / 2, size / 2, med * 0.28, 0, Math.PI * 2);
    ctx.fillStyle = GOLD;
    ctx.fill();
  } else if (variant === 2) {
    drawEightStar(ctx, size / 2, size / 2, med, GOLD, INK, Math.max(2, size * 0.012));
  } else {
    ctx.beginPath();
    ctx.arc(size / 2, size / 2, med, 0, Math.PI * 2);
    fillStroke(ctx, zone === 'abyss' ? '#0e2c30' : '#a34b2c', INK, Math.max(2, size * 0.014));
    drawEightStar(ctx, size / 2, size / 2, med * 0.62, TURQUOISE, INK, 1.5);
  }

  ctx.strokeStyle = zone === 'abyss' ? 'rgba(46,196,182,0.35)' : 'rgba(26,16,12,0.35)';
  ctx.lineWidth = Math.max(3, size * 0.02);
  ctx.strokeRect(size * 0.04, size * 0.04, size * 0.92, size * 0.92);
}

function drawHeaddress(
  ctx: CanvasRenderingContext2D,
  cx: number,
  crownY: number,
  s: number,
  kind: number,
  accent: string,
): void {
  ctx.save();
  ctx.lineJoin = 'round';
  ctx.lineWidth = Math.max(2, s * 0.012);
  ctx.strokeStyle = INK;
  if (kind === 0) {
    drawSunDisk(ctx, cx, crownY - s * 0.02, s * 0.16, 10, accent, MOLTEN);
  } else if (kind === 1) {
    ctx.fillStyle = accent;
    ctx.beginPath();
    ctx.moveTo(cx - s * 0.28, crownY + s * 0.08);
    ctx.lineTo(cx - s * 0.34, crownY + s * 0.42);
    ctx.lineTo(cx - s * 0.16, crownY + s * 0.08);
    ctx.lineTo(cx, crownY - s * 0.22);
    ctx.lineTo(cx + s * 0.16, crownY + s * 0.08);
    ctx.lineTo(cx + s * 0.34, crownY + s * 0.42);
    ctx.lineTo(cx + s * 0.28, crownY + s * 0.08);
    ctx.closePath();
    fillStroke(ctx, accent, INK, ctx.lineWidth);
    ctx.fillStyle = GOLD;
    for (let i = -1; i <= 1; i++) {
      ctx.fillRect(cx + i * s * 0.1 - s * 0.015, crownY - s * 0.08, s * 0.03, s * 0.22);
    }
  } else if (kind === 2) {
    ctx.fillStyle = accent;
    for (let i = -3; i <= 3; i++) {
      const spread = i * s * 0.055;
      ctx.beginPath();
      ctx.moveTo(cx + spread * 0.3, crownY + s * 0.02);
      ctx.lineTo(cx + spread, crownY - s * 0.28 - Math.abs(i) * s * 0.01);
      ctx.lineTo(cx + spread * 0.3 + s * 0.03, crownY + s * 0.02);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
  } else if (kind === 3) {
    ctx.fillStyle = OBSIDIAN;
    ctx.beginPath();
    ctx.moveTo(cx - s * 0.2, crownY + s * 0.04);
    ctx.quadraticCurveTo(cx - s * 0.42, crownY - s * 0.28, cx - s * 0.08, crownY - s * 0.02);
    ctx.quadraticCurveTo(cx, crownY - s * 0.16, cx + s * 0.08, crownY - s * 0.02);
    ctx.quadraticCurveTo(cx + s * 0.42, crownY - s * 0.28, cx + s * 0.2, crownY + s * 0.04);
    ctx.closePath();
    fillStroke(ctx, OBSIDIAN, GOLD, 2);
  } else if (kind === 4) {
    drawEightStar(ctx, cx, crownY - s * 0.08, s * 0.16, GOLD, INK, 2);
  } else if (kind === 5) {
    ctx.fillStyle = accent;
    ctx.beginPath();
    ctx.moveTo(cx - s * 0.26, crownY + s * 0.08);
    ctx.lineTo(cx - s * 0.16, crownY - s * 0.16);
    ctx.lineTo(cx, crownY - s * 0.02);
    ctx.lineTo(cx + s * 0.16, crownY - s * 0.16);
    ctx.lineTo(cx + s * 0.26, crownY + s * 0.08);
    ctx.closePath();
    fillStroke(ctx, accent, INK, 2);
    drawSunDisk(ctx, cx, crownY - s * 0.01, s * 0.06, 8, MOLTEN, GOLD);
  } else if (kind === 6) {
    ctx.fillStyle = '#d7b48a';
    for (const dir of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(cx + dir * s * 0.12, crownY + s * 0.02);
      ctx.lineTo(cx + dir * s * 0.28, crownY - s * 0.2);
      ctx.lineTo(cx + dir * s * 0.05, crownY - s * 0.02);
      ctx.closePath();
      fillStroke(ctx, '#1c140f', INK, 2);
    }
    ctx.beginPath();
    ctx.arc(cx, crownY + s * 0.02, s * 0.07, 0, Math.PI * 2);
    ctx.fillStyle = TURQUOISE;
    ctx.fill();
  } else {
    ctx.fillStyle = accent;
    ctx.beginPath();
    ctx.moveTo(cx - s * 0.22, crownY + s * 0.1);
    ctx.lineTo(cx - s * 0.16, crownY - s * 0.02);
    ctx.lineTo(cx - s * 0.06, crownY + s * 0.02);
    ctx.lineTo(cx, crownY - s * 0.2);
    ctx.lineTo(cx + s * 0.06, crownY + s * 0.02);
    ctx.lineTo(cx + s * 0.16, crownY - s * 0.02);
    ctx.lineTo(cx + s * 0.22, crownY + s * 0.1);
    ctx.closePath();
    fillStroke(ctx, accent, INK, 2);
  }
  ctx.restore();
}

function drawIdol(
  ctx: CanvasRenderingContext2D,
  id: string,
  size: number,
  hostile: boolean,
): void {
  const key = id.startsWith('char_') ? id.slice(5) : id === 'player_legs' ? 'legs' : 'well_rounded';
  const h = hashStr(key);
  const s = size;
  const cx = s * 0.5;
  const bodyY = s * (hostile ? 0.56 : 0.58);
  const accent = hostile ? ['#ff7a2f', '#2ec4b6', '#e8c27a', '#c4653a'][h % 4] : ['#e07a45', '#2ec4b6', '#e8c27a', '#d7b48a'][h % 4];
  const skinInner = hostile ? '#3a2a24' : '#f0d2a4';
  const skinOuter = hostile ? '#1a100e' : '#a8683e';

  if (id === 'player_legs') {
    ctx.fillStyle = radial(ctx, cx, s * 0.62, s * 0.3, '#e7c9a0', STONE_DEEP);
    ctx.beginPath();
    ctx.ellipse(cx, s * 0.62, s * 0.22, s * 0.28, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    ctx.stroke();
    drawEightStar(ctx, cx, s * 0.58, s * 0.1, TURQUOISE, INK, 2);
    return;
  }

  ctx.save();
  ctx.fillStyle = 'rgba(16,10,8,0.45)';
  ctx.beginPath();
  ctx.ellipse(cx, s * 0.84, s * 0.26, s * 0.07, 0, 0, Math.PI * 2);
  ctx.fill();

  const bodyR = s * (0.26 + (h % 5) * 0.012);
  ctx.beginPath();
  ctx.ellipse(cx, bodyY, bodyR * (0.92 + (h % 3) * 0.04), bodyR * 1.15, 0, 0, Math.PI * 2);
  ctx.fillStyle = radial(ctx, cx, bodyY, bodyR * 1.3, skinInner, skinOuter);
  ctx.fill();
  ctx.lineWidth = Math.max(2.5, s * 0.018);
  ctx.strokeStyle = INK;
  ctx.stroke();

  ctx.beginPath();
  ctx.ellipse(cx, bodyY, bodyR * 0.72, bodyR * 0.9, 0, 0, Math.PI * 2);
  ctx.strokeStyle = hostile ? 'rgba(255,122,47,0.55)' : 'rgba(232,194,122,0.7)';
  ctx.lineWidth = Math.max(1.5, s * 0.012);
  ctx.stroke();

  if (h % 2 === 0) {
    hexagramPath(ctx, cx, bodyY + s * 0.06, s * 0.09);
    fillStroke(ctx, accent, INK, 1.6);
  } else {
    drawEightStar(ctx, cx, bodyY + s * 0.05, s * 0.09, accent, INK, 1.5);
  }

  drawHeaddress(ctx, cx, bodyY - bodyR * 0.95, s, h % 8, accent);

  const eyeY = bodyY - s * 0.06;
  const eyeDX = s * 0.075;
  for (const dir of [-1, 1]) {
    polygonPath(ctx, cx + dir * eyeDX, eyeY, 6, s * 0.045, Math.PI / 6);
    ctx.fillStyle = OBSIDIAN;
    ctx.fill();
    ctx.strokeStyle = GOLD;
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.shadowColor = TURQUOISE;
    ctx.shadowBlur = s * 0.04;
    ctx.beginPath();
    ctx.arc(cx + dir * eyeDX, eyeY, s * 0.018, 0, Math.PI * 2);
    ctx.fillStyle = TURQUOISE;
    ctx.fill();
    ctx.shadowBlur = 0;
  }

  ctx.strokeStyle = hostile ? MOLTEN : '#6b3a28';
  ctx.lineWidth = Math.max(2, s * 0.016);
  ctx.lineCap = 'round';
  ctx.beginPath();
  const mouth = h % 3;
  if (mouth === 0) {
    ctx.arc(cx, bodyY + s * 0.06, s * 0.05, 0.15 * Math.PI, 0.85 * Math.PI);
  } else if (mouth === 1) {
    ctx.moveTo(cx - s * 0.05, bodyY + s * 0.08);
    ctx.lineTo(cx + s * 0.05, bodyY + s * 0.08);
  } else {
    ctx.moveTo(cx - s * 0.045, bodyY + s * 0.1);
    ctx.lineTo(cx, bodyY + s * 0.06);
    ctx.lineTo(cx + s * 0.045, bodyY + s * 0.1);
  }
  ctx.stroke();

  if (!hostile) {
    ctx.strokeStyle = GOLD;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, bodyY + s * 0.16, s * 0.16, Math.PI * 1.15, Math.PI * 1.85);
    ctx.stroke();
  } else {
    ctx.strokeStyle = MOLTEN;
    ctx.shadowColor = MOLTEN;
    ctx.shadowBlur = s * 0.05;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx - s * 0.12, bodyY + s * 0.02);
    ctx.lineTo(cx - s * 0.02, bodyY + s * 0.1);
    ctx.lineTo(cx - s * 0.08, bodyY + s * 0.2);
    ctx.moveTo(cx + s * 0.1, bodyY);
    ctx.lineTo(cx + s * 0.02, bodyY + s * 0.12);
    ctx.lineTo(cx + s * 0.12, bodyY + s * 0.2);
    ctx.stroke();
    ctx.shadowBlur = 0;
  }

  if (key.includes('fly') || key.includes('scarab') || id.includes('fly')) {
    ctx.fillStyle = accent;
    for (const dir of [-1, 1]) {
      ctx.beginPath();
      ctx.ellipse(cx + dir * s * 0.32, bodyY, s * 0.14, s * 0.06, dir * -0.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = INK;
      ctx.stroke();
    }
  }
  ctx.restore();
}

function drawWeapon(ctx: CanvasRenderingContext2D, id: string, size: number): void {
  const key = id.replace(/^weapon_(?:icon_)?/, '');
  const h = hashStr(key);
  const cx = size * 0.5;
  const cy = size * 0.5;
  const ranged = /pistol|gun|rifle|smg|shotgun|minigun|launcher|rail|taser|repeater|sling|bow|crossbow|blower|flute|wand|scepter|shuriken|boomerang|icicle/.test(
    key,
  );
  const accent = ['#2ec4b6', '#ff7a2f', '#e8c27a', '#c4653a'][h % 4];

  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(-0.55);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.strokeStyle = INK;
  ctx.lineWidth = Math.max(2.5, size * 0.02);

  ctx.fillStyle = '#4a3024';
  roundGrip(ctx, -size * 0.28, -size * 0.06, size * 0.22, size * 0.14);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = GOLD;
  ctx.fillRect(-size * 0.2, -size * 0.02, size * 0.08, size * 0.04);

  if (ranged) {
    ctx.fillStyle = radial(ctx, size * 0.05, 0, size * 0.4, '#efe0c4', '#6e4630');
    roundGrip(ctx, -size * 0.12, -size * 0.045, size * 0.5, size * 0.09);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = accent;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-size * 0.02, 0);
    ctx.lineTo(size * 0.28, 0);
    ctx.stroke();
    drawSunDisk(ctx, size * 0.34, 0, size * 0.07, 8, MOLTEN, GOLD);
  } else if (/staff|wand|scepter|torch|flute|shovel|spear|lance|stick|plank/.test(key)) {
    ctx.strokeStyle = GOLD;
    ctx.lineWidth = size * 0.035;
    ctx.beginPath();
    ctx.moveTo(-size * 0.3, size * 0.02);
    ctx.lineTo(size * 0.22, -size * 0.02);
    ctx.stroke();
    drawSunDisk(ctx, size * 0.28, -size * 0.04, size * 0.1, 12, accent, MOLTEN);
  } else {
    ctx.beginPath();
    ctx.moveTo(-size * 0.08, -size * 0.04);
    ctx.lineTo(size * 0.36, -size * 0.02);
    ctx.lineTo(size * 0.3, size * 0.05);
    ctx.lineTo(-size * 0.06, size * 0.05);
    ctx.closePath();
    fillStroke(ctx, '#241812', INK, 2.5);
    ctx.strokeStyle = accent;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(size * 0.28, 0.01 * size);
    ctx.stroke();
    starPath(ctx, size * 0.18, 0, 4, size * 0.045, size * 0.02);
    ctx.fillStyle = GOLD;
    ctx.fill();
  }
  ctx.restore();
}

function roundGrip(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
): void {
  const r = Math.min(h / 2, 8);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawEnemy(ctx: CanvasRenderingContext2D, id: string, size: number): void {
  const key = id.replace(/^enemy_/, '');
  drawIdol(ctx, `char_${key}`, size, true);
  const h = hashStr(key);
  const cx = size * 0.5;
  const cy = size * 0.42;
  if (/predator|invoker|colossus|boss/.test(key)) {
    drawSunDisk(ctx, cx, cy - size * 0.02, size * 0.2, 16, '#3a2018', MOLTEN);
    ctx.strokeStyle = GOLD;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(cx, size * 0.56, size * 0.34, 0, Math.PI * 2);
    ctx.stroke();
  } else if (/charger|rhino|bruiser|butcher|mantis/.test(key)) {
    ctx.fillStyle = OBSIDIAN;
    ctx.beginPath();
    ctx.moveTo(cx - size * 0.05, cy);
    ctx.lineTo(cx + size * 0.34, cy + size * 0.04);
    ctx.lineTo(cx - size * 0.02, cy + size * 0.1);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = GOLD;
    ctx.stroke();
  } else if (/spitter|spawner|junkie/.test(key)) {
    ctx.beginPath();
    ctx.arc(cx, cy + size * 0.08, size * 0.06, 0, Math.PI * 2);
    ctx.fillStyle = MOLTEN;
    ctx.shadowColor = MOLTEN;
    ctx.shadowBlur = 8;
    ctx.fill();
    ctx.shadowBlur = 0;
  }
  if (h % 3 === 0) {
    ctx.strokeStyle = TURQUOISE;
    ctx.globalAlpha = 0.85;
    ctx.lineWidth = 2;
    hexagramPath(ctx, cx, size * 0.7, size * 0.08);
    ctx.stroke();
    ctx.globalAlpha = 1;
  }
}

function drawProjectile(ctx: CanvasRenderingContext2D, id: string, size: number): void {
  const cx = size / 2;
  const cy = size / 2;
  const enemy = id.includes('enemy');
  const hot = /flame|fire|rocket|nuclear|molotov|grenade/.test(id);
  const cold = /icicle|taser|laser|rail|lightning/.test(id);
  const disk = enemy ? '#ff5a2a' : hot ? MOLTEN : cold ? TURQUOISE : GOLD;
  const ray = enemy ? '#ffd0a4' : hot ? '#ffd7a1' : cold ? '#d8fffb' : SAND;
  if (/shuriken|saw|boomerang/.test(id)) {
    drawEightStar(ctx, cx, cy, size * 0.32, disk, INK, 3);
    return;
  }
  drawSunDisk(ctx, cx, cy, size * 0.22, enemy ? 8 : 10, disk, ray);
  if (enemy) {
    ctx.strokeStyle = '#ffd7a1';
    ctx.lineWidth = 2;
    hexagramPath(ctx, cx, cy, size * 0.12);
    ctx.stroke();
  }
}

function drawSeal(ctx: CanvasRenderingContext2D, id: string, size: number): void {
  const h = hashStr(id);
  const cx = size / 2;
  const cy = size / 2;
  ctx.beginPath();
  ctx.arc(cx, cy, size * 0.4, 0, Math.PI * 2);
  fillStroke(ctx, radial(ctx, cx, cy, size * 0.4, '#f3e2c4', '#a8683e'), INK, 3);
  ctx.beginPath();
  ctx.arc(cx, cy, size * 0.32, 0, Math.PI * 2);
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 2;
  ctx.stroke();
  const kind = h % 4;
  if (kind === 0) drawSunDisk(ctx, cx, cy, size * 0.16, 12, MOLTEN, GOLD);
  else if (kind === 1) {
    hexagramPath(ctx, cx, cy, size * 0.2);
    fillStroke(ctx, TURQUOISE, INK, 2);
  } else if (kind === 2) drawEightStar(ctx, cx, cy, size * 0.2, TERRACOTTA, INK, 2);
  else {
    starPath(ctx, cx, cy, 6, size * 0.2, size * 0.09);
    fillStroke(ctx, GOLD, INK, 2);
  }
}

function drawProp(ctx: CanvasRenderingContext2D, id: string, size: number): void {
  const cx = size / 2;
  const cy = size / 2;
  if (id.startsWith('tree')) {
    ctx.fillStyle = '#5c4632';
    ctx.fillRect(cx - size * 0.06, cy, size * 0.12, size * 0.32);
    drawSunDisk(ctx, cx, cy - size * 0.02, size * 0.22, 14, id.includes('jungle') ? '#3e6a48' : '#c4653a', GOLD);
    hexagramPath(ctx, cx, cy - size * 0.02, size * 0.1);
    ctx.strokeStyle = TURQUOISE;
    ctx.lineWidth = 2;
    ctx.stroke();
    return;
  }
  if (id.startsWith('structure')) {
    ctx.fillStyle = radial(ctx, cx, cy, size * 0.4, '#d7b48a', '#4a3024');
    polygonPath(ctx, cx, cy, 6, size * 0.32, Math.PI / 6);
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    ctx.stroke();
    drawSunDisk(ctx, cx, cy, size * 0.12, 8, id.includes('medical') ? TURQUOISE : MOLTEN, GOLD);
    return;
  }
  if (id.startsWith('material')) {
    polygonPath(ctx, cx, cy, 6, size * 0.28, Math.PI / 6);
    fillStroke(ctx, radial(ctx, cx, cy, size * 0.3, '#ffe1a8', TERRACOTTA), INK, 3);
    ctx.strokeStyle = GOLD;
    ctx.lineWidth = 2;
    hexagramPath(ctx, cx, cy, size * 0.12);
    ctx.stroke();
    return;
  }
  if (id.includes('fruit')) {
    ctx.beginPath();
    ctx.arc(cx, cy, size * 0.22, 0, Math.PI * 2);
    fillStroke(ctx, '#e07a45', INK, 3);
    drawSunDisk(ctx, cx, cy - size * 0.02, size * 0.08, 8, GOLD, MOLTEN);
    return;
  }
  if (id.includes('crate')) {
    const leg = id.includes('legend');
    ctx.fillStyle = leg ? '#3a2018' : '#8c5a3c';
    ctx.fillRect(size * 0.18, size * 0.22, size * 0.64, size * 0.56);
    ctx.strokeStyle = GOLD;
    ctx.lineWidth = 3;
    ctx.strokeRect(size * 0.18, size * 0.22, size * 0.64, size * 0.56);
    if (leg) drawSunDisk(ctx, cx, cy, size * 0.14, 12, MOLTEN, GOLD);
    else drawEightStar(ctx, cx, cy, size * 0.16, TURQUOISE, INK, 2);
    return;
  }
  drawSeal(ctx, id, size);
}

function drawVfx(ctx: CanvasRenderingContext2D, id: string, size: number): void {
  const cx = size / 2;
  const cy = size / 2;
  if (id === 'vfx_white') {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, size, size);
    return;
  }
  if (id === 'vfx_shadow') {
    const g = ctx.createRadialGradient(cx, cy, size * 0.05, cx, cy, size * 0.48);
    g.addColorStop(0, 'rgba(12,8,6,0.65)');
    g.addColorStop(1, 'rgba(12,8,6,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(cx, cy, size * 0.46, size * 0.28, 0, 0, Math.PI * 2);
    ctx.fill();
    return;
  }
  if (id === 'vfx_circle') {
    const g = ctx.createRadialGradient(cx, cy, size * 0.05, cx, cy, size * 0.48);
    g.addColorStop(0, 'rgba(255,255,255,0.95)');
    g.addColorStop(0.45, 'rgba(255,255,255,0.35)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(cx, cy, size * 0.48, 0, Math.PI * 2);
    ctx.fill();
    return;
  }
  if (id === 'vfx_ring' || id === 'ui_crosshair' || id === 'ui_manual_cursor') {
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = Math.max(3, size * 0.045);
    ctx.beginPath();
    ctx.arc(cx, cy, size * 0.32, 0, Math.PI * 2);
    ctx.stroke();
    hexagramPath(ctx, cx, cy, size * 0.18);
    ctx.lineWidth = Math.max(2, size * 0.03);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx, cy, size * 0.045, 0, Math.PI * 2);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    return;
  }
  if (id === 'vfx_spark') {
    starPath(ctx, cx, cy, 4, size * 0.42, size * 0.12);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    return;
  }
  if (id === 'vfx_spawn_x' || id === 'spawn_telegraph') {
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = Math.max(4, size * 0.06);
    ctx.lineCap = 'round';
    hexagramPath(ctx, cx, cy, size * 0.32);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx, cy, size * 0.08, 0, Math.PI * 2);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    return;
  }
  if (id === 'vfx_slash') {
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = Math.max(6, size * 0.07);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(cx, cy, size * 0.34, Math.PI * 0.85, Math.PI * 1.7);
    ctx.stroke();
    starPath(ctx, cx + size * 0.18, cy - size * 0.08, 4, size * 0.12, size * 0.04);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    return;
  }
  if (id === 'vfx_explosion') {
    drawSunDisk(ctx, cx, cy, size * 0.22, 16, '#ffffff', '#ffffff');
    hexagramPath(ctx, cx, cy, size * 0.28);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3;
    ctx.stroke();
    return;
  }
  if (id === 'vfx_splat' || id === 'vfx_scorch' || id === 'vfx_crater') {
    ctx.fillStyle = '#ffffff';
    starPath(ctx, cx, cy, id === 'vfx_crater' ? 8 : 6, size * 0.36, size * 0.16);
    ctx.fill();
    ctx.globalAlpha = 0.7;
    ctx.beginPath();
    ctx.arc(cx, cy, size * (id === 'vfx_splat' ? 0.12 : 0.16), 0, Math.PI * 2);
    ctx.fill();
    return;
  }
  if (id.startsWith('ui_')) {
    ctx.strokeStyle = '#ffffff';
    ctx.fillStyle = '#ffffff';
    ctx.lineWidth = 3;
    if (id.includes('boss')) drawSunDisk(ctx, cx, cy, size * 0.24, 12, '#ffffff', '#ffffff');
    else if (id.includes('elite')) drawEightStar(ctx, cx, cy, size * 0.28, '#ffffff', '#ffffff', 2);
    else if (id.includes('horde')) {
      hexagramPath(ctx, cx, cy, size * 0.28);
      ctx.stroke();
    } else {
      starPath(ctx, cx, cy, 4, size * 0.3, size * 0.1);
      ctx.fill();
    }
    return;
  }
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(cx, cy, size * 0.2, 0, Math.PI * 2);
  ctx.fill();
}

export function drawSacredSprite(ctx: CanvasRenderingContext2D, id: string, size: number): void {
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  if (id.startsWith('vfx_') || id.startsWith('ui_') || id === 'spawn_telegraph') {
    drawVfx(ctx, id, size);
  } else if (id.startsWith('tile_')) {
    drawTile(ctx, id, size);
  } else if (id === 'player_body' || id === 'player_legs' || id.startsWith('char_')) {
    drawIdol(ctx, id, size, false);
  } else if (id.startsWith('weapon_')) {
    drawWeapon(ctx, id, size);
  } else if (id.startsWith('enemy_')) {
    drawEnemy(ctx, id, size);
  } else if (id.startsWith('proj_')) {
    drawProjectile(ctx, id, size);
  } else if (id.startsWith('item_') || id.startsWith('upgrade_')) {
    drawSeal(ctx, id, size);
  } else {
    drawProp(ctx, id, size);
  }
}
