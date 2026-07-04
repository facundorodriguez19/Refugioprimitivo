const fs = require("fs");
const path = require("path");

const root = path.resolve(__dirname, "..");
const outDir = path.join(root, "docs", "figma", "v3-tactical");
const publicDir = path.join(root, "public", "oraculo");

const FW = 1600;
const FH = 920;
const GAP = 96;
const PAD = 72;
const BOARD_W = PAD * 2 + FW * 2 + GAP;
const BOARD_H = PAD * 2 + FH * 3 + GAP * 2;

const C = {
  bg: "#060303",
  bg2: "#0b0506",
  panel: "#100608",
  panel2: "#17080b",
  panel3: "#210b10",
  red: "#ff2042",
  red2: "#8b1328",
  redDark: "#350912",
  amber: "#ffb900",
  amber2: "#7a4d00",
  cyan: "#32e7ff",
  green: "#31ff80",
  magenta: "#d347ff",
  text: "#f8e7df",
  muted: "#8e6264",
  dim: "#5a373c",
  line: "#4a151f",
  white: "#ffffff",
};

const assets = {
  emblem: "rp-server-emblem-round.webp",
  wordmark: "refugio-primitivo-wordmark-transparent.webp",
  map: "rp-island-map.webp",
  water: "rp-island-water.webp",
  coin: "refucoin.webp",
  rex: "rex.webp",
  carno: "carnotaurus.webp",
  deino: "deinosuchus.webp",
  trike: "Triceraptops.webp",
  stego: "Stegosaurus.webp",
  omni: "omni.webp",
  pachy: "Pachy.webp",
  garage: "rp-garage-night.webp",
  storm: "rp-storm-rex.webp",
  outpost: "rp-jungle-outpost.webp",
};

const mime = {
  ".webp": "image/webp",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".gif": "image/gif",
};

function dataUri(file) {
  const full = path.join(publicDir, file);
  return `data:${mime[path.extname(file).toLowerCase()] || "application/octet-stream"};base64,${fs.readFileSync(full).toString("base64")}`;
}

const A = Object.fromEntries(Object.entries(assets).map(([k, v]) => [k, dataUri(v)]));

let clipN = 0;
const defs = [];

