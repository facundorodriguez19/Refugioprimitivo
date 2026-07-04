const fs = require("fs");
const path = require("path");

const root = path.resolve(__dirname, "..");
const outDir = path.join(root, "docs", "figma", "v2");
const publicDir = path.join(root, "public", "oraculo");

const W = 1440;
const H = 1024;
const GAP = 120;
const PAD = 80;
const BOARD_W = PAD * 2 + W * 2 + GAP;
const BOARD_H = PAD * 2 + H * 3 + GAP * 2;

const colors = {
  ink: "#050807",
  ink2: "#09110f",
  panel: "#0f1714",
  panel2: "#151e1a",
  line: "#38443a",
  lineGold: "#7c663e",
  text: "#f6ead1",
  muted: "#a9b8aa",
  faint: "#667268",
  gold: "#e4bd6a",
  mint: "#54d6b2",
  cyan: "#46bfe3",
  leaf: "#6db978",
  ember: "#e86f55",
  red: "#d84f4d",
  blue: "#7aa7e0",
};

const assets = {
  emblem: "rp-server-emblem-round.webp",
  wordmark: "refugio-primitivo-wordmark-transparent.webp",
  hero: "refugio-primitivo-hero.webp",
  page: "rp-page-backdrop.webp",
  storm: "rp-storm-backdrop.webp",
  stormRex: "rp-storm-rex.webp",
  map: "rp-island-map.webp",
  water: "rp-island-water.webp",
  garage: "rp-garage-night.webp",
  outpost: "rp-jungle-outpost.webp",
  raptorPack: "rp-raptor-pack.webp",
  battle: "rp-battle-runner.webp",
  goldRunner: "rp-gold-runner.webp",
  ranking: "rp-coin-ranking.webp",
  stegoSunset: "rp-stego-sunset.webp",
  refucoin: "refucoin.webp",
  rex: "rex.webp",
  carno: "carnotaurus.webp",
  deino: "deinosuchus.webp",
  trike: "Triceraptops.webp",
  omni: "omni.webp",
  stego: "Stegosaurus.webp",
  allo: "allosaurus.gif",
  pachy: "Pachy.webp",
  ptera: "pteranodon.webp",
  dilo: "dilo.webp",
};

const mimeByExt = {
  ".webp": "image/webp",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".gif": "image/gif",
};

function dataUri(file) {
  const full = path.join(publicDir, file);
  const ext = path.extname(file).toLowerCase();
  const mime = mimeByExt[ext] || "application/octet-stream";
  const body = fs.readFileSync(full).toString("base64");
  return `data:${mime};base64,${body}`;
}

const A = Object.fromEntries(Object.entries(assets).map(([key, file]) => [key, dataUri(file)]));

function esc(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

let clipIndex = 0;
const defs = [];

function clip(x, y, w, h, r = 0) {
  const id = `clip-${++clipIndex}`;
  defs.push(`<clipPath id="${id}" clipPathUnits="userSpaceOnUse"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" ry="${r}"/></clipPath>`);
  return id;
}

function image(href, x, y, w, h, opts = {}) {
  const id = opts.clip === false ? "" : clip(x, y, w, h, opts.r ?? 0);
  const opacity = opts.opacity == null ? "" : ` opacity="${opts.opacity}"`;
  const ratio = opts.ratio || "xMidYMid slice";
  const extra = id ? ` clip-path="url(#${id})"` : "";
  return `<image href="${href}" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="${ratio}"${opacity}${extra}/>`;
}

function rect(x, y, w, h, fill, stroke = "none", r = 0, extra = "") {
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" ry="${r}" fill="${fill}" stroke="${stroke}" ${extra}/>`;
}

function line(x1, y1, x2, y2, stroke = colors.line, width = 1, extra = "") {
  return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${stroke}" stroke-width="${width}" ${extra}/>`;
}

function circle(cx, cy, r, fill, stroke = "none", extra = "") {
  return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}" stroke="${stroke}" ${extra}/>`;
}

function text(value, x, y, cls, opts = {}) {
  const anchor = opts.anchor ? ` text-anchor="${opts.anchor}"` : "";
  const fill = opts.fill ? ` fill="${opts.fill}"` : "";
  const weight = opts.weight ? ` font-weight="${opts.weight}"` : "";
  return `<text x="${x}" y="${y}" class="${cls}"${anchor}${fill}${weight}>${esc(value)}</text>`;
}

function multiline(lines, x, y, cls, lh = 24, opts = {}) {
  return lines.map((value, index) => text(value, x, y + index * lh, cls, opts)).join("");
}

function pill(label, x, y, w, opts = {}) {
  const fill = opts.fill || "rgba(84, 214, 178, 0.13)";
  const stroke = opts.stroke || "rgba(84, 214, 178, 0.45)";
  const cls = opts.cls || "pillText";
  return `${rect(x, y, w, 34, fill, stroke, 17)}${text(label, x + w / 2, y + 23, cls, { anchor: "middle" })}`;
}

function button(label, x, y, w, tone = "mint") {
  const isGold = tone === "gold";
  const fill = isGold ? "url(#buttonGold)" : "url(#buttonMint)";
  const stroke = isGold ? "rgba(228,189,106,.78)" : "rgba(84,214,178,.78)";
  const color = isGold ? "#161006" : "#07110d";
  return `${rect(x, y, w, 46, fill, stroke, 6, 'filter="url(#softShadow)"')}${text(label, x + w / 2, y + 30, "buttonText", { anchor: "middle", fill: color })}`;
}

function iconBox(label, x, y, active = false) {
  const fill = active ? "rgba(84, 214, 178, 0.18)" : "rgba(246, 234, 209, 0.055)";
  const stroke = active ? "rgba(84, 214, 178, 0.62)" : "rgba(246, 234, 209, 0.12)";
  const color = active ? colors.mint : colors.muted;
  return `${rect(x, y, 44, 44, fill, stroke, 8)}${text(label, x + 22, y + 28, "navIcon", { anchor: "middle", fill: color })}`;
}

function shell(x, y, title, activeLabel = "IN") {
  const sx = x + 34;
  const sy = y + 32;
  let s = "";
  s += rect(x, y, W, H, "url(#frameBg)", "rgba(228,189,106,.18)", 18, 'filter="url(#frameShadow)"');
  s += rect(sx, sy, W - 68, 76, "rgba(5, 8, 7, 0.82)", "rgba(228,189,106,.22)", 12);
  s += image(A.emblem, sx + 20, sy + 12, 52, 52, { r: 10 });
  s += image(A.wordmark, sx + 82, sy + 18, 224, 40, { clip: false, ratio: "xMinYMid meet" });
  s += pill("Mapa vivo", sx + 472, sy + 21, 112, { fill: "rgba(84,214,178,.12)" });
  s += pill("Garaje", sx + 594, sy + 21, 92, { fill: "rgba(246,234,209,.055)", stroke: "rgba(246,234,209,.16)", cls: "pillMuted" });
  s += pill("Tienda", sx + 696, sy + 21, 88, { fill: "rgba(246,234,209,.055)", stroke: "rgba(246,234,209,.16)", cls: "pillMuted" });
  s += pill("Arena", sx + 794, sy + 21, 82, { fill: "rgba(246,234,209,.055)", stroke: "rgba(246,234,209,.16)", cls: "pillMuted" });
  s += rect(sx + W - 320, sy + 18, 134, 40, "rgba(228,189,106,.12)", "rgba(228,189,106,.34)", 20);
  s += image(A.refucoin, sx + W - 308, sy + 24, 28, 28, { r: 14 });
  s += text("9.750 RC", sx + W - 270, sy + 44, "coinText");
  s += rect(sx + W - 170, sy + 18, 118, 40, "rgba(84,214,178,.11)", "rgba(84,214,178,.35)", 20);
  s += text("Steam 7983", sx + W - 111, sy + 44, "coinText", { anchor: "middle", fill: colors.text });
  s += rect(sx, sy + 96, 76, H - 160, "rgba(5, 8, 7, 0.72)", "rgba(246,234,209,.1)", 12);
  const nav = [["IN", 0], ["MP", 1], ["GA", 2], ["TI", 3], ["DU", 4], ["SK", 5], ["SO", 6]];
  nav.forEach(([label, i]) => {
    s += iconBox(label, sx + 16, sy + 118 + i * 56, label === activeLabel);
  });
  s += text(title, sx + 100, sy + 124, "screenKicker");
  return s;
}

function metric(label, value, x, y, w, color = colors.gold) {
  return `${rect(x, y, w, 92, "rgba(5,8,7,.62)", "rgba(246,234,209,.12)", 8)}${text(label, x + 18, y + 30, "metricLabel")}${text(value, x + 18, y + 68, "metricValue", { fill: color })}`;
}

function progress(x, y, w, pct, color, label) {
  const bw = Math.round(w * pct);
  return `${rect(x, y, w, 9, "rgba(246,234,209,.10)", "none", 5)}${rect(x, y, bw, 9, color, "none", 5)}${text(label, x, y - 8, "miniLabel")}`;
}

function cardHeader(tag, title, x, y) {
  return `${text(tag, x, y, "cardTag")}${text(title, x, y + 32, "cardTitle")}`;
}

function homeFrame(x, y) {
  const cx = x + 134;
  const top = y + 156;
  let s = shell(x, y, "01 / HOME Y HUB DE JUGADOR", "IN");
  s += image(A.hero, cx, top, 842, 378, { r: 12 });
  s += rect(cx, top, 842, 378, "url(#heroOverlay)", "none", 12);
  s += text("SERVIDOR SURVIVAL / THE ISLE EVRIMA", cx + 44, top + 72, "kicker");
  s += text("Refugio", cx + 42, top + 142, "heroTitle");
  s += text("Primitivo", cx + 42, top + 204, "heroTitle");
  s += multiline([
    "Mapa vivo, garaje privado, economia RefuCoins, skins",
    "y arena PvP en una sola base para la comunidad.",
  ], cx + 46, top + 248, "bodyLarge", 26);
  s += button("Explorar mapa", cx + 46, top + 300, 164, "mint");
  s += button("Entrar al garaje", cx + 222, top + 300, 174, "gold");
  s += rect(cx + 606, top + 52, 192, 244, "rgba(5,8,7,.68)", "rgba(228,189,106,.32)", 10);
  s += text("Sesion", cx + 626, top + 90, "metricLabel");
  s += image(A.emblem, cx + 626, top + 108, 58, 58, { r: 12 });
  s += text("Steam 7983", cx + 696, top + 136, "cardTitle");
  s += text("46 jugadores", cx + 626, top + 192, "bodySmall");
  s += text("Gateway / 30s refresh", cx + 626, top + 222, "bodySmall");
  s += pill("ONLINE", cx + 626, top + 248, 92);

  const gy = top + 408;
  s += metric("Jugadores", "46", cx, gy, 160, colors.mint);
  s += metric("Dinos guardados", "6", cx + 176, gy, 184, colors.gold);
  s += metric("Skins publicas", "13", cx + 376, gy, 184, colors.blue);
  s += metric("Premios diarios", "7", cx + 576, gy, 178, colors.ember);

  const qx = cx + 786;
  s += rect(qx, top, 416, 500, "rgba(5,8,7,.76)", "rgba(246,234,209,.12)", 12);
  s += cardHeader("ACTIVIDAD", "Hoy en el refugio", qx + 24, top + 36);
  const qs = [
    ["Cazador Feroz", "2/3", 0.66, colors.ember],
    ["Superviviente Nato", "45/45", 1, colors.mint],
    ["Explorador del Pantano", "0/1", 0.18, colors.blue],
    ["Guardian del Refugio", "1/1", 1, colors.gold],
  ];
  qs.forEach((item, i) => {
    const yy = top + 112 + i * 78;
    s += text(item[0], qx + 24, yy, "listTitle");
    s += text(item[1], qx + 358, yy, "listMeta", { anchor: "end" });
    s += progress(qx + 24, yy + 18, 344, item[2], item[3], "+ RefuCoins");
  });
  s += rect(qx + 24, top + 424, 172, 52, "rgba(228,189,106,.12)", "rgba(228,189,106,.28)", 8);
  s += text("Ruleta diaria", qx + 44, top + 455, "listTitle");
  s += rect(qx + 212, top + 424, 172, 52, "rgba(84,214,178,.12)", "rgba(84,214,178,.28)", 8);
  s += text("Misiones", qx + 242, top + 455, "listTitle");

  const by = y + 782;
  const cards = [
    [A.map, "Mapa vivo", "Ubicacion, capas, amigos y santuarios"],
    [A.garage, "Garaje privado", "Dinos, wallets, skins y Steam"],
    [A.battle, "Dino duelo", "Retos, apuestas y ranking PvP"],
  ];
  cards.forEach((c, i) => {
    const xx = cx + i * 404;
    s += rect(xx, by, 374, 164, "rgba(5,8,7,.70)", "rgba(246,234,209,.12)", 10);
    s += image(c[0], xx, by, 374, 164, { r: 10, opacity: 0.72 });
    s += rect(xx, by + 74, 374, 90, "rgba(5,8,7,.82)", "none", 10);
    s += text(c[1], xx + 22, by + 106, "cardTitle");
    s += text(c[2], xx + 22, by + 134, "bodySmall");
  });
  return `<g id="screen-home">${s}</g>`;
}