function esc(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function clip(x, y, w, h, r = 0) {
  const id = `tc-${++clipN}`;
  defs.push(`<clipPath id="${id}" clipPathUnits="userSpaceOnUse"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" ry="${r}"/></clipPath>`);
  return id;
}

function attrs(extra = {}) {
  return Object.entries(extra)
    .filter(([, v]) => v !== undefined && v !== null && v !== false)
    .map(([k, v]) => ` ${k}="${esc(v)}"`)
    .join("");
}

function rect(x, y, w, h, fill = "none", stroke = "none", r = 0, extra = {}) {
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" ry="${r}" fill="${fill}" stroke="${stroke}"${attrs(extra)}/>`;
}

function line(x1, y1, x2, y2, stroke = C.line, extra = {}) {
  return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${stroke}"${attrs(extra)}/>`;
}

function img(href, x, y, w, h, extra = {}) {
  const cp = extra.clip === false ? "" : ` clip-path="url(#${clip(x, y, w, h, extra.r || 0)})"`;
  const ratio = extra.ratio || "xMidYMid slice";
  const op = extra.opacity == null ? "" : ` opacity="${extra.opacity}"`;
  return `<image href="${href}" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="${ratio}"${op}${cp}/>`;
}

function text(value, x, y, cls = "t", extra = {}) {
  return `<text x="${x}" y="${y}" class="${cls}"${attrs(extra)}>${esc(value)}</text>`;
}

function multi(lines, x, y, cls = "small", gap = 18, extra = {}) {
  return lines.map((v, i) => text(v, x, y + i * gap, cls, extra)).join("");
}

function panel(x, y, w, h, title, code, accent = C.red, opts = {}) {
  let s = "";
  s += rect(x, y, w, h, opts.fill || C.panel, accent, 0, { "stroke-width": 1, opacity: opts.opacity || 1 });
  s += rect(x, y, w, 38, opts.head || C.panel2, "none");
  s += text(title, x + 18, y + 25, "panelTitle");
  s += text(code, x + w - 18, y + 25, "code", { "text-anchor": "end" });
  s += line(x, y + 38, x + w, y + 38, accent, { opacity: 0.45 });
  s += corner(x, y, w, h, accent);
  return s;
}

function corner(x, y, w, h, c = C.red) {
  const l = 18;
  return [
    line(x, y, x + l, y, c, { "stroke-width": 2 }),
    line(x, y, x, y + l, c, { "stroke-width": 2 }),
    line(x + w - l, y, x + w, y, c, { "stroke-width": 2 }),
    line(x + w, y, x + w, y + l, c, { "stroke-width": 2 }),
    line(x, y + h - l, x, y + h, c, { "stroke-width": 2 }),
    line(x, y + h, x + l, y + h, c, { "stroke-width": 2 }),
    line(x + w, y + h - l, x + w, y + h, c, { "stroke-width": 2 }),
    line(x + w - l, y + h, x + w, y + h, c, { "stroke-width": 2 }),
  ].join("");
}

function tag(label, x, y, w, color = C.amber, fill = C.redDark) {
  return `${rect(x, y, w, 24, fill, color, 0)}${text(label, x + w / 2, y + 16, "tag", { "text-anchor": "middle", fill: color })}`;
}

function navItem(label, icon, x, y, active = false) {
  let s = "";
  if (active) {
    s += rect(x - 18, y - 14, 172, 38, C.redDark, "none");
    s += rect(x - 18, y - 14, 3, 38, C.red);
    s += `<polygon points="${x + 140},${y - 2} ${x + 148},${y + 4} ${x + 140},${y + 10}" fill="${C.red}"/>`;
  }
  s += text(icon, x, y + 6, "navIcon", { fill: active ? C.text : "#bda4a5" });
  s += text(label, x + 28, y + 6, "navLabel", { fill: active ? C.text : "#c5a6a7" });
  return s;
}

function button(label, x, y, w, color = C.amber) {
  const cut = 16;
  return `<path d="M${x} ${y} H${x + w - cut} L${x + w} ${y + 18} L${x + w - cut} ${y + 36} H${x} Z" fill="${color}" opacity=".92"/>${text(label, x + w / 2, y + 23, "button", { "text-anchor": "middle", fill: "#170400" })}`;
}

function emptyState(icon, title, body, x, y, w, h, color = C.red) {
  let s = "";
  s += rect(x, y, w, h, "#070304", color, 0, { "stroke-dasharray": "4 4", opacity: 0.74 });
  s += rect(x + w / 2 - 24, y + h / 2 - 54, 48, 48, "#17070b", color, 0, { opacity: 0.75 });
  s += text(icon, x + w / 2, y + h / 2 - 23, "emptyIcon", { "text-anchor": "middle", fill: "#aa8588" });
  s += text(title, x + w / 2, y + h / 2 + 20, "emptyTitle", { "text-anchor": "middle" });
  s += multi(body, x + w / 2, y + h / 2 + 48, "emptyBody", 17, { "text-anchor": "middle" });
  return s;
}

function shell(x, y, active = "PANEL", title = "PANEL") {
  const side = 190;
  let s = "";
  s += rect(x, y, FW, FH, C.bg, "none");
  s += rect(x, y, FW, FH, "url(#scan)", "none", 0, { opacity: 0.28 });
  s += rect(x, y, FW, 52, "#090405", C.red, 0);
  s += line(x, y + 52, x + FW, y + 52, C.red, { "stroke-width": 2 });
  s += text("✦ REFUGIO", x + 18, y + 31, "brand");
  s += text("PRIMITIVO", x + 92, y + 31, "brandRed");
  s += text("● ONLINE", x + 190, y + 31, "statusGreen");
  s += rect(x + 258, y + 13, 118, 26, "#170d04", C.amber, 0);
  s += img(A.coin, x + 270, y + 18, 16, 16, { r: 0, ratio: "xMidYMid meet" });
  s += text("9.750", x + 294, y + 31, "coin");
  s += tag("ES", x + FW - 212, y + 12, 38, C.red, "#2a0710");
  s += tag("DA", x + FW - 160, y + 12, 34, C.red, "#2a0710");
  s += rect(x + FW - 120, y + 12, 98, 28, "#16070a", C.red, 0);
  s += text("STEAM 7983", x + FW - 71, y + 31, "user", { "text-anchor": "middle" });
  s += rect(x, y + 52, side, FH - 52, "#0c0506", C.redDark, 0);
  s += rect(x, y + 52, side, 96, "url(#sideHead)", "none");
  s += text("ORACULO", x + 16, y + 92, "sideTitle");
  s += text("PLAYER PANEL", x + 16, y + 116, "sideSub");
  s += text("SVR-01  ·  GATEWAY", x + 16, y + 136, "sideMeta");
  s += text("NAVEGACION", x + 16, y + 182, "navSection");
  const nav = [
    ["PANEL", "◎"],
    ["MAPA EN VIVO", "◇"],
    ["ALMACENAMIENTO", "▦"],
    ["MERCADO", "◉"],
    ["AMIGOS", "●"],
    ["OPERACION", "▣"],
  ];
  nav.forEach((n, i) => {
    s += navItem(n[0], n[1], x + 30, y + 216 + i * 40, active === n[0]);
  });
  s += rect(x + 12, y + FH - 78, 160, 58, "#17070a", C.amber, 0);
  s += text("STEAM 7983", x + 22, y + FH - 52, "profileName");
  s += text("STANDARD", x + 22, y + FH - 35, "profileTier");
  s += line(x + side, y + 52, x + side, y + FH, C.red, { "stroke-width": 1 });
  s += text(title, x + side + 24, y + 98, "pageTitle");
  return s;
}

function statRow(label, value, x, y, w, color = C.text) {
  return `${line(x, y, x + w, y, C.line, { "stroke-dasharray": "3 4" })}${text(label, x, y + 24, "rowLabel")}${text(value, x + w, y + 24, "rowValue", { "text-anchor": "end", fill: color })}`;
}

function panelScreen(x, y) {
  const cx = x + 220;
  const cy = y + 72;
  let s = shell(x, y, "PANEL", "PANEL DE OPERADOR");
  s += panel(cx, cy, 780, 286, "OPERADOR PROFILE", "ORC/USR/01", C.red);
  s += img(A.emblem, cx + 28, cy + 70, 58, 58, { r: 29 });
  s += text("DATASEEK", cx + 104, cy + 82, "bigName");
  s += tag("SIGNED IN", cx + 104, cy + 104, 84, C.green, "#092015");
  s += tag("TIER 5", cx + 196, cy + 104, 62, C.red, "#23070c");
  s += text("STEAM ID  ·  76561199023897983", cx + 104, cy + 132, "monoMuted");
  s += button("COPY ID", cx + 644, cy + 80, 100, C.red2);
  s += text("LINKED ACCOUNTS", cx + 28, cy + 176, "sectionAmber");
  s += rect(cx + 28, cy + 192, 724, 50, "#1b090d", C.line, 0);
  s += text("STEAM", cx + 62, cy + 222, "panelText");
  s += text("✓ LINKED", cx + 720, cy + 222, "ok", { "text-anchor": "end" });
  s += rect(cx + 28, cy + 252, 724, 50, "#1b090d", C.line, 0);
  s += text("DISCORD", cx + 62, cy + 282, "panelText");
  s += button("UNLINK", cx + 624, cy + 260, 100, C.red2);

  s += panel(cx + 800, cy, 560, 286, "WALLET", "ORC/CUR/02", C.amber);
  s += rect(cx + 830, cy + 72, 62, 62, "#271a03", C.amber, 0, { "stroke-dasharray": "3 3" });
  s += text("P", cx + 861, cy + 113, "walletP", { "text-anchor": "middle" });
  s += text("BALANCE", cx + 912, cy + 90, "rowLabel");
  s += text("9.750 p", cx + 912, cy + 124, "walletNum");
  s += statRow("LAST EARN", "-", cx + 830, cy + 196, 486);
  s += statRow("SESSION", "OFFLINE", cx + 830, cy + 232, 486, C.red);
  s += statRow("LIFETIME", "9.750p", cx + 830, cy + 268, 486, C.text);

  s += panel(cx, cy + 310, 680, 220, "ACTIVE DINO", "ORC/ACT/03", C.red);
  s += emptyState("☠", "NO ACTIVE DINO", ["Spawn in-game to populate the HUD."], cx + 18, cy + 360, 644, 138, C.red);
  s += button("FIND A SPAWN POINT", cx + 288, cy + 454, 168, C.amber);

  s += panel(cx + 700, cy + 310, 660, 220, "MY SKINS", "ORC/SKN/04", C.magenta);
  s += emptyState("╱", "NO SKINS YET", ["Skins granted by admin or market purchase.", "They appear here after sync."], cx + 718, cy + 360, 624, 138, C.magenta);

  s += panel(cx, cy + 560, 1360, 230, "OPERATOR ACTIONS", "ORC/OPS/08", C.amber);
  const cards = [
    ["FILL DIET", "tops off active dino hunger to 100%", C.green, "00 / 01", "FILL DIET"],
    ["DROP CARCASS", "spawns matched carcass · 10-min cooldown", C.red, "00 / 01", "DROP CARCASS"],
    ["DINO", "creates a new dino · whitelist gated", C.magenta, "00 / 01", "CONFIGURE"],
    ["REVIVE", "restores last dead dino · skin intact", C.cyan, "00 / 00", "OPEN GRAVEYARD"],
  ];
  cards.forEach((c, i) => {
    const xx = cx + 24 + i * 332;
    s += rect(xx, cy + 612, 312, 138, "#100607", c[2], 0);
    s += text(c[0], xx + 14, cy + 638, "actionTitle");
    s += text(c[1], xx + 14, cy + 664, "actionBody");
    s += line(xx + 14, cy + 696, xx + 296, cy + 696, C.line, { "stroke-dasharray": "3 4" });
    s += text(c[3], xx + 14, cy + 720, "counter", { fill: c[2] });
    s += button(c[4], xx + 14, cy + 738, 284, i === 1 ? C.red2 : C.amber);
  });
  s += panel(cx, cy + 820, 430, 86, "RECENT ACTIVITY", "ORC/PNL/ACT", C.cyan);
  s += text("WAITING FOR EVENTS", cx + 154, cy + 874, "emptyTitle", { "text-anchor": "middle" });
  s += panel(cx + 452, cy + 820, 430, 86, "FRIENDS PRESENCE", "ORC/PNL/FRD", C.magenta);
  s += text("NO FRIENDS YET", cx + 604, cy + 874, "emptyTitle", { "text-anchor": "middle" });
  s += panel(cx + 904, cy + 820, 456, 86, "SERVER HEARTBEAT", "ORC/PNL/SVR", C.green);
  s += text("ONLINE", cx + 930, cy + 874, "serverOnline");
  s += text("RCON CONNECTED", cx + 1328, cy + 874, "rowValue", { "text-anchor": "end" });
  return `<g id="tactical-panel">${s}</g>`;
}

function mapScreen(x, y) {
  const cx = x + 220;
  const cy = y + 72;
  let s = shell(x, y, "MAPA EN VIVO", "MAPA EN VIVO");
  s += text("GATEWAY V21 · LIVE RECON BASEMAP", cx + 24, cy + 46, "subtitle");
  s += panel(cx, cy + 70, 260, 770, "RECON CONSOLE", "ORC/MAP/CTRL", C.red);
  s += text("VISIBILIDAD", cx + 22, cy + 136, "sectionAmber");
  s += tag("FRIENDS", cx + 22, cy + 154, 72, C.dim, "#120607");
  s += tag("ALL", cx + 98, cy + 154, 52, C.dim, "#120607");
  s += tag("SELF", cx + 154, cy + 154, 58, C.red, "#2a0710");
  s += text("POI SEARCH", cx + 22, cy + 224, "sectionAmber");
  s += rect(cx + 22, cy + 244, 216, 32, "#0b0506", C.line);
  s += text("Label or source", cx + 32, cy + 265, "inputText");
  s += rect(cx + 22, cy + 292, 104, 32, "#0b0506", C.line);
  s += rect(cx + 134, cy + 292, 104, 32, "#0b0506", C.line);
  s += text("LAYERS", cx + 22, cy + 382, "sectionAmber");
  const layers = [["ACTIVE MIGRATION", C.green], ["PATROL", C.red], ["SANCTUARY", C.magenta], ["PLAYER TRAILS", C.red], ["LOCATIONS", C.dim], ["LABELS", C.dim]];
  layers.forEach((l, i) => {
    const yy = cy + 408 + i * 36;
    s += rect(cx + 22, yy, 14, 14, "none", C.red);
    s += text(l[0], cx + 50, yy + 13, "layerText");
    s += text("●", cx + 230, yy + 13, "layerText", { fill: l[1], "text-anchor": "end" });
  });
  s += text("CURSOR · WAYPOINT", cx + 22, cy + 666, "sectionAmber");
  s += rect(cx + 22, cy + 688, 104, 60, "#0b0506", C.line);
  s += rect(cx + 134, cy + 688, 104, 60, "#0b0506", C.line);
  s += text("0.500", cx + 74, cy + 728, "coord", { "text-anchor": "middle" });
  s += text("0.500", cx + 186, cy + 728, "coord", { "text-anchor": "middle" });
  s += button("+ ZOOM IN", cx + 22, cy + 768, 104, C.red2);
  s += button("TRACK", cx + 134, cy + 768, 104, C.red2);

  const mx = cx + 278;
  const my = cy + 70;
  const mw = 1082;
  const mh = 640;
  s += rect(mx, my, mw, mh, "#1f090d", C.red);
  s += img(A.map, mx, my, mw, mh, { r: 0, opacity: 0.92 });
  s += img(A.water, mx, my, mw, mh, { r: 0, opacity: 0.18 });
  s += rect(mx, my, mw, mh, "url(#mapVignette)", "none");
  s += corner(mx, my, mw, mh, C.red);
  s += rect(mx + 20, my + mh - 112, 56, 56, "#17070a", C.red);
  s += text("N", mx + 48, my + mh - 82, "compass", { "text-anchor": "middle" });
  s += line(mx + 92, my + mh - 52, mx + 170, my + mh - 52, C.red, { "stroke-width": 4, "stroke-dasharray": "14 6" });
  s += rect(mx - 1, my + mh, mw + 2, 120, "#5a1e28", "none", 0, { opacity: 0.88 });
  s += rect(mx + mw - 184, my - 56, 184, 34, "#08120b", C.green);
  s += text("● ONLINE  RCON 12:59:54", mx + mw - 92, my - 34, "ok", { "text-anchor": "middle" });
  return `<g id="tactical-map">${s}</g>`;
}

function storageScreen(x, y) {
  const cx = x + 220;
  const cy = y + 72;
  let s = shell(x, y, "ALMACENAMIENTO", "ALMACENAMIENTO");
  s += text("ALMACENAMIENTO · 3/5 SLOTS", cx + 260, cy + 46, "subtitle");
  s += rect(cx + 260, cy + 74, 1080, 58, "#0b0607", C.cyan);
  s += text("△", cx + 282, cy + 110, "statusCyan");
  s += text("SUBSTRATO ACTIVO", cx + 320, cy + 96, "statusCyan");
  s += text("aparece en el juego para recuperar", cx + 320, cy + 116, "monoMuted");
  s += button("CAMBIAR SUBSTRATO", cx + 1166, cy + 86, 154, C.cyan);
  const cards = [
    [A.deino, "MONSIEURCOCOLETTE2", "DEINOSUCHUS", "80%", C.green],
    [A.rex, "REXY", "TYRANNOSAURUS", "76%", C.amber],
    [A.carno, "CERA", "CERATOSAURUS", "82%", C.red],
  ];
  cards.forEach((c, i) => {
    const xx = cx + 260 + i * 360;
    const yy = cy + 168;
    s += panel(xx, yy, 336, 258, "SLOT 0" + (i + 1), "ORC/STG/0" + (i + 1), c[4]);
    s += img(c[0], xx + 28, yy + 56, 280, 116, { r: 0, ratio: "xMidYMid meet" });
    s += text(c[1], xx + 24, yy + 196, "actionTitle");
    s += text(`${c[2]} · GROWTH ${c[3]}`, xx + 24, yy + 220, "monoMuted");
    s += button("REUSAR", xx + 196, yy + 216, 104, C.amber);
  });
  s += panel(cx + 260, cy + 466, 1080, 230, "VACANT SLOTS", "ORC/STG/VAC", C.red);
  s += emptyState("▢", "2 SLOTS DISPONIBLES", ["usa almacenamiento para guardar dinosaurios del servidor", "o recupera una criatura estacionada."], cx + 284, cy + 524, 1032, 132, C.red);
  s += text("Evrima conserva inventario persistente; este panel muestra respaldo operativo y slots listos.", cx + 490, cy + 748, "monoMuted");
  return `<g id="tactical-storage">${s}</g>`;
}

function marketCard(x, y, imgHref, title, desc, price, accent, disabled = false) {
  let s = rect(x, y, 412, 306, "#0b0506", accent, 0, { opacity: disabled ? 0.48 : 1 });
  s += rect(x, y, 412, 36, "#15080b", "none");
  s += text(title, x + 16, y + 24, "panelTitle");
  s += img(imgHref, x + 18, y + 54, 376, 122, { r: 0, opacity: disabled ? 0.6 : 0.9 });
  s += text(desc, x + 18, y + 198, "actionBody");
  s += line(x + 18, y + 238, x + 394, y + 238, C.line, { "stroke-dasharray": "3 4" });
  s += text("PRECIO", x + 18, y + 260, "rowLabel");
  s += text(price, x + 394, y + 260, "walletSmall", { "text-anchor": "end" });
  s += button(disabled ? "PRONTO" : "COMPRAR", x + 18, y + 272, 376, disabled ? C.redDark : C.amber);
  return s;
}

function marketScreen(x, y) {
  const cx = x + 220;
  const cy = y + 72;
  let s = shell(x, y, "MERCADO", "MERCADO");
  s += tag("P · CARRERA 7/10", cx + 186, cy + 20, 120, C.amber, "#1a0c03");
  s += button("ACTUALIZAR", cx + 1244, cy + 18, 104, C.red2);
  s += panel(cx, cy + 70, 1360, 740, "SERVICIOS DE UTILIDAD", "ORC/MKT/UTL-01", C.cyan);
  s += rect(cx + 18, cy + 118, 1324, 68, "#090405", C.line, 0);
  s += text("LEYENDA DE TIERS", cx + 32, cy + 144, "rowLabel");
  s += text("T1 Compy / Dryo / Hypsi / Beipi / Troodon     T2 Dilo / Herrera / Pachy / Omni / Galli / Ptera", cx + 32, cy + 170, "monoMuted");
  s += marketCard(cx + 18, cy + 204, A.outpost, "DIETA PERFECTA", "Completa la dieta del dino activo al usar.", "10.000p", C.green);
  s += marketCard(cx + 474, cy + 204, A.trike, "CADAVER", "Genera una carcasa compatible con tu carnivoro.", "2.000p", C.red);
  s += marketCard(cx + 930, cy + 204, A.rex, "REGRESAR", "Devuelve crecimiento a una etapa anterior.", "2.000p", C.cyan, true);
  s += marketCard(cx + 18, cy + 536, A.omni, "GROW PRIME", "Entrega un dino prime configurado.", "5.000p", C.green);
  s += marketCard(cx + 474, cy + 536, A.stego, "PAUSAR CRECIMIENTO", "Mantiene tu dino activo en su etapa actual.", "35.000p", C.magenta, true);
  s += marketCard(cx + 930, cy + 536, A.carno, "SKINS EXCLUSIVAS", "Compra cosmeticos permanentes para Skin Studio.", "25.000p", C.cyan);
  return `<g id="tactical-market">${s}</g>`;
}

function friendsScreen(x, y) {
  const cx = x + 220;
  const cy = y + 72;
  let s = shell(x, y, "AMIGOS", "AMIGOS");
  s += text("CONTROLA QUIEN PUEDE VER TU DINO EN EL MAPA", cx + 260, cy + 46, "subtitle");
  s += text("BUSCAR SUPERVIVIENTES", cx + 260, cy + 88, "sectionAmber");
  s += text("BUSCAR NOMBRE VISIBLE", cx + 260, cy + 116, "rowLabel");
  s += rect(cx + 260, cy + 132, 940, 38, "#0b0506", C.line);
  s += button("BUSCAR", cx + 1210, cy + 134, 124, C.red2);
  const blocks = [
    ["ENTRANTES", "SIN SOLICITUDES ENTRANTES", 212],
    ["SALIENTES", "SIN SOLICITUDES SALIENTES", 302],
    ["AMIGOS", "SIN AMIGOS ACEPTADOS", 392],
  ];
  blocks.forEach((b) => {
    s += text(b[0], cx + 260, cy + b[2], "sectionAmber");
    s += text(b[1], cx + 260, cy + b[2] + 38, "monoMuted");
  });
  s += panel(cx + 260, cy + 520, 494, 198, "MAP VISIBILITY", "ORC/FRD/VIS", C.magenta);
  s += emptyState("●", "NO FRIENDS LINKED", ["accepted friends can see your live dino marker."], cx + 286, cy + 578, 442, 92, C.magenta);
  s += panel(cx + 794, cy + 520, 540, 198, "INVITE TOKEN", "ORC/FRD/TKN", C.amber);
  s += text("ORC-FRD-79X-443", cx + 842, cy + 612, "token");
  s += button("COPIAR TOKEN", cx + 842, cy + 642, 160, C.amber);
  return `<g id="tactical-friends">${s}</g>`;
}

function opsScreen(x, y) {
  const cx = x + 220;
  const cy = y + 72;
  let s = shell(x, y, "OPERACION", "OPERACION");
  s += panel(cx, cy + 70, 660, 306, "SERVER HEARTBEAT", "ORC/SVR/CORE", C.green);
  s += text("ONLINE", cx + 34, cy + 156, "serverOnline");
  s += statRow("PLAYERS", "46 / 200", cx + 34, cy + 202, 592, C.text);
  s += statRow("RCON", "CONNECTED", cx + 34, cy + 238, 592, C.green);
  s += statRow("SFTP", "OPEN", cx + 34, cy + 274, 592, C.green);
  s += statRow("LAST FRAME", "6s ago", cx + 34, cy + 310, 592, C.text);
  s += panel(cx + 694, cy + 70, 666, 306, "ADMIN QUEUE", "ORC/ADM/Q", C.red);
  [["Skin apply", "2 waiting"], ["Garage reuse", "1 pending"], ["Support ticket", "3 open"], ["Daily rewards", "7 enabled"]].forEach((r, i) => {
    s += statRow(r[0], r[1], cx + 728, cy + 146 + i * 42, 598, i === 0 ? C.amber : C.text);
  });
  s += panel(cx, cy + 410, 1360, 360, "COMMAND CONSOLE", "ORC/RCON/LOG", C.red);
  const logs = [
    "> bridge: UE4SS channel linked",
    "> garage: 6 dinos stored / 46 wallets indexed",
    "> map: Gateway telemetry polling every 30s",
    "> skins: 13 public presets available",
    "> support: ticket registry synced",
    "> market: utility catalog ready",
  ];
  logs.forEach((l, i) => text(l, cx + 34, cy + 482 + i * 34, "console", { fill: i === 0 ? C.green : C.text }));
  s += rect(cx + 34, cy + 706, 1110, 38, "#0b0506", C.line);
  s += text("Enviar comando RCON...", cx + 50, cy + 731, "inputText");
  s += button("EJECUTAR", cx + 1164, cy + 708, 160, C.amber);
  return `<g id="tactical-ops">${s}</g>`;
}

function buildSvg() {
  const frames = [
    panelScreen(PAD, PAD),
    mapScreen(PAD + FW + GAP, PAD),
    storageScreen(PAD, PAD + FH + GAP),
    marketScreen(PAD + FW + GAP, PAD + FH + GAP),
    friendsScreen(PAD, PAD + FH * 2 + GAP * 2),
    opsScreen(PAD + FW + GAP, PAD + FH * 2 + GAP * 2),
  ].join("\n");

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${BOARD_W}" height="${BOARD_H}" viewBox="0 0 ${BOARD_W} ${BOARD_H}">
  <defs>
    <pattern id="scan" width="1" height="5" patternUnits="userSpaceOnUse">
      <rect width="1" height="1" fill="#ffffff" opacity=".08"/>
    </pattern>
    <linearGradient id="sideHead" x1="0" x2="0" y1="0" y2="1">
      <stop offset="0" stop-color="#5a0715"/>
      <stop offset="1" stop-color="#0c0506"/>
    </linearGradient>
    <radialGradient id="mapVignette" cx="50%" cy="50%" r="75%">
      <stop offset="45%" stop-color="#000000" stop-opacity="0"/>
      <stop offset="100%" stop-color="#170006" stop-opacity=".64"/>
    </radialGradient>
    ${defs.join("\n    ")}
  </defs>
  <style>
    text { font-family: "Bahnschrift Condensed", "Arial Narrow", "Roboto Condensed", Arial, sans-serif; letter-spacing: 1.1px; }
    .brand { fill: ${C.text}; font-size: 19px; font-weight: 900; }
    .brandRed { fill: ${C.red}; font-size: 13px; font-weight: 900; }
    .statusGreen { fill: ${C.green}; font-size: 12px; font-weight: 900; }
    .coin { fill: ${C.amber}; font-size: 18px; font-weight: 900; }
    .user { fill: ${C.text}; font-size: 11px; font-weight: 900; }
    .sideTitle { fill: ${C.text}; font-size: 29px; font-weight: 950; }
    .sideSub { fill: ${C.text}; font-size: 15px; font-weight: 950; }
    .sideMeta, .subtitle, .monoMuted, .inputText, .actionBody, .emptyBody { fill: ${C.muted}; font-size: 12px; font-weight: 650; }
    .navSection, .rowLabel, .code { fill: ${C.dim}; font-size: 11px; font-weight: 900; }
    .navIcon { font-size: 15px; font-weight: 900; }
    .navLabel { font-size: 15px; font-weight: 950; }
    .profileName { fill: ${C.text}; font-size: 13px; font-weight: 950; }
    .profileTier, .sectionAmber { fill: ${C.amber}; font-size: 12px; font-weight: 950; }
    .pageTitle { fill: ${C.text}; font-size: 34px; font-weight: 950; filter: drop-shadow(0 0 6px ${C.red}); }
    .panelTitle { fill: ${C.text}; font-size: 16px; font-weight: 950; }
    .panelText, .rowValue { fill: ${C.text}; font-size: 14px; font-weight: 900; }
    .bigName { fill: ${C.text}; font-size: 28px; font-weight: 950; filter: drop-shadow(0 0 5px ${C.red}); }
    .tag { font-size: 10px; font-weight: 950; }
    .button { font-size: 11px; font-weight: 950; }
    .ok { fill: ${C.green}; font-size: 12px; font-weight: 950; }
    .walletP { fill: ${C.amber}; font-size: 33px; font-weight: 950; }
    .walletNum { fill: ${C.amber}; font-size: 35px; font-weight: 950; }
    .walletSmall { fill: ${C.amber}; font-size: 18px; font-weight: 950; }
    .emptyIcon { font-size: 24px; font-weight: 950; }
    .emptyTitle { fill: ${C.text}; font-size: 16px; font-weight: 950; }
    .actionTitle { fill: ${C.text}; font-size: 16px; font-weight: 950; }
    .counter { font-size: 20px; font-weight: 950; }
    .serverOnline { fill: ${C.green}; font-size: 34px; font-weight: 400; font-family: Consolas, monospace; letter-spacing: 4px; }
    .statusCyan { fill: ${C.cyan}; font-size: 15px; font-weight: 950; }
    .layerText { fill: ${C.muted}; font-size: 12px; font-weight: 900; }
    .coord { fill: ${C.text}; font-size: 28px; font-weight: 400; font-family: Consolas, monospace; letter-spacing: 3px; }
    .compass { fill: ${C.red}; font-size: 16px; font-weight: 950; }
    .token { fill: ${C.amber}; font-size: 34px; font-weight: 400; font-family: Consolas, monospace; letter-spacing: 5px; }
    .console { font-size: 15px; font-family: Consolas, monospace; letter-spacing: 0; }
  </style>
  <rect width="${BOARD_W}" height="${BOARD_H}" fill="${C.bg}"/>
  <text x="${PAD}" y="42" fill="${C.red}" font-size="22" font-weight="950">Oraculo Web / Tactical Command Redesign V3</text>
  <text x="${PAD}" y="66" fill="${C.muted}" font-size="13" font-weight="700">Direccion inspirada en paneles operativos oscuros: densa, roja, modular y lista para adaptar al producto real.</text>
  ${frames}
</svg>`;
}

function buildHtml() {
  return `<!doctype html>
<html lang="es">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Oraculo Tactical Redesign V3</title>
  <style>
    body { margin: 0; background: #060303; color: #f8e7df; font-family: Arial, sans-serif; }
    header { position: sticky; top: 0; z-index: 2; display: flex; justify-content: space-between; gap: 18px; align-items: center; padding: 14px 20px; background: #090405; border-bottom: 2px solid #ff2042; }
    h1 { margin: 0; font-size: 18px; text-transform: uppercase; }
    p { margin: 4px 0 0; color: #8e6264; font-size: 13px; }
    a { color: #ffb900; border: 1px solid #ffb900; padding: 9px 12px; text-decoration: none; font-weight: 800; white-space: nowrap; }
    main { padding: 18px; }
    .note { border: 1px solid #4a151f; padding: 12px 14px; margin-bottom: 18px; color: #cda8aa; background: #100608; }
    .board { overflow: auto; border: 1px solid #4a151f; }
    img { width: ${BOARD_W}px; max-width: none; display: block; }
  </style>
</head>
<body>
  <header>
    <div>
      <h1>Oraculo Tactical Redesign V3</h1>
      <p>Estilo panel operativo oscuro, inspirado por las referencias que pasaste.</p>
    </div>
    <a href="./oraculo-tactical-v3-import.svg" download>Descargar SVG para Figma</a>
  </header>
  <main>
    <div class="note">Para Figma arrastra <strong>oraculo-tactical-v3-import.svg</strong>. Para mirar sin Figma, esta pagina ya muestra el tablero completo.</div>
    <div class="board"><img src="./oraculo-tactical-v3-import.svg" alt="Oraculo Tactical Redesign V3" /></div>
  </main>
</body>
</html>`;
}

function readme() {
  return `# Oraculo Tactical Redesign V3

Direccion visual nueva basada en tus referencias: panel oscuro, rojo/ambar, denso, modular y operativo.

## Ver sin Figma

Abre:

\`ver-tactical-v3.html\`

## Importar en Figma

Arrastra:

\`oraculo-tactical-v3-import.svg\`

## Pantallas

- Panel de operador
- Mapa en vivo
- Almacenamiento
- Mercado
- Amigos
- Operacion/Admin
`;
}

fs.mkdirSync(outDir, { recursive: true });
fs.writeFileSync(path.join(outDir, "oraculo-tactical-v3-import.svg"), buildSvg(), "utf8");
fs.writeFileSync(path.join(outDir, "ver-tactical-v3.html"), buildHtml(), "utf8");
fs.writeFileSync(path.join(outDir, "README.md"), readme(), "utf8");

console.log("Generated docs/figma/v3-tactical/oraculo-tactical-v3-import.svg");
console.log("Generated docs/figma/v3-tactical/ver-tactical-v3.html");