function mapFrame(x, y) {
  const cx = x + 134;
  const top = y + 156;
  let s = shell(x, y, "02 / MAPA VIVO Y TELEMETRIA", "MP");
  s += rect(cx, top, 876, 806, "rgba(5,8,7,.82)", "rgba(84,214,178,.20)", 12);
  s += image(A.map, cx + 18, top + 18, 840, 770, { r: 10 });
  s += image(A.water, cx + 18, top + 18, 840, 770, { r: 10, opacity: 0.26 });
  s += rect(cx + 18, top + 18, 840, 770, "rgba(4,10,8,.20)", "none", 10);
  s += `<ellipse cx="${cx + 244}" cy="${top + 438}" rx="92" ry="68" fill="rgba(84,214,178,.16)" stroke="rgba(84,214,178,.65)" stroke-width="2"/>`;
  s += `<polygon points="${cx + 502},${top + 374} ${cx + 602},${top + 342} ${cx + 654},${top + 450} ${cx + 594},${top + 558}" fill="rgba(228,189,106,.16)" stroke="rgba(228,189,106,.72)" stroke-width="2"/>`;
  s += `<ellipse cx="${cx + 690}" cy="${top + 194}" rx="78" ry="84" fill="rgba(232,111,85,.16)" stroke="rgba(232,111,85,.72)" stroke-width="2"/>`;
  const pins = [
    [cx + 608, top + 518, A.omni, "Tu Omniraptor"],
    [cx + 296, top + 530, A.deino, "Deino amigo"],
    [cx + 742, top + 312, A.carno, "Carno"],
    [cx + 198, top + 642, A.pachy, "Pachy"],
  ];
  pins.forEach((p) => {
    s += circle(p[0], p[1], 24, "rgba(5,8,7,.82)", "rgba(84,214,178,.82)", 'stroke-width="2" filter="url(#softShadow)"');
    s += image(p[2], p[0] - 23, p[1] - 20, 46, 38, { r: 6, ratio: "xMidYMid meet" });
  });
  s += rect(cx + 42, top + 42, 332, 64, "rgba(5,8,7,.78)", "rgba(246,234,209,.12)", 10);
  s += text("Isla activa", cx + 64, top + 72, "screenKicker");
  s += text("Gateway / 46 de 200 jugadores", cx + 64, top + 96, "bodySmall");
  s += rect(cx + 712, top + 42, 120, 180, "rgba(5,8,7,.78)", "rgba(246,234,209,.12)", 10);
  ["+", "-", "0", "FS"].forEach((label, i) => {
    s += rect(cx + 738, top + 62 + i * 38, 68, 30, "rgba(246,234,209,.08)", "rgba(246,234,209,.16)", 5);
    s += text(label, cx + 772, top + 84 + i * 38, "listTitle", { anchor: "middle" });
  });

  const side = cx + 900;
  s += rect(side, top, 302, 806, "rgba(5,8,7,.78)", "rgba(228,189,106,.18)", 12);
  s += cardHeader("DINO ACTIVO", "Omniraptor", side + 24, top + 38);
  s += image(A.omni, side + 38, top + 98, 228, 136, { r: 10, ratio: "xMidYMid meet" });
  s += progress(side + 24, top + 294, 254, 0.72, colors.gold, "Growth 72%");
  s += progress(side + 24, top + 344, 254, 0.96, colors.mint, "Health 96%");
  s += progress(side + 24, top + 394, 254, 0.84, colors.blue, "Stamina 84%");
  s += progress(side + 24, top + 444, 254, 0.63, colors.ember, "Hunger 63%");
  s += rect(side + 24, top + 490, 254, 98, "rgba(84,214,178,.10)", "rgba(84,214,178,.24)", 8);
  s += text("Coordenadas", side + 44, top + 524, "metricLabel");
  s += text("234570 / 135741", side + 44, top + 558, "listTitle");
  s += cardHeader("CAPAS", "Control del mapa", side + 24, top + 646);
  s += pill("Migraciones", side + 24, top + 702, 120);
  s += pill("Patrullaje", side + 154, top + 702, 104, { fill: "rgba(228,189,106,.12)", stroke: "rgba(228,189,106,.45)" });
  s += pill("Santuarios", side + 24, top + 748, 112, { fill: "rgba(122,167,224,.12)", stroke: "rgba(122,167,224,.45)" });
  return `<g id="screen-map">${s}</g>`;
}

function dinoStoreCard(img, name, meta, price, x, y, prime = false) {
  let s = rect(x, y, 246, 292, "rgba(5,8,7,.76)", "rgba(246,234,209,.12)", 10);
  s += image(A.outpost, x, y, 246, 118, { r: 10, opacity: 0.52 });
  s += rect(x, y, 246, 118, "rgba(0,0,0,.34)", "none", 10);
  s += image(img, x + 28, y + 10, 190, 104, { r: 8, ratio: "xMidYMid meet" });
  if (prime) {
    s += rect(x + 164, y + 14, 60, 26, "rgba(228,189,106,.18)", "rgba(228,189,106,.58)", 5);
    s += text("PRIME", x + 194, y + 32, "miniLabel", { anchor: "middle", fill: colors.gold });
  }
  s += text(meta, x + 18, y + 150, "cardTag");
  s += text(name, x + 18, y + 180, "cardTitle");
  s += multiline(["Compra directa para", "sumar al garaje."], x + 18, y + 212, "bodySmall", 20);
  s += line(x + 18, y + 246, x + 228, y + 246, "rgba(246,234,209,.12)");
  s += text(`${price} RC`, x + 18, y + 274, "listTitle", { fill: colors.gold });
  s += rect(x + 150, y + 254, 74, 28, "rgba(84,214,178,.13)", "rgba(84,214,178,.36)", 5);
  s += text("Comprar", x + 187, y + 273, "miniLabel", { anchor: "middle" });
  return s;
}

function economyFrame(x, y) {
  const cx = x + 134;
  const top = y + 156;
  let s = shell(x, y, "03 / TIENDA, GARAGE Y ECONOMIA", "TI");
  s += rect(cx, top, 1202, 806, "rgba(5,8,7,.66)", "rgba(246,234,209,.10)", 12);
  s += image(A.garage, cx, top, 1202, 806, { r: 12, opacity: 0.18 });
  s += rect(cx + 24, top + 24, 740, 758, "rgba(6,10,8,.78)", "rgba(228,189,106,.16)", 12);
  s += cardHeader("MERCADO", "Tienda Primitiva", cx + 52, top + 64);
  s += pill("Dinosaurios", cx + 52, top + 118, 126);
  s += pill("Skins", cx + 190, top + 118, 74, { fill: "rgba(246,234,209,.055)", stroke: "rgba(246,234,209,.16)", cls: "pillMuted" });
  s += pill("RefuCoins", cx + 276, top + 118, 104, { fill: "rgba(246,234,209,.055)", stroke: "rgba(246,234,209,.16)", cls: "pillMuted" });
  s += dinoStoreCard(A.rex, "T-Rex", "Carnivoro apex", "1.500", cx + 52, top + 174, true);
  s += dinoStoreCard(A.deino, "Deinosuchus", "Rios y pantano", "1.100", cx + 314, top + 174, true);
  s += dinoStoreCard(A.carno, "Carnotaurus", "Emboscada rapida", "520", cx + 576, top + 174, false);
  s += dinoStoreCard(A.trike, "Triceratops", "Defensa premium", "1.300", cx + 52, top + 486, true);
  s += dinoStoreCard(A.stego, "Stegosaurus", "Tanque defensivo", "980", cx + 314, top + 486, true);
  s += dinoStoreCard(A.ptera, "Pteranodon", "Explorador aereo", "430", cx + 576, top + 486, false);

  const gx = cx + 790;
  s += rect(gx, top + 24, 388, 758, "rgba(6,10,8,.82)", "rgba(84,214,178,.16)", 12);
  s += cardHeader("PRIVATE STEAM", "Garaje personal", gx + 26, top + 64);
  s += rect(gx + 26, top + 120, 336, 94, "rgba(228,189,106,.10)", "rgba(228,189,106,.25)", 10);
  s += image(A.refucoin, gx + 44, top + 142, 50, 50, { r: 25 });
  s += text("Wallet principal", gx + 110, top + 154, "metricLabel");
  s += text("9.750 RefuCoins", gx + 110, top + 188, "cardTitle", { fill: colors.gold });
  const rows = [
    ["MonsieurCocolette2", "Deinosuchus", "80%", "Prime Elder"],
    ["Rexy", "Tyrannosaurus", "76%", "Prime Elder"],
    ["allo", "Allosaurus", "79%", "Parked"],
    ["cera", "Ceratosaurus", "82%", "Parked"],
  ];
  s += text("Mis dinos guardados", gx + 26, top + 260, "listTitle");
  rows.forEach((r, i) => {
    const yy = top + 286 + i * 68;
    s += rect(gx + 26, yy, 336, 54, "rgba(246,234,209,.045)", "rgba(246,234,209,.10)", 7);
    s += text(r[0], gx + 42, yy + 22, "listTitle");
    s += text(`${r[1]} / ${r[2]}`, gx + 42, yy + 43, "bodySmall");
    s += text(r[3], gx + 346, yy + 33, "miniLabel", { anchor: "end", fill: i < 2 ? colors.gold : colors.muted });
  });
  s += text("Skins y tokens", gx + 26, top + 596, "listTitle");
  s += rect(gx + 26, top + 624, 158, 90, "rgba(84,214,178,.10)", "rgba(84,214,178,.22)", 8);
  s += text("13", gx + 48, top + 670, "metricValue", { fill: colors.mint });
  s += text("presets publicos", gx + 48, top + 700, "bodySmall");
  s += rect(gx + 204, top + 624, 158, 90, "rgba(122,167,224,.10)", "rgba(122,167,224,.22)", 8);
  s += text("3", gx + 226, top + 670, "metricValue", { fill: colors.blue });
  s += text("tokens activos", gx + 226, top + 700, "bodySmall");
  return `<g id="screen-economy">${s}</g>`;
}

function duelFrame(x, y) {
  const cx = x + 134;
  const top = y + 156;
  let s = shell(x, y, "04 / DINO DUELO Y APUESTAS", "DU");
  s += rect(cx, top, 1202, 806, "rgba(5,8,7,.70)", "rgba(232,111,85,.18)", 12);
  s += image(A.stormRex, cx, top, 1202, 806, { r: 12, opacity: 0.45 });
  s += rect(cx, top, 1202, 806, "url(#arenaOverlay)", "none", 12);
  s += cardHeader("ARENA PVP", "Dino duelo", cx + 42, top + 56);
  s += button("Publicar batalla", cx + 1010, top + 54, 156, "gold");
  s += rect(cx + 42, top + 128, 1118, 360, "rgba(5,8,7,.72)", "rgba(228,189,106,.22)", 12);
  s += image(A.rex, cx + 104, top + 220, 360, 214, { r: 12, ratio: "xMidYMid meet" });
  s += image(A.carno, cx + 678, top + 230, 324, 194, { r: 12, ratio: "xMidYMid meet" });
  s += rect(cx + 96, top + 158, 366, 58, "rgba(84,214,178,.10)", "rgba(84,214,178,.24)", 8);
  s += text("Tu jugador / T-Rex", cx + 116, top + 184, "listTitle");
  s += progress(cx + 116, top + 202, 310, 0.86, colors.mint, "HP 620 / 720");
  s += rect(cx + 678, top + 158, 366, 58, "rgba(232,111,85,.10)", "rgba(232,111,85,.26)", 8);
  s += text("Steam 8721 / Carno", cx + 698, top + 184, "listTitle");
  s += progress(cx + 698, top + 202, 310, 0.58, colors.ember, "HP 324 / 560");
  s += circle(cx + 560, top + 306, 52, "rgba(5,8,7,.88)", "rgba(228,189,106,.62)", 'stroke-width="2" filter="url(#goldGlow)"');
  s += text("VS", cx + 560, top + 323, "versus", { anchor: "middle" });
  s += rect(cx + 436, top + 402, 248, 48, "rgba(228,189,106,.13)", "rgba(228,189,106,.30)", 8);
  s += text("Bote actual: 160 RC", cx + 560, top + 433, "listTitle", { anchor: "middle", fill: colors.gold });

  const ly = top + 520;
  s += rect(cx + 42, ly, 512, 240, "rgba(5,8,7,.76)", "rgba(246,234,209,.12)", 10);
  s += cardHeader("LOBBY", "Batallas publicadas", cx + 68, ly + 38);
  const open = [
    ["Steam 4410", "Pachy", "120 RC", A.pachy],
    ["Steam 1934", "Triceratops", "180 RC", A.trike],
  ];
  open.forEach((r, i) => {
    const yy = ly + 104 + i * 66;
    s += rect(cx + 68, yy, 460, 52, "rgba(246,234,209,.05)", "rgba(246,234,209,.10)", 7);
    s += image(r[3], cx + 78, yy + 6, 58, 40, { r: 6, ratio: "xMidYMid meet" });
    s += text(`${r[0]} / ${r[1]}`, cx + 152, yy + 25, "listTitle");
    s += text(`Apuesta ${r[2]}`, cx + 152, yy + 45, "bodySmall");
    s += rect(cx + 436, yy + 12, 74, 28, "rgba(84,214,178,.12)", "rgba(84,214,178,.32)", 5);
    s += text("Aceptar", cx + 473, yy + 31, "miniLabel", { anchor: "middle" });
  });

  s += rect(cx + 582, ly, 578, 240, "rgba(5,8,7,.76)", "rgba(246,234,209,.12)", 10);
  s += cardHeader("SKIN DE COMBATE", "Personalizacion rapida", cx + 608, ly + 38);
  const sw = ["#1b1917", "#7f3930", "#c99a67", "#f0d06b", "#54d6b2"];
  sw.forEach((c, i) => {
    s += rect(cx + 610 + i * 54, ly + 104, 42, 42, c, "rgba(255,255,255,.18)", 7);
  });
  s += progress(cx + 610, ly + 182, 238, 0.62, colors.gold, "Patron / spots");
  s += progress(cx + 610, ly + 220, 238, 0.48, colors.mint, "Variacion de piel");
  s += rect(cx + 886, ly + 100, 240, 116, "rgba(228,189,106,.10)", "rgba(228,189,106,.24)", 8);
  s += text("Resultado", cx + 910, ly + 136, "metricLabel");
  s += text("Ganador cobra", cx + 910, ly + 166, "listTitle");
  s += text("320 RefuCoins", cx + 910, ly + 196, "cardTitle", { fill: colors.gold });
  return `<g id="screen-duel">${s}</g>`;
}

function skinFrame(x, y) {
  const cx = x + 134;
  const top = y + 156;
  let s = shell(x, y, "05 / SKIN STUDIO Y PRESETS", "SK");
  s += rect(cx, top, 1202, 806, "rgba(5,8,7,.72)", "rgba(84,214,178,.16)", 12);
  s += image(A.water, cx, top, 1202, 806, { r: 12, opacity: 0.30 });
  s += rect(cx, top, 1202, 806, "rgba(2,5,4,.54)", "none", 12);

  s += rect(cx + 26, top + 26, 310, 754, "rgba(5,8,7,.82)", "rgba(246,234,209,.12)", 12);
  s += cardHeader("EDITOR", "Skin Studio", cx + 50, top + 66);
  const controls = [
    ["Dinosaurio", "Tyrannosaurus"],
    ["Preset", "Refugio Bronce"],
    ["Genero", "Macho"],
    ["Patron", "2 / spots"],
  ];
  controls.forEach((r, i) => {
    const yy = top + 132 + i * 74;
    s += text(r[0], cx + 50, yy, "metricLabel");
    s += rect(cx + 50, yy + 12, 246, 42, "rgba(246,234,209,.055)", "rgba(246,234,209,.14)", 6);
    s += text(r[1], cx + 66, yy + 39, "listTitle");
  });
  s += text("Paleta", cx + 50, top + 452, "metricLabel");
  const palette = [
    ["male", "#805033"],
    ["body", "#995033"],
    ["flank", "#805033"],
    ["belly", "#b39966"],
    ["detail", "#4d331a"],
    ["eyes", "#ccbb1a"],
  ];
  palette.forEach((p, i) => {
    const yy = top + 476 + i * 42;
    s += rect(cx + 50, yy, 32, 28, p[1], "rgba(255,255,255,.18)", 5);
    s += text(p[0], cx + 94, yy + 20, "bodySmall");
  });
  s += button("Guardar preset", cx + 50, top + 724, 246, "mint");

  const px = cx + 364;
  s += rect(px, top + 26, 500, 486, "rgba(5,8,7,.74)", "rgba(228,189,106,.16)", 12);
  s += text("Vista previa", px + 32, top + 70, "cardTitle");
  s += image(A.rex, px + 48, top + 132, 404, 276, { r: 12, ratio: "xMidYMid meet" });
  s += rect(px + 42, top + 418, 416, 56, "rgba(228,189,106,.10)", "rgba(228,189,106,.22)", 8);
  s += text("Codigo exportable", px + 62, top + 442, "metricLabel");
  s += text("D433C0EM010101F0D0C0CB010101U252323", px + 62, top + 466, "monoText");

  const presetX = cx + 894;
  s += rect(presetX, top + 26, 282, 486, "rgba(5,8,7,.80)", "rgba(246,234,209,.12)", 12);
  s += cardHeader("PUBLICOS", "Presets aprobados", presetX + 24, top + 66);
  const presets = [
    ["Refugio Bronce", "Tyrannosaurus", ["#805033", "#665f44", "#b39966"]],
    ["Selva Turquesa", "Carnotaurus", ["#0f6147", "#14a383", "#ad9361"]],
    ["Noche Pantano", "Deinosuchus", ["#0d1f1a", "#123329", "#544f33"]],
    ["Arena Antigua", "Allosaurus", ["#8f6b3d", "#704f2e", "#c2a86e"]],
  ];
  presets.forEach((p, i) => {
    const yy = top + 140 + i * 78;
    s += rect(presetX + 24, yy, 234, 58, "rgba(246,234,209,.045)", "rgba(246,234,209,.10)", 7);
    s += text(p[0], presetX + 40, yy + 24, "listTitle");
    s += text(p[1], presetX + 40, yy + 46, "bodySmall");
    p[2].forEach((c, j) => s += rect(presetX + 166 + j * 24, yy + 17, 18, 26, c, "rgba(255,255,255,.16)", 4));
  });

  const by = top + 540;
  s += rect(px, by, 812, 240, "rgba(5,8,7,.76)", "rgba(84,214,178,.16)", 12);
  s += cardHeader("APLICACION", "Enviar skin al servidor", px + 32, by + 42);
  s += rect(px + 32, by + 108, 320, 48, "rgba(246,234,209,.055)", "rgba(246,234,209,.14)", 6);
  s += text("SteamID64 / 76561199023897983", px + 52, by + 138, "listTitle");
  s += rect(px + 378, by + 108, 186, 48, "rgba(228,189,106,.10)", "rgba(228,189,106,.24)", 6);
  s += text("Costo 260 RC", px + 471, by + 138, "listTitle", { anchor: "middle", fill: colors.gold });
  s += button("Aplicar skin", px + 590, by + 108, 176, "gold");
  s += text("Estado: listo para exportar al overlay.skineditor y a presets publicos.", px + 32, by + 202, "bodySmall");
  return `<g id="screen-skins">${s}</g>`;
}

function adminFrame(x, y) {
  const cx = x + 134;
  const top = y + 156;
  let s = shell(x, y, "06 / ADMIN, SOPORTE Y OPERACION", "SO");
  s += rect(cx, top, 1202, 806, "rgba(5,8,7,.72)", "rgba(228,189,106,.16)", 12);
  s += image(A.page, cx, top, 1202, 806, { r: 12, opacity: 0.22 });
  s += rect(cx + 28, top + 28, 1146, 106, "rgba(5,8,7,.82)", "rgba(246,234,209,.12)", 12);
  s += cardHeader("BACKOFFICE", "Panel de comando Refugio", cx + 56, top + 68);
  s += metric("Servidor", "Gateway", cx + 756, top + 42, 128, colors.mint);
  s += metric("Jugadores", "46/200", cx + 902, top + 42, 128, colors.gold);
  s += metric("Estado", "RCON OK", cx + 1048, top + 42, 106, colors.leaf);

  const lx = cx + 28;
  const ly = top + 162;
  s += rect(lx, ly, 540, 304, "rgba(5,8,7,.82)", "rgba(84,214,178,.16)", 12);
  s += cardHeader("RCON", "Consola segura", lx + 28, ly + 42);
  const logs = [
    "> status Gateway linked",
    "> givecoins 76561199023897983 250",
    "> garage save BP_Deinosuchus_C",
    "> skin apply Refugio Bronce",
    "> server broadcast Evento en The Pit",
  ];
  logs.forEach((l, i) => text(l, lx + 28, ly + 112 + i * 32, "monoText", { fill: i === 0 ? colors.mint : colors.text }));
  s += rect(lx + 28, ly + 254, 360, 34, "rgba(246,234,209,.055)", "rgba(246,234,209,.12)", 5);
  s += text("Enviar comando...", lx + 44, ly + 276, "bodySmall");
  s += button("Ejecutar", lx + 406, ly + 248, 106, "mint");

  const tx = cx + 596;
  s += rect(tx, ly, 578, 304, "rgba(5,8,7,.82)", "rgba(228,189,106,.16)", 12);
  s += cardHeader("SOPORTE", "Tickets de jugadores", tx + 28, ly + 42);
  const tickets = [
    ["Dino perdido por bug", "Steam 7983", "Urgente"],
    ["Fallo carga skin", "Steam 4410", "Media"],
    ["Compra pendiente", "Steam 1934", "Normal"],
  ];
  tickets.forEach((r, i) => {
    const yy = ly + 104 + i * 58;
    s += rect(tx + 28, yy, 522, 44, "rgba(246,234,209,.045)", "rgba(246,234,209,.10)", 7);
    s += text(r[0], tx + 44, yy + 27, "listTitle");
    s += text(r[1], tx + 326, yy + 27, "bodySmall");
    s += pill(r[2], tx + 430, yy + 7, 94, { fill: i === 0 ? "rgba(232,111,85,.14)" : "rgba(84,214,178,.10)", stroke: i === 0 ? "rgba(232,111,85,.45)" : "rgba(84,214,178,.32)" });
  });

  const by = top + 494;
  s += rect(lx, by, 352, 286, "rgba(5,8,7,.82)", "rgba(246,234,209,.12)", 12);
  s += cardHeader("ECONOMIA", "RefuCoins", lx + 28, by + 42);
  [74, 48, 92, 36, 63].forEach((v, i) => {
    const barX = lx + 52 + i * 54;
    s += rect(barX, by + 230 - v * 1.5, 30, v * 1.5, i % 2 ? colors.mint : colors.gold, "none", 5);
    s += text(String(i + 1), barX + 15, by + 254, "miniLabel", { anchor: "middle" });
  });
  s += text("Wallets: 46 / daily rewards: 7", lx + 28, by + 92, "bodySmall");

  s += rect(lx + 380, by, 386, 286, "rgba(5,8,7,.82)", "rgba(246,234,209,.12)", 12);
  s += cardHeader("GARAGE DATA", "Ultimos guardados", lx + 408, by + 42);
  const saved = [["Deinosuchus", "Prime Elder"], ["Tyrannosaurus", "Prime Elder"], ["Allosaurus", "Parked"], ["Ceratosaurus", "Parked"]];
  saved.forEach((r, i) => {
    const yy = by + 106 + i * 42;
    s += text(r[0], lx + 408, yy, "listTitle");
    s += text(r[1], lx + 726, yy, "miniLabel", { anchor: "end", fill: i < 2 ? colors.gold : colors.muted });
    s += line(lx + 408, yy + 13, lx + 726, yy + 13, "rgba(246,234,209,.10)");
  });

  s += rect(lx + 794, by, 380, 286, "rgba(5,8,7,.82)", "rgba(246,234,209,.12)", 12);
  s += cardHeader("DEPLOY", "Checklist operativo", lx + 822, by + 42);
  const checks = ["Steam auth", "Garage vault", "Live ingest", "Skins overlay", "Admin guard"];
  checks.forEach((c, i) => {
    const yy = by + 104 + i * 36;
    s += circle(lx + 836, yy - 6, 8, i < 4 ? colors.leaf : "rgba(246,234,209,.20)");
    s += text(c, lx + 858, yy, "listTitle");
  });
  return `<g id="screen-admin">${s}</g>`;
}

function svg() {
  const frames = [
    homeFrame(PAD, PAD),
    mapFrame(PAD + W + GAP, PAD),
    economyFrame(PAD, PAD + H + GAP),
    duelFrame(PAD + W + GAP, PAD + H + GAP),
    skinFrame(PAD, PAD + H * 2 + GAP * 2),
    adminFrame(PAD + W + GAP, PAD + H * 2 + GAP * 2),
  ].join("\n");

  const style = `
  <style>
    text { font-family: Outfit, Inter, Segoe UI, Arial, sans-serif; letter-spacing: 0; }
    .kicker { fill: ${colors.mint}; font-size: 13px; font-weight: 800; }
    .screenKicker { fill: ${colors.gold}; font-size: 12px; font-weight: 850; }
    .heroTitle { fill: ${colors.text}; font-size: 70px; font-weight: 900; }
    .bodyLarge { fill: ${colors.muted}; font-size: 21px; font-weight: 500; }
    .bodySmall { fill: ${colors.muted}; font-size: 15px; font-weight: 500; }
    .cardTag { fill: ${colors.mint}; font-size: 12px; font-weight: 850; }
    .cardTitle { fill: ${colors.text}; font-size: 26px; font-weight: 850; }
    .metricLabel { fill: ${colors.faint}; font-size: 13px; font-weight: 800; }
    .metricValue { fill: ${colors.gold}; font-size: 36px; font-weight: 900; }
    .miniLabel { fill: ${colors.mint}; font-size: 11px; font-weight: 850; }
    .listTitle { fill: ${colors.text}; font-size: 16px; font-weight: 750; }
    .listMeta { fill: ${colors.gold}; font-size: 14px; font-weight: 800; }
    .buttonText { font-size: 14px; font-weight: 900; }
    .pillText { fill: ${colors.mint}; font-size: 12px; font-weight: 850; }
    .pillMuted { fill: ${colors.muted}; font-size: 12px; font-weight: 800; }
    .navIcon { font-size: 13px; font-weight: 900; }
    .coinText { fill: ${colors.gold}; font-size: 14px; font-weight: 900; }
    .versus { fill: ${colors.gold}; font-size: 30px; font-weight: 950; }
    .monoText { fill: ${colors.text}; font-family: Consolas, ui-monospace, monospace; font-size: 14px; font-weight: 700; }
  </style>`;

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${BOARD_W}" height="${BOARD_H}" viewBox="0 0 ${BOARD_W} ${BOARD_H}">
  <defs>
    <linearGradient id="frameBg" x1="0" x2="1" y1="0" y2="1">
      <stop offset="0" stop-color="#0f1714"/>
      <stop offset="0.55" stop-color="#070b09"/>
      <stop offset="1" stop-color="#120f0a"/>
    </linearGradient>
    <linearGradient id="heroOverlay" x1="0" x2="1">
      <stop offset="0" stop-color="rgba(5,8,7,.94)"/>
      <stop offset=".52" stop-color="rgba(5,8,7,.58)"/>
      <stop offset="1" stop-color="rgba(5,8,7,.12)"/>
    </linearGradient>
    <linearGradient id="arenaOverlay" x1="0" x2="1" y1="0" y2="1">
      <stop offset="0" stop-color="rgba(5,8,7,.84)"/>
      <stop offset=".58" stop-color="rgba(5,8,7,.60)"/>
      <stop offset="1" stop-color="rgba(20,10,8,.80)"/>
    </linearGradient>
    <linearGradient id="buttonMint" x1="0" x2="1">
      <stop offset="0" stop-color="#7be6c7"/>
      <stop offset="1" stop-color="#43bd9f"/>
    </linearGradient>
    <linearGradient id="buttonGold" x1="0" x2="1">
      <stop offset="0" stop-color="#f2d58e"/>
      <stop offset="1" stop-color="#d59b43"/>
    </linearGradient>
    <filter id="frameShadow" x="-10%" y="-10%" width="120%" height="120%">
      <feDropShadow dx="0" dy="30" stdDeviation="24" flood-color="#000000" flood-opacity="0.55"/>
    </filter>
    <filter id="softShadow" x="-30%" y="-30%" width="160%" height="160%">
      <feDropShadow dx="0" dy="12" stdDeviation="10" flood-color="#000000" flood-opacity="0.38"/>
    </filter>
    <filter id="goldGlow" x="-60%" y="-60%" width="220%" height="220%">
      <feDropShadow dx="0" dy="0" stdDeviation="9" flood-color="#e4bd6a" flood-opacity="0.36"/>
    </filter>
    ${defs.join("\n    ")}
  </defs>
  <rect width="${BOARD_W}" height="${BOARD_H}" fill="#050807"/>
  <text x="${PAD}" y="44" fill="${colors.gold}" font-family="Outfit, Inter, Arial" font-size="24" font-weight="900">Oraculo Web / Refugio Primitivo - Redesign V2</text>
  <text x="${PAD}" y="70" fill="${colors.muted}" font-family="Outfit, Inter, Arial" font-size="14" font-weight="600">Nuevo paquete high fidelity: home, mapa, tienda, garaje, duelo, skins, admin y soporte usando assets reales del proyecto.</text>
  ${frames}
</svg>`;
}

function html() {
  return `<!doctype html>
<html lang="es">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Oraculo Web - Redesign V2</title>
  <style>
    body {
      margin: 0;
      background: #050807;
      color: #f6ead1;
      font-family: Inter, Segoe UI, Arial, sans-serif;
    }
    header {
      position: sticky;
      top: 0;
      z-index: 2;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 18px;
      padding: 16px 22px;
      background: rgba(5, 8, 7, .94);
      border-bottom: 1px solid rgba(228, 189, 106, .26);
    }
    h1 {
      margin: 0;
      font-size: 18px;
    }
    p {
      margin: 4px 0 0;
      color: #a9b8aa;
      font-size: 13px;
    }
    a {
      min-height: 40px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      border: 1px solid rgba(84, 214, 178, .42);
      border-radius: 8px;
      color: #54d6b2;
      padding: 0 14px;
      text-decoration: none;
      font-weight: 800;
      white-space: nowrap;
    }
    main {
      padding: 22px;
    }
    .hint {
      margin-bottom: 18px;
      border: 1px solid rgba(228, 189, 106, .24);
      border-radius: 10px;
      background: rgba(228, 189, 106, .07);
      padding: 14px 16px;
    }
    .board {
      overflow: auto;
      border: 1px solid rgba(246, 234, 209, .12);
      border-radius: 12px;
      background: #050807;
      box-shadow: 0 20px 80px rgba(0,0,0,.42);
    }
    img {
      display: block;
      width: ${BOARD_W}px;
      max-width: none;
      height: auto;
    }
  </style>
</head>
<body>
  <header>
    <div>
      <h1>Oraculo Web - Redesign V2</h1>
      <p>Para Figma: arrastra el archivo SVG, no el README ni el .md.</p>
    </div>
    <a href="./oraculo-redesign-v2-import.svg" download>Descargar SVG para Figma</a>
  </header>
  <main>
    <div class="hint">
      Archivo correcto para Figma: <strong>oraculo-redesign-v2-import.svg</strong>. Tambien podes mirar todo aca sin Figma.
    </div>
    <div class="board">
      <img src="./oraculo-redesign-v2-import.svg" alt="Nuevos disenos Oraculo Web Redesign V2" />
    </div>
  </main>
</body>
</html>`;
}

function readme() {
  return `# Oraculo Web - Figma Redesign V2

Este paquete reemplaza los conceptos viejos con pantallas nuevas de mayor fidelidad.

## Archivo correcto para Figma

Arrastra a Figma este archivo:

\`oraculo-redesign-v2-import.svg\`

No arrastres archivos \`.md\`; Figma no los importa como diseno.

## Vista facil sin Figma

Abre con doble click:

\`ver-disenos-v2.html\`

## Pantallas incluidas

- Home y hub de jugador
- Mapa vivo con capas, marcadores y panel de dino activo
- Tienda, garaje y economia RefuCoins
- Dino duelo con apuestas y lobby
- Skin Studio con presets y export
- Admin, soporte y operacion RCON

## Assets usados del proyecto

El SVG incrusta imagenes reales de \`public/oraculo\`: mapa Gateway, agua, logo, wordmark, RefuCoin, fondos del servidor, arte de tienda, garaje, duelo y dinosaurios.
`;
}

fs.mkdirSync(outDir, { recursive: true });
fs.writeFileSync(path.join(outDir, "oraculo-redesign-v2-import.svg"), svg(), "utf8");
fs.writeFileSync(path.join(outDir, "ver-disenos-v2.html"), html(), "utf8");
fs.writeFileSync(path.join(outDir, "README.md"), readme(), "utf8");

console.log("Generated docs/figma/v2/oraculo-redesign-v2-import.svg");
console.log("Generated docs/figma/v2/ver-disenos-v2.html");
console.log("Generated docs/figma/v2/README.md");
