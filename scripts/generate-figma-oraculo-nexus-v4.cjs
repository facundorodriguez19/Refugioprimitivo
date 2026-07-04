const fs = require("fs");
const path = require("path");

const root = path.resolve(__dirname, "..");
const outDir = path.join(root, "docs", "figma", "v4-oraculo-nexus");
const publicDir = path.join(root, "public", "oraculo");

const FW = 1600;
const FH = 1040;
const GAP = 80;
const PAD = 64;
const SIDE = 300;
const TOP = 76;
const COLS = 2;
const ROWS = 6;
const BOARD_W = PAD * 2 + FW * COLS + GAP * (COLS - 1);
const BOARD_H = PAD * 2 + FH * ROWS + GAP * (ROWS - 1);

const C = {
  board: "#020505",
  bg: "#010303",
  ink: "#e8fff9",
  muted: "#8fc5bb",
  dim: "#5f8f85",
  navy: "#03100f",
  navy2: "#061816",
  navy3: "#0a211e",
  card: "#071310",
  card2: "#0b1b18",
  line: "#21443d",
  line2: "#16312d",
  blue: "#00f0c8",
  cyan: "#46ffe3",
  gold: "#d79738",
  orange: "#e28f3d",
  red: "#ff3344",
  green: "#00f0c8",
  purple: "#8a5cff",
  pink: "#ff4f86",
};

const assets = {
  emblem: "rp-server-emblem-round.webp",
  wordmark: "refugio-primitivo-wordmark-transparent.webp",
  hero: "refugio-primitivo-hero.webp",
  backdrop: "rp-page-backdrop.webp",
  map: "rp-island-map.webp",
  water: "rp-island-water.webp",
  coin: "refucoin.webp",
  rank: "rp-coin-ranking.webp",
  storm: "rp-storm-rex.webp",
  garage: "rp-garage-night.webp",
  outpost: "rp-jungle-outpost.webp",
  rex: "rex.webp",
  deino: "deinosuchus.webp",
  trike: "Triceraptops.webp",
  allos: "rp-jungle-raptor.webp",
  stego: "Stegosaurus.webp",
  omni: "omni.webp",
  carno: "carnotaurus.webp",
  pachy: "Pachy.webp",
  galli: "gallimimus.webp",
  ptera: "pteranodon.webp",
  beipi: "beipi.webp",
  dryo: "Dryosaurus.webp",
  dilo: "dilo.webp",
  cerato: "cerato.webp",
  tenonto: "tenonto.webp",
  hipsi: "hipsi.webp",
  trodon: "trodon.webp",
  maia: "Maiasaurus.webp",
  herrera: "herrera.webp",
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

const A = Object.fromEntries(Object.entries(assets).map(([key, file]) => [key, dataUri(file)]));

let clipN = 0;
const defs = [];

function esc(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function attrs(extra = {}) {
  return Object.entries(extra)
    .filter(([, value]) => value !== undefined && value !== null && value !== false)
    .map(([key, value]) => ` ${key}="${esc(value)}"`)
    .join("");
}

function clip(x, y, w, h, r = 0) {
  const id = `oraculo-clip-${++clipN}`;
  defs.push(`<clipPath id="${id}" clipPathUnits="userSpaceOnUse"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" ry="${r}"/></clipPath>`);
  return id;
}

function rect(x, y, w, h, fill = "none", stroke = "none", r = 0, extra = {}) {
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" ry="${r}" fill="${fill}" stroke="${stroke}"${attrs(extra)}/>`;
}

function circle(cx, cy, r, fill = "none", stroke = "none", extra = {}) {
  return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}" stroke="${stroke}"${attrs(extra)}/>`;
}

function line(x1, y1, x2, y2, stroke = C.line, extra = {}) {
  return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${stroke}"${attrs(extra)}/>`;
}

function text(value, x, y, cls = "t", extra = {}) {
  return `<text x="${x}" y="${y}" class="${cls}"${attrs(extra)}>${esc(value)}</text>`;
}

function multi(lines, x, y, cls = "muted", gap = 18, extra = {}) {
  return lines.map((value, i) => text(value, x, y + i * gap, cls, extra)).join("");
}

function img(href, x, y, w, h, extra = {}) {
  const ratio = extra.ratio || "xMidYMid slice";
  const cp = extra.clip === false ? "" : ` clip-path="url(#${clip(x, y, w, h, extra.r || 0)})"`;
  const op = extra.opacity == null ? "" : ` opacity="${extra.opacity}"`;
  const filter = extra.filter ? ` filter="${extra.filter}"` : "";
  return `<image href="${href}" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="${ratio}"${op}${filter}${cp}/>`;
}

function pill(label, x, y, w, color = C.blue, fill = "#0d1728") {
  return [
    rect(x, y, w, 30, fill, color, 8, { "stroke-width": 1, opacity: 0.96 }),
    circle(x + 16, y + 15, 4, color, "none"),
    text(label, x + w / 2 + 4, y + 20, "pill", { "text-anchor": "middle", fill: color }),
  ].join("");
}

function btn(label, x, y, w, color = C.orange, h = 44) {
  return [
    rect(x, y, w, h, color, "none", 8, { filter: "url(#btnGlow)" }),
    text(label, x + w / 2, y + h / 2 + 6, "button", { "text-anchor": "middle", fill: "#0b0d12" }),
  ].join("");
}

function darkBtn(label, x, y, w, h = 44) {
  return [
    rect(x, y, w, h, "#111722", "#344057", 8),
    text(label, x + w / 2, y + h / 2 + 6, "buttonLight", { "text-anchor": "middle" }),
  ].join("");
}

function metric(label, value, x, y, w, accent = C.gold) {
  return [
    rect(x, y, w, 104, "url(#cardGrad)", C.line, 8),
    text(label, x + 20, y + 34, "metricLabel"),
    text(value, x + 20, y + 72, "metricValue", { fill: accent }),
  ].join("");
}

function progress(x, y, w, value, color = C.green) {
  const pct = Math.max(0, Math.min(1, value));
  return [
    rect(x, y, w, 8, "#151b27", "none", 4),
    rect(x, y, Math.round(w * pct), 8, color, "none", 4),
  ].join("");
}

function coinBadge(x, y, label, value, color = C.gold, image = A.coin) {
  return [
    rect(x, y, 120, 44, "#0c1322", color, 8),
    img(image, x + 8, y + 8, 28, 28, { r: 14, ratio: "xMidYMid meet" }),
    text(label, x + 45, y + 17, "tinyCaps", { fill: color }),
    text(value, x + 45, y + 35, "coinValue"),
  ].join("");
}

function logoBlock(x, y) {
  return [
    img(A.emblem, x, y, 44, 44, { r: 10, ratio: "xMidYMid meet" }),
    text("REFUGIO", x + 58, y + 28, "brand"),
    text("PRIMITIVO", x + 146, y + 28, "brandBlue"),
  ].join("");
}

function navItem(label, x, y, active = false) {
  return [
    active ? rect(x - 14, y - 19, label.length * 11 + 40, 38, "#101b30", C.orange, 8) : "",
    text(label, x, y + 5, active ? "navActive" : "nav"),
  ].join("");
}

function activityCard(x, y, name, dino, imgKey, growth, sex, min, accent = C.green) {
  return [
    rect(x, y, 252, 108, "url(#activityGrad)", "#2b3447", 8),
    img(A[imgKey], x + 14, y + 14, 42, 42, { r: 21, ratio: "xMidYMid meet" }),
    text(name, x + 66, y + 30, "feedName"),
    text("parked a dinosaur safely", x + 66, y + 47, "feedSmall"),
    text(dino, x + 110, y + 72, "feedDino"),
    rect(x + 66, y + 78, 78, 20, "#082018", C.green, 8),
    text("GARAGE", x + 105, y + 92, "pill", { "text-anchor": "middle", fill: C.green }),
    rect(x + 150, y + 78, 88, 20, "#111722", "#2d3a34", 8),
    text(`${growth}% PROG`, x + 194, y + 92, "pill", { "text-anchor": "middle", fill: C.muted }),
    rect(x + 66, y + 102, 62, 20, "#111722", "#2d3a34", 8),
    text(sex, x + 97, y + 116, "pill", { "text-anchor": "middle", fill: C.muted }),
    text(min, x + 146, y + 116, "feedSmall"),
  ].join("");
}

function leftFeed(x, y) {
  const sx = x;
  const sy = y + TOP;
  return [
    rect(sx, sy, SIDE, FH - TOP, "#07101d", "#152238"),
    rect(sx, sy, SIDE, 150, "url(#sideFade)", "none"),
    text("47 EN EL REFUGIO", sx + 22, sy + 56, "activeTitle"),
    line(sx + 22, sy + 78, sx + SIDE - 22, sy + 78, "#2b3447", { "stroke-dasharray": "4 5" }),
    circle(sx + 26, sy + 106, 4, C.green),
    text("PRESENCIA WEB", sx + 40, sy + 110, "tinyCaps"),
    text("47 ONLINE", sx + SIDE - 24, sy + 110, "tinyCaps", { "text-anchor": "end" }),
    activityCard(sx + 22, sy + 128, "Mara", "Allosaurus", "allos", 90, "MACHO", "4M AGO", C.green),
    activityCard(sx + 22, sy + 250, "Kairo", "Triceratops", "trike", 61, "MACHO", "8M AGO", C.gold),
    activityCard(sx + 22, sy + 372, "Aster", "Beipiaosaurus", "beipi", 32, "MACHO", "43M AGO", C.cyan),
    activityCard(sx + 22, sy + 494, "Davis", "Tyrannosaurus", "rex", 82, "HEMBRA", "46M AGO", C.red),
    activityCard(sx + 22, sy + 616, "Misuri", "Omniraptor", "omni", 71, "HEMBRA", "51M AGO", C.purple),
    rect(sx, sy + FH - TOP - 205, SIDE, 205, "url(#sideBottom)", "none"),
  ].join("");
}

function topbar(x, y, active = "PANEL") {
  const nav = [
    ["PANEL", 265],
    ["GARAJE", 365],
    ["MISIONES", 475],
    ["TIENDA", 600],
    ["RANKINGS", 710],
    ["MAPA VIVO", 850],
  ];
  return [
    rect(x, y, FW, TOP, "url(#topbar)", "#1c2e50"),
    logoBlock(x + 24, y + 16),
    nav.map(([label, nx]) => navItem(label, x + nx, y + 36, active === label)).join(""),
    coinBadge(x + 1048, y + 16, "REFUCOINS", "17,404", C.gold, A.coin),
    coinBadge(x + 1180, y + 16, "TOKENS", "6", C.cyan, A.rank),
    rect(x + 1320, y + 16, 38, 38, "#111b2f", "#2d3b57", 8),
    text("76", x + 1339, y + 12, "bubble", { "text-anchor": "middle" }),
    rect(x + 1370, y + 16, 38, 38, "#111b2f", "#2d3b57", 8),
    rect(x + 1418, y + 16, 38, 38, "#121949", "#3342a6", 8),
    rect(x + 1470, y + 12, 110, 48, "#101a30", "#2e4771", 8),
    img(A.emblem, x + 1478, y + 18, 34, 34, { r: 8, ratio: "xMidYMid meet" }),
    text("dataseek", x + 1518, y + 31, "profileTop"),
    text("MEMBER", x + 1518, y + 47, "profileSub"),
  ].join("");
}

function footer(x, y) {
  return [
    rect(x + SIDE, y + FH - 64, FW - SIDE, 64, "#0b1424", "none"),
    line(x + SIDE, y + FH - 64, x + FW, y + FH - 64, "#47202c"),
    text("© 2026 Refugio Primitivo. All rights reserved.", x + SIDE + 36, y + FH - 26, "footer"),
    text("DESIGNED FOR ORACULO", x + FW - 240, y + FH - 26, "footer"),
  ].join("");
}

function shell(x, y, opts = {}) {
  const active = opts.active || "PANEL";
  const title = opts.title || "PANEL";
  const subtitle = opts.subtitle || "";
  const mx = x + SIDE;
  const my = y + TOP;
  const mw = FW - SIDE;
  let s = "";
  s += rect(x, y, FW, FH, C.bg, "none");
  s += topbar(x, y, active);
  s += leftFeed(x, y);
  s += rect(mx, my, mw, FH - TOP, "url(#mainBg)", "none");
  if (!opts.plain) {
    s += img(A.backdrop, mx, my, mw, 190, { opacity: 0.42, r: 0 });
    s += rect(mx, my, mw, 190, "url(#heroMask)", "none");
  }
  if (title) {
    s += text(title, mx + 44, my + 58, "pageTitle");
    if (subtitle) s += text(subtitle, mx + 44, my + 86, "pageSub");
  }
  s += footer(x, y);
  return s;
}

function wrap(id, x, y, body) {
  return `<g id="${id}" data-screen="${id}">${body}</g>`;
}

function statCard(label, value, sub, x, y, w) {
  return [
    rect(x, y, w, 116, "url(#cardGrad)", "#283247", 8),
    text(label, x + 20, y + 34, "metricLabel"),
    text(value, x + 20, y + 76, "metricBig"),
    text(sub, x + 20, y + 98, "muted"),
  ].join("");
}

function screenPanel(x, y) {
  const mx = x + SIDE;
  const my = y + TOP;
  let s = shell(x, y, { active: "PANEL", title: "" });
  s += rect(mx + 220, my + 80, 960, 214, "url(#welcomeGrad)", "#2a3650", 8, { filter: "url(#cardShadow)" });
  s += img(A.emblem, mx + 250, my + 128, 96, 96, { r: 14, ratio: "xMidYMid meet" });
  s += text("BIENVENIDO SUPERVIVIENTE", mx + 380, my + 118, "sectionGold");
  s += text("DATASEEK", mx + 380, my + 174, "heroName");
  s += text("SteamID: 76561198034317246", mx + 380, my + 214, "bodyText");
  s += btn("ABRIR INVENTARIO", mx + 380, my + 240, 150, C.orange, 42);
  s += darkBtn("MAPA VIVO", mx + 548, my + 240, 130, 42);
  s += darkBtn("CAJAS REFUGIO", mx + 694, my + 240, 138, 42);
  s += statCard("DINOSAURIOS", "1", "parked in inventory", mx + 220, my + 320, 235);
  s += statCard("SKINS", "28", "available cosmetics", mx + 472, my + 320, 235);
  s += statCard("REFUCOINS", "17,404", "saldo del refugio", mx + 724, my + 320, 235);
  s += statCard("TOKENS", "6", "recompensas listas", mx + 976, my + 320, 205);
  s += rect(mx + 220, my + 484, 464, 240, "url(#cardGrad)", "#283247", 8);
  s += text("DINO ACTIVO", mx + 248, my + 530, "panelHead");
  s += img(A.deino, mx + 250, my + 555, 176, 112, { ratio: "xMidYMid meet", clip: false });
  s += text("Deinosuchus", mx + 450, my + 582, "cardTitle");
  s += text("53.4% crecimiento", mx + 450, my + 612, "bodyText");
  s += progress(mx + 450, my + 638, 190, 0.534, C.green);
  s += btn("SPAWN DINO", mx + 450, my + 674, 150, C.green, 38);
  s += rect(mx + 716, my + 484, 464, 240, "url(#cardGrad)", "#283247", 8);
  s += text("PROGRESO DEL SERVER", mx + 744, my + 530, "panelHead");
  s += metric("ACTIVOS", "47", mx + 744, my + 556, 120, C.green);
  s += metric("ONLINE", "OK", mx + 880, my + 556, 120, C.cyan);
  s += metric("EVENTOS", "3", mx + 1016, my + 556, 120, C.gold);
  return wrap("oraculo-panel", x, y, s);
}

function tabbar(x, y, items, active = 0) {
  return items.map((item, i) => {
    const tx = x + i * 116;
    return i === active ? btn(item, tx, y, 98, C.orange, 34) : darkBtn(item, tx, y, 98, 34);
  }).join("");
}

const skinItems = [
  ["LAVENDER PHANTOM", "omni", C.purple, "10 TIMES"],
  ["FRIO ARTICO", "carno", C.cyan, "20 TIMES"],
  ["HOJA OTONO", "rex", C.gold, "1 TIME"],
  ["LAVENDER PHANTOM", "omni", C.purple, "10 TIMES"],
  ["FRIO ARTICO", "carno", C.cyan, "20 TIMES"],
  ["DEINOSUCHUS", "deino", C.red, "PARKED"],
  ["LAVENDER PHANTOM", "omni", C.purple, "8 TIMES"],
  ["FRIO ARTICO", "carno", C.cyan, "19 TIMES"],
  ["HOJA OTONO", "rex", C.gold, "1 TIME"],
  ["LAVENDER PHANTOM", "omni", C.purple, "9 TIMES"],
];

function inventoryCard(x, y, w, h, item, active = false) {
  const [name, asset, color, uses] = item;
  return [
    rect(x, y, w, h, active ? "url(#rareCard)" : "url(#itemCard)", active ? C.red : "#2a3446", 8, { filter: "url(#cardShadow)" }),
    text("COSMETIC (FORGED)", x + 16, y + 24, "tinyCaps"),
    pill("COMMON", x + w - 74, y + 12, 58, C.muted, "#232936"),
    img(A[asset], x + 22, y + 48, w - 44, 130, { ratio: "xMidYMid meet", clip: false }),
    text(name, x + w / 2, y + 202, "itemTitle", { "text-anchor": "middle" }),
    text("USAGE LIMIT", x + w / 2, y + 224, "tinyCaps", { "text-anchor": "middle" }),
    text(uses, x + w / 2, y + 242, "uses", { "text-anchor": "middle", fill: color }),
    active ? btn("SPAWN DINO", x + 18, y + h - 46, w - 76, C.green, 34) : darkBtn("USE SKIN", x + 18, y + h - 46, w - 76, 34),
    rect(x + w - 46, y + h - 46, 28, 34, "#21121a", "#563044", 6),
  ].join("");
}

function screenInventory(x, y) {
  const mx = x + SIDE;
  const my = y + TOP;
  let s = shell(x, y, { active: "GARAJE", title: "MI GARAJE", subtitle: "Administra tus dinosaurios, skins y tokens guardados de forma segura." });
  s += rect(mx + 44, my + 112, 1212, 72, "rgba(8,13,24,0.88)", "#25324a", 8);
  s += text("ALMACEN DE DINOS", mx + 74, my + 146, "panelHead");
  s += text("1 / 8 guardados", mx + 1228, my + 146, "goldRight", { "text-anchor": "end" });
  s += progress(mx + 74, my + 160, 270, 0.16, C.orange);
  s += text("7 espacios restantes. Puedes guardar hasta 8 dinosaurios de forma segura.", mx + 74, my + 178, "feedSmall");
  s += rect(mx + 44, my + 204, 1212, 56, "#0a101b", "#1d273a", 8);
  s += tabbar(mx + 62, my + 216, ["TODOS", "DINOS", "SKINS", "TOKENS", "CARNI", "HERBI"], 0);
  const w = 220;
  const h = 274;
  skinItems.forEach((item, i) => {
    const col = i % 5;
    const row = Math.floor(i / 5);
    s += inventoryCard(mx + 44 + col * 236, my + 284 + row * 294, w, h, item, i === 5);
  });
  return wrap("oraculo-garage", x, y, s);
}

function screenLiveDino(x, y) {
  const mx = x + SIDE;
  const my = y + TOP;
  let s = shell(x, y, { active: "MAPA VIVO", title: "LECTURA DEL DINO ACTIVO", subtitle: "" });
  s += darkBtn("ACTUALIZAR ESTADO", mx + 1090, my + 28, 170, 42);
  s += rect(mx + 44, my + 112, 1212, 78, "#080e19", "#333b2b", 8);
  s += text("ALMACEN DE DINOS", mx + 74, my + 146, "panelHead");
  s += progress(mx + 74, my + 164, 270, 0.16, C.orange);
  s += text("1 / 8 guardados", mx + 1228, my + 146, "goldRight", { "text-anchor": "end" });
  s += rect(mx + 44, my + 220, 820, 454, "url(#cardGrad)", "#29354c", 8);
  s += text("Estadisticas del Dinosaurio", mx + 70, my + 270, "cardTitle");
  s += pill("DESCONECTADO", mx + 700, my + 248, 120, C.red, "#25101a");
  s += circle(mx + 454, my + 430, 28, "#252d3a");
  s += text("SENAL PERDIDA / OFFLINE", mx + 454, my + 508, "emptyTitle", { "text-anchor": "middle" });
  s += text("El jugador no esta en linea en el servidor", mx + 454, my + 536, "muted", { "text-anchor": "middle" });
  s += rect(mx + 900, my + 220, 356, 454, "url(#warmCard)", "#29354c", 8);
  s += text("Consola Remota", mx + 926, my + 268, "cardTitle");
  s += rect(mx + 926, my + 304, 304, 54, "#111827", "#2c3446", 8);
  s += btn("PARK", mx + 930, my + 309, 146, C.green, 44);
  s += text("SLAY", mx + 1160, my + 338, "mutedBold", { "text-anchor": "middle" });
  s += rect(mx + 926, my + 384, 304, 176, "#101622", "#273244", 8);
  s += rect(mx + 926, my + 384, 4, 176, C.green, "none", 2);
  s += text("Guardar en inventario:", mx + 948, my + 424, "okText");
  s += multi(["Permanece conectado hasta que se confirme el wipe;", "despues el dinosaurio se guardara en tu inventario web.", "", "Req: 25%+ Crecimiento, 95%+ Salud/Resistencia."], mx + 948, my + 454, "bodyText", 22);
  s += btn("INITIALIZE COMMAND", mx + 926, my + 594, 304, "#7fa18e", 46);
  return wrap("oraculo-live-dino", x, y, s);
}

function screenPunishments(x, y) {
  const mx = x + SIDE;
  const my = y + TOP;
  let s = shell(x, y, { active: "GARAJE", title: "ESTADO DE CUENTA", subtitle: "Vista privada de advertencias, timers y estado de juego." });
  s += pill("SOLO TEMPORIZADORES ACTUALES", mx + 920, my + 96, 250, C.ink, "#0b0f18");
  s += statCard("ADVERTENCIAS ABIERTAS", "0/3", "Tres advertencias abiertas se convierten en un strike.", mx + 220, my + 160, 300);
  s += statCard("STRIKES ACTIVOS", "0", "Los strikes expiran despues de 14 dias.", mx + 540, my + 160, 300);
  s += statCard("BAN DEL JUEGO", "Limpio", "No active game ban is attached to your account.", mx + 860, my + 160, 300);
  s += rect(mx + 220, my + 430, 480, 166, "url(#cardGrad)", "#4a3a24", 8);
  s += text("TEMPORIZADORES DE STRIKES ACTIVOS", mx + 242, my + 480, "cardTitle");
  s += rect(mx + 242, my + 502, 436, 70, "#121722", "#2b3344", 8);
  s += text("No hay strikes activos. Cuando los strikes antiguos expiran, ya no cuentan.", mx + 260, my + 544, "bodyText");
  s += rect(mx + 730, my + 430, 430, 166, "url(#cardGrad)", "#4a3a24", 8);
  s += text("TEMPORIZADOR DE BAN ACTIVO", mx + 752, my + 480, "cardTitle");
  s += rect(mx + 752, my + 502, 384, 70, "#121722", "#2b3344", 8);
  s += text("No hay temporizador de ban activo. Mantente limpio.", mx + 770, my + 544, "bodyText");
  return wrap("oraculo-account-state", x, y, s);
}

function crateGraphic(x, y, w, h, accent) {
  const cx = x + w / 2;
  return [
    rect(x + 30, y + 34, w - 60, h - 60, "#141b26", "#303a4c", 8),
    `<path d="M${cx - 74} ${y + 126} L${cx + 74} ${y + 126} L${cx + 94} ${y + 190} L${cx - 94} ${y + 190} Z" fill="${accent}" opacity=".38"/>`,
    `<path d="M${cx - 62} ${y + 110} H${cx + 62} L${cx + 84} ${y + 142} H${cx - 84} Z" fill="${accent}" opacity=".82"/>`,
    rect(cx - 72, y + 140, 144, 72, "#101620", accent, 8),
    circle(cx, y + 176, 32, "#05070d", accent, { "stroke-width": 5 }),
    text("O", cx, y + 187, "crateMark", { "text-anchor": "middle", fill: C.ink }),
  ].join("");
}

function crateCard(x, y, w, h, name, price, accent, currency = "RC") {
  return [
    rect(x, y, w, h, "url(#itemCard)", accent, 8, { filter: "url(#cardShadow)" }),
    pill(`${currency} CAJA`, x + 16, y + 18, 100, accent, "#111722"),
    text("ONE REWARD", x + w - 18, y + 38, "tinyCaps", { "text-anchor": "end", fill: accent }),
    crateGraphic(x + 8, y + 46, w - 16, 218, accent),
    text(name, x + 18, y + 306, "cardTitle"),
    multi(["Abre una caja con skins, RefuCoins y tokens.", "El resultado se acredita en tu garaje."], x + 18, y + 334, "feedSmall", 16),
    rect(x + 18, y + 392, w - 36, 26, "#111722", "#222c3d", 6),
    text("Rare Skin (10-24 uses)", x + 30, y + 410, "tinyCaps"),
    rect(x + 18, y + 424, w - 36, 26, "#111722", "#222c3d", 6),
    text("RefuCoins o token de garaje", x + 30, y + 442, "tinyCaps"),
    img(currency === "RC" ? A.coin : A.rank, x + 18, y + h - 50, 28, 28, { r: 14, ratio: "xMidYMid meet" }),
    text(price, x + 54, y + h - 28, "price"),
    btn("VIEW CRATE", x + w - 118, y + h - 58, 100, accent, 38),
  ].join("");
}

function screenRefugeCrates(x, y) {
  const mx = x + SIDE;
  const my = y + TOP;
  let s = shell(x, y, { active: "TIENDA", title: "" });
  s += rect(mx + 44, my + 42, 580, 170, "url(#cardGrad)", "#29354c", 8);
  s += pill("RECOMPENSAS DEL REFUGIO", mx + 68, my + 72, 210, C.green, "#091c18");
  s += text("CAJAS DEL REFUGIO", mx + 68, my + 142, "crateTitle");
  s += text("Cajas propias con skins, RefuCoins, slots y tokens para el garaje.", mx + 68, my + 180, "bodyText");
  s += rect(mx + 650, my + 42, 410, 170, "url(#cardGrad)", "#29354c", 8);
  s += text("COMO FUNCIONAN", mx + 676, my + 82, "cardTitle");
  s += text("Pesos transparentes, auditoria y entrega directa al inventario.", mx + 676, my + 112, "bodyText");
  s += metric("CAJAS", "7", mx + 676, my + 140, 110, C.ink);
  s += metric("MONEDAS", "RC", mx + 806, my + 140, 110, C.ink);
  s += metric("TIER", "Refugio", mx + 936, my + 140, 110, C.ink);
  s += text("CAJAS DISPONIBLES", mx + 44, my + 258, "sectionTitle");
  const crates = [
    ["RASTRO BRONCE", "25,000", C.orange, "RC"],
    ["MANADA HIERRO", "75,000", "#aab1bb", "RC"],
    ["RIO PLATA", "150,000", C.cyan, "RC"],
    ["APEX DORADA", "300,000", C.gold, "RC"],
    ["SELVA ESMERALDA", "2,500", C.green, "TOKEN"],
    ["BRASA RUBI", "7,500", C.red, "TOKEN"],
    ["LEYENDA REFUGIO", "15,000", C.purple, "TOKEN"],
  ];
  crates.forEach((c, i) => {
    const col = i % 4;
    const row = Math.floor(i / 4);
    s += crateCard(mx + 44 + col * 292, my + 284 + row * 424, 260, 398, c[0], c[1], c[2], c[3]);
  });
  return wrap("oraculo-refuge-crates", x, y, s);
}

const dinoItems = [
  ["Deino", "deino", "DEINOSUCHUS", "APEX", "65,000", "1,100", C.red],
  ["Rex", "rex", "TYRANNOSAURUS", "APEX", "80,000", "1,100", C.red],
  ["Stegosaurus", "stego", "STEGOSAURUS", "APEX", "65,000", "1,100", C.red],
  ["Triceratops", "trike", "TRICERATOPS", "APEX", "80,000", "1,100", C.red],
  ["Allosaurus", "carno", "ALLOSAURUS", "TIER 2", "60,000", "750", C.purple],
  ["Diabloceratops", "pachy", "DIABLOCERATOPS", "TIER 2", "60,000", "750", C.purple],
  ["Maiasaura", "maia", "MAIASAURA", "TIER 2", "50,000", "750", C.purple],
  ["Carnotaurus", "carno", "CARNOTAURUS", "TIER 3", "50,000", "450", C.cyan],
  ["Ceratosaurus", "cerato", "CERATOSAURUS", "TIER 3", "50,000", "450", C.cyan],
  ["Dilophosaurus", "dilo", "DILOPHOSAURUS", "TIER 3", "35,000", "450", C.cyan],
  ["Gallimimus", "galli", "GALLIMIMUS", "TIER 4", "12,000", "280", C.green],
  ["Herrerasaurus", "herrera", "HERRERASAURUS", "TIER 4", "18,000", "280", C.green],
];

function dinoBuyCard(x, y, w, h, item) {
  const [name, asset, species, tier, para, rex, accent] = item;
  return [
    rect(x, y, w, h, "url(#itemCard)", "#283247", 8),
    pill(tier, x + 14, y + 14, 64, accent, "#161c2a"),
    text("CARNIVORO", x + w - 18, y + 33, "tinyCaps", { "text-anchor": "end" }),
    img(A[asset], x + 22, y + 54, w - 44, 118, { ratio: "xMidYMid meet", clip: false }),
    text(name, x + 18, y + 202, "cardTitle"),
    text(species, x + 18, y + 222, "tinyCaps", { fill: accent }),
    multi(["75% growth, 2 basic mutations, 1 secret", "mutation, prime status and 100% nutrients."], x + 18, y + 248, "feedSmall", 16),
    rect(x + 18, y + 298, 90, 34, "#121927", "#263249", 6),
    text("75% CRECIMIENTO", x + 63, y + 318, "tinyCaps", { "text-anchor": "middle" }),
    rect(x + 116, y + 298, 92, 34, "#121927", "#263249", 6),
    text("3 MUTACIONES", x + 162, y + 318, "tinyCaps", { "text-anchor": "middle" }),
    darkBtn("COMPRAR CON FICHA", x + 18, y + h - 82, 190, 34),
    text(rex, x + w - 20, y + h - 59, "priceSmall", { "text-anchor": "end", fill: C.cyan }),
    btn("COMPRAR CON RC", x + 18, y + h - 42, 190, C.orange, 34),
    text(para, x + w - 20, y + h - 19, "priceSmall", { "text-anchor": "end", fill: C.gold }),
  ].join("");
}

function screenDinos(x, y) {
  const mx = x + SIDE;
  const my = y + TOP;
  let s = shell(x, y, { active: "TIENDA", title: "" });
  s += rect(mx + 44, my + 42, 640, 132, "url(#welcomeGrad)", "#29354c", 8);
  s += text("TIENDA DE DINOSAURIOS", mx + 70, my + 92, "pageTitleSmall");
  s += text("Cada dinosaurio se prepara como item de restauracion e inventario.", mx + 70, my + 122, "bodyText");
  s += pill("75% CRECIMIENTO", mx + 70, my + 140, 132, C.orange, "#23170e");
  s += pill("2 BASICAS + 1 SECRETA", mx + 214, my + 140, 190, C.ink, "#121a28");
  s += pill("100% NUTRIENTES", mx + 416, my + 140, 146, C.gold, "#23170e");
  s += rect(mx + 710, my + 42, 330, 132, "url(#cardGrad)", "#29354c", 8);
  s += text("CONFIGURACION GARANTIZADA", mx + 736, my + 78, "panelHead");
  s += multi(["Flags prime, sancion, dieta perfecta, mutacion infernal", "Todos convertidos con response oficial reforzado", "Registro de compra preparado para auditoria"], mx + 736, my + 106, "feedSmall", 18);
  s += text("APEX / PRIME", mx + 44, my + 230, "sectionTitle");
  dinoItems.slice(0, 4).forEach((item, i) => s += dinoBuyCard(mx + 44 + i * 292, my + 258, 260, 370, item));
  s += text("TIER 2 / TIER 3", mx + 44, my + 670, "sectionTitle");
  dinoItems.slice(4, 8).forEach((item, i) => s += dinoBuyCard(mx + 44 + i * 292, my + 698, 260, 300, item));
  return wrap("oraculo-dinosaurs", x, y, s);
}

function screenSkins(x, y) {
  const mx = x + SIDE;
  const my = y + TOP;
  let s = shell(x, y, { active: "TIENDA", title: "SKINS DEL REFUGIO", subtitle: "Presets aprobados con paletas propias para tus dinosaurios." });
  const cards = [
    ["Lavender Phantom", "omni", C.purple, "Usage: 10 uses"],
    ["Frio Artico", "carno", C.cyan, "Usage: 20 uses"],
    ["Hoja Otono", "rex", C.gold, "Usage: 1 uses"],
  ];
  cards.forEach((item, i) => {
    const px = mx + 54 + i * 340;
    s += rect(px, my + 170, 300, 430, "url(#skinStoreCard)", "#30394a", 8, { filter: "url(#cardShadow)" });
    s += pill("FORGED", px + 24, my + 200, 78, item[2], "#201327");
    s += pill("COMMON", px + 210, my + 196, 74, C.muted, "#2a2f39");
    s += img(A[item[1]], px + 28, my + 256, 244, 154, { ratio: "xMidYMid meet", clip: false });
    s += text(item[0], px + 24, my + 460, "skinTitle");
    s += text("Preset aprobado", px + 24, my + 488, "bodyText");
    s += pill(item[3], px + 24, my + 536, 130, C.gold, "#241b0d");
    s += line(px + 24, my + 586, px + 276, my + 586, "#2e3440");
    img(A.coin, px + 24, my + 606, 28, 28, { r: 14, ratio: "xMidYMid meet" });
    s += text("0", px + 62, my + 628, "price");
    s += btn("EQUIPAR", px + 162, my + 606, 116, C.green, 42);
  });
  return wrap("oraculo-skins", x, y, s);
}

function listingCard(x, y, w, h, item, idx) {
  const [name, asset, price, grow, seller] = item;
  const accent = idx % 3 === 0 ? C.orange : idx % 3 === 1 ? C.green : C.cyan;
  return [
    rect(x, y, w, h, "url(#itemCard)", "#263247", 8),
    img(A[asset], x + 18, y + 16, w - 36, 112, { ratio: "xMidYMid meet", clip: false }),
    text(name, x + 18, y + 154, "listingTitle"),
    text("Precio del dino", x + 18, y + 178, "tinyCaps"),
    text(price, x + 18, y + 202, "priceSmall", { fill: C.gold }),
    rect(x + 18, y + 222, 92, 34, "#101723", "#253149", 6),
    text(`${grow}% crecimiento`, x + 64, y + 243, "tinyCaps", { "text-anchor": "middle" }),
    rect(x + 118, y + 222, 92, 34, "#101723", "#253149", 6),
    text("100% nutrientes", x + 164, y + 243, "tinyCaps", { "text-anchor": "middle" }),
    text(`Vendedor: ${seller}`, x + 18, y + 278, "feedSmall"),
    darkBtn("DETALLE", x + 18, y + h - 42, 90, 32),
    btn("COMPRAR", x + w - 118, y + h - 42, 100, accent, 32),
  ].join("");
}

function screenMarket(x, y) {
  const mx = x + SIDE;
  const my = y + TOP;
  let s = shell(x, y, { active: "TIENDA", title: "MERCADO DEL REFUGIO", subtitle: "Publicaciones seguras, dinos listados y compras activas." });
  s += rect(mx + 44, my + 124, 230, 740, "url(#cardGrad)", "#29354c", 8);
  s += text("FILTROS", mx + 66, my + 164, "panelHead");
  ["Busqueda", "Especie", "Crecimiento", "Precio", "Moneda", "Zona"].forEach((label, i) => {
    s += rect(mx + 66, my + 190 + i * 54, 186, 38, "#111723", "#2a3447", 6);
    s += text(label, mx + 82, my + 214 + i * 54, "mutedBold");
  });
  s += btn("APLICAR", mx + 66, my + 536, 186, C.orange, 40);
  s += metric("ACTIVOS", "40", mx + 308, my + 124, 116, C.gold);
  s += metric("VALOR TOTAL", "585,973", mx + 442, my + 124, 160, C.gold);
  s += metric("GUARDADOS", "1", mx + 620, my + 124, 116, C.green);
  s += rect(mx + 308, my + 252, 780, 54, "#0b111d", "#222c3f", 8);
  s += text("Ordenar por: recientes", mx + 326, my + 286, "bodyText");
  const listings = [
    ["75% P. Carnotaurus", "carno", "90,000 AMBER", 75, "Arken"],
    ["74.87% Tenontosaurus", "tenonto", "50,000 AMBER", 74, "Falk"],
    ["100% Tenontosaurus", "tenonto", "50,000 AMBER", 100, "Rhea"],
    ["95% Dilophosaurus", "dilo", "70,000 AMBER", 95, "Mika"],
    ["Rex Titanico", "rex", "500,000 AMBER", 82, "DataSeek"],
    ["Skin Electric Purple", "omni", "8,000 AMBER", 0, "Aria"],
    ["74% Ceratosaurus", "cerato", "70,000 AMBER", 74, "Nox"],
    ["99% Stegosaurus", "stego", "220,000 AMBER", 99, "Vale"],
    ["Deinosuchus", "deino", "310,000 AMBER", 78, "Iris"],
  ];
  listings.forEach((item, i) => {
    const col = i % 3;
    const row = Math.floor(i / 3);
    s += listingCard(mx + 308 + col * 260, my + 326 + row * 210, 236, 192, item, i);
  });
  return wrap("oraculo-market", x, y, s);
}

function screenTrading(x, y) {
  const mx = x + SIDE;
  const my = y + TOP;
  let s = shell(x, y, { active: "TIENDA", title: "" });
  s += rect(mx + 80, my + 80, 720, 170, "url(#welcomeGrad)", "#29354c", 8);
  s += text("INTERCAMBIO SEGURO ENTRE JUGADORES", mx + 110, my + 126, "sectionGold");
  s += text("INTERCAMBIOS", mx + 110, my + 178, "pageTitle");
  s += coinBadge(mx + 110, my + 198, "REFUCOINS", "17,404", C.gold, A.coin);
  s += coinBadge(mx + 244, my + 198, "FICHAS", "6", C.cyan, A.rank);
  [0, 1, 2, 3].forEach((i) => s += metric(["ACTIVOS", "ENTRANTES", "COMPLETADOS", "REPUTACION"][i], "0", mx + 824 + i * 142, my + 94, 122, C.gold));
  s += rect(mx + 80, my + 282, 300, 118, "url(#warmCard)", "#29354c", 8);
  s += text("BUSCAR JUGADOR", mx + 104, my + 326, "tinyCaps");
  s += rect(mx + 104, my + 346, 204, 44, "#121722", "#303848", 8);
  s += text("Steam ID o nombre", mx + 120, my + 374, "muted");
  s += btn("?", mx + 318, my + 346, 42, C.orange, 44);
  s += rect(mx + 80, my + 430, 300, 266, "url(#cardGrad)", "#29354c", 8);
  s += text("INTERCAMBIOS", mx + 104, my + 470, "tinyCaps");
  s += rect(mx + 104, my + 492, 252, 156, "#080d16", "#2a3447", 8, { "stroke-dasharray": "4 4" });
  s += text("Aun no hay intercambios.", mx + 230, my + 582, "emptyTitle", { "text-anchor": "middle" });
  s += rect(mx + 410, my + 282, 820, 250, "url(#cardGrad)", "#4a3a24", 8);
  s += rect(mx + 430, my + 310, 780, 180, "#060a12", "#2b3447", 8, { "stroke-dasharray": "4 4" });
  s += text("Selecciona o crea un intercambio.", mx + 820, my + 408, "emptyTitle", { "text-anchor": "middle" });
  s += rect(mx + 410, my + 558, 820, 250, "url(#cardGrad)", "#4a3a24", 8);
  s += rect(mx + 430, my + 586, 780, 180, "#060a12", "#2b3447", 8, { "stroke-dasharray": "4 4" });
  s += text("Las herramientas aparecen cuando una solicitud es aceptada.", mx + 820, my + 684, "emptyTitle", { "text-anchor": "middle" });
  return wrap("oraculo-trading", x, y, s);
}

function screenLeaderboard(x, y) {
  const mx = x + SIDE;
  const my = y + TOP;
  let s = shell(x, y, { active: "RANKINGS", title: "RANKINGS DEL REFUGIO", subtitle: "Cazadores, monedas y especies usando solo registros confirmados." });
  s += metric("MUERTES PVP TOTALES", "3,474", mx + 44, my + 128, 190, C.ink);
  s += metric("MEJOR JUGADOR", "EVAXAZUKA", mx + 254, my + 128, 250, C.ink);
  s += metric("MEJOR DINOSAURIO", "Allosaurus", mx + 524, my + 128, 250, C.ink);
  s += pill("JUGADORES", mx + 960, my + 110, 110, C.gold, "#24170d");
  s += pill("DINOSAURIOS", mx + 1084, my + 110, 120, C.ink, "#121722");
  const tx = mx + 44;
  const ty = my + 266;
  s += rect(tx, ty, 1160, 48, "#111722", "#273246", 8);
  ["RANGO", "JUGADOR", "BAJAS", "MUERTES", "K/D", "DINOS GUARDADOS"].forEach((h, i) => {
    const xs = [tx + 24, tx + 120, tx + 720, tx + 845, tx + 960, tx + 1060][i];
    s += text(h, xs, ty + 30, "tinyCaps", { fill: i === 2 ? C.green : i === 3 ? C.orange : C.muted });
  });
  const names = ["EVAXAZUKA", "Efer", "id", "RanNeko", "Harlow", "Sr.telaskavara", "arch_6432", "Pobbyx", "diegomol", "sapiin25", "Mango_stick", "Morro_20", "LMORTE", "Black_Peon"];
  names.forEach((name, i) => {
    const ry = ty + 58 + i * 45;
    s += rect(tx, ry, 1160, 36, "#080d16", "#151d2d", 6);
    s += text(`#${i + 1}`, tx + 24, ry + 24, "rankNum");
    s += img(A[["emblem", "omni", "rex", "trike", "stego"][i % 5]], tx + 90, ry + 7, 24, 24, { r: 6, ratio: "xMidYMid meet" });
    s += text(name, tx + 122, ry + 23, "feedName");
    s += text(String(82 - i * 4), tx + 720, ry + 23, "okText");
    s += text(String((i * 3 + 1) % 25), tx + 845, ry + 23, "dangerText");
    s += text((2.85 + i / 3).toFixed(2), tx + 960, ry + 23, "bodyText");
    s += text(String(i % 8), tx + 1092, ry + 23, "bodyText");
  });
  return wrap("oraculo-rankings", x, y, s);
}

function screenMap(x, y) {
  const mx = x + SIDE;
  const my = y + TOP;
  let s = shell(x, y, { active: "MAPA VIVO", title: "", plain: true });
  s += rect(mx + 28, my + 32, 1238, 846, "#03050d", "#1d263a", 8, { filter: "url(#cardShadow)" });
  s += img(A.map, mx + 140, my + 82, 990, 640, { ratio: "xMidYMid meet", clip: false });
  s += rect(mx + 72, my + 72, 42, 42, "#111722", "#2f3c51", 8);
  s += text("+", mx + 93, my + 101, "mapTool", { "text-anchor": "middle" });
  s += rect(mx + 72, my + 122, 42, 42, "#111722", "#2f3c51", 8);
  s += text("-", mx + 93, my + 151, "mapTool", { "text-anchor": "middle" });
  s += rect(mx + 72, my + 172, 42, 42, "#111722", "#2f3c51", 8);
  s += text("[]", mx + 93, my + 199, "mapTool", { "text-anchor": "middle" });
  s += rect(mx + 126, my + 72, 322, 54, "#0b111d", "#222c3e", 8);
  s += pill("ZONAS", mx + 142, my + 84, 88, C.cyan, "#101722");
  s += pill("MZ MIGRACION", mx + 238, my + 84, 110, C.green, "#0d201a");
  s += pill("PZ PATRULLA", mx + 356, my + 84, 110, C.gold, "#24180d");
  s += pill("SANC", mx + 474, my + 84, 80, C.pink, "#261124");
  [[755, 225, 72, C.green], [875, 286, 64, C.green], [680, 380, 84, C.green], [1010, 350, 54, C.gold], [602, 510, 70, C.gold], [890, 520, 60, C.green], [1040, 470, 62, C.gold]].forEach(([cx, cy, r, color]) => {
    s += circle(mx + cx, my + cy, r, color, color, { opacity: 0.18, "stroke-width": 3 });
  });
  s += rect(mx + 74, my + 610, 220, 302, "#0b111d", "#283347", 8);
  s += pill("Revisar estado Prime", mx + 92, my + 628, 170, C.purple, "#211127");
  s += text("UBICACION", mx + 92, my + 698, "tinyCaps");
  s += text("ESPERANDO", mx + 220, my + 698, "okText", { "text-anchor": "end" });
  [["EJE X", "---"], ["EJE Y", "---"], ["RUMBO", "---"], ["Crecimiento", "0%"], ["Salud", "0%"], ["Resistencia", "0%"], ["Hambre", "0%"], ["Sed", "0%"]].forEach((row, i) => {
    const ry = my + 734 + i * 28;
    s += text(row[0], mx + 92, ry, "mutedBold");
    s += text(row[1], mx + 250, ry, "bodyText", { "text-anchor": "end" });
    if (i >= 3) s += progress(mx + 92, ry + 8, 158, 0, C.blue);
  });
  return wrap("oraculo-map", x, y, s);
}

const screens = [
  screenPanel,
  screenInventory,
  screenLiveDino,
  screenPunishments,
  screenRefugeCrates,
  screenDinos,
  screenSkins,
  screenMarket,
  screenTrading,
  screenLeaderboard,
  screenMap,
];

function buildSvg() {
  defs.length = 0;
  clipN = 0;
  const frames = screens.map((fn, i) => {
    const col = i % COLS;
    const row = Math.floor(i / COLS);
    return fn(PAD + col * (FW + GAP), PAD + row * (FH + GAP));
  }).join("\n");

  const staticDefs = `
    <linearGradient id="topbar" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#111c31"/><stop offset=".55" stop-color="#07101f"/><stop offset="1" stop-color="#112a55"/></linearGradient>
    <linearGradient id="mainBg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#07101d"/><stop offset=".42" stop-color="#03060d"/><stop offset="1" stop-color="#020409"/></linearGradient>
    <linearGradient id="heroMask" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#07101d" stop-opacity=".25"/><stop offset=".55" stop-color="#03060d" stop-opacity=".68"/><stop offset="1" stop-color="#03060d"/></linearGradient>
    <linearGradient id="sideFade" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#10233f"/><stop offset="1" stop-color="#07101d"/></linearGradient>
    <linearGradient id="sideBottom" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#07101d" stop-opacity="0"/><stop offset=".35" stop-color="#07101d"/><stop offset="1" stop-color="#07101d"/></linearGradient>
    <linearGradient id="welcomeGrad" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3c1d1d"/><stop offset=".4" stop-color="#0c1421"/><stop offset="1" stop-color="#050810"/></linearGradient>
    <linearGradient id="cardGrad" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#151d2c"/><stop offset=".55" stop-color="#0b111d"/><stop offset="1" stop-color="#070b13"/></linearGradient>
    <linearGradient id="warmCard" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2a171c"/><stop offset=".55" stop-color="#0b111d"/><stop offset="1" stop-color="#070b13"/></linearGradient>
    <linearGradient id="activityGrad" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#1b2535"/><stop offset=".55" stop-color="#0b111d"/><stop offset="1" stop-color="#331719"/></linearGradient>
    <linearGradient id="itemCard" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#172032"/><stop offset=".52" stop-color="#0b111d"/><stop offset="1" stop-color="#070b12"/></linearGradient>
    <linearGradient id="rareCard" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#351526"/><stop offset=".52" stop-color="#0b111d"/><stop offset="1" stop-color="#06080f"/></linearGradient>
    <linearGradient id="skinStoreCard" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#24211f"/><stop offset=".58" stop-color="#111722"/><stop offset="1" stop-color="#070b12"/></linearGradient>
    <linearGradient id="prog-00ef75" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#00ef75"/><stop offset="1" stop-color="#40ffb4"/></linearGradient>
    <linearGradient id="prog-ff7a32" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ff7a32"/><stop offset="1" stop-color="#ffd166"/></linearGradient>
    <linearGradient id="prog-3b82ff" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#3b82ff"/><stop offset="1" stop-color="#03c8ff"/></linearGradient>
    <filter id="cardShadow" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="16" stdDeviation="18" flood-color="#000000" flood-opacity=".34"/></filter>
    <filter id="btnGlow" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="0" dy="8" stdDeviation="8" flood-color="#ff7a32" flood-opacity=".22"/></filter>
  `;

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${BOARD_W}" height="${BOARD_H}" viewBox="0 0 ${BOARD_W} ${BOARD_H}">
  <defs>${staticDefs}${defs.join("")}</defs>
  <style>
    text { font-family: Arial, Helvetica, sans-serif; dominant-baseline: alphabetic; }
    .brand { font-size: 17px; font-weight: 900; letter-spacing: 2px; fill: #f8f9ff; }
    .brandBlue { font-size: 17px; font-weight: 900; letter-spacing: 2px; fill: #3b82ff; }
    .nav { font-size: 14px; font-weight: 900; letter-spacing: 1.1px; fill: #aeb7c8; }
    .navActive { font-size: 14px; font-weight: 900; letter-spacing: 1.1px; fill: #f8f9ff; }
    .tinyCaps { font-size: 9px; font-weight: 900; letter-spacing: .9px; fill: #8f99ad; }
    .coinValue { font-size: 16px; font-weight: 900; fill: #f8f9ff; }
    .profileTop { font-size: 13px; font-weight: 900; fill: #f8f9ff; }
    .profileSub { font-size: 9px; font-weight: 900; fill: #aeb7c8; }
    .bubble { font-size: 10px; font-weight: 900; fill: #04100a; }
    .activeTitle { font-size: 18px; font-weight: 900; letter-spacing: 3px; fill: #ffd166; }
    .feedName { font-size: 13px; font-weight: 900; fill: #f8f9ff; }
    .feedSmall { font-size: 10px; font-weight: 700; fill: #98a3b6; }
    .feedDino { font-size: 12px; font-weight: 900; fill: #f8f9ff; }
    .pill { font-size: 8px; font-weight: 900; letter-spacing: .7px; }
    .pageTitle { font-size: 34px; font-weight: 1000; letter-spacing: .5px; fill: #ffd166; }
    .pageTitleSmall { font-size: 28px; font-weight: 1000; letter-spacing: .4px; fill: #ffd166; }
    .pageSub { font-size: 14px; font-weight: 700; fill: #f8f9ff; }
    .heroName { font-size: 54px; font-weight: 1000; letter-spacing: 1px; fill: #ffffff; }
    .sectionGold { font-size: 13px; font-weight: 1000; letter-spacing: 1.4px; fill: #ffd166; }
    .sectionTitle { font-size: 21px; font-weight: 1000; fill: #f8f9ff; }
    .panelHead { font-size: 14px; font-weight: 1000; fill: #ffffff; }
    .bodyText { font-size: 13px; font-weight: 700; fill: #ccd4e3; }
    .muted { font-size: 12px; font-weight: 700; fill: #9aa4b8; }
    .mutedBold { font-size: 12px; font-weight: 900; fill: #9aa4b8; }
    .button { font-size: 12px; font-weight: 1000; letter-spacing: .5px; }
    .buttonLight { font-size: 12px; font-weight: 1000; fill: #f8f9ff; }
    .metricLabel { font-size: 11px; font-weight: 1000; fill: #8f99ad; }
    .metricValue { font-size: 24px; font-weight: 1000; }
    .metricBig { font-size: 32px; font-weight: 1000; fill: #ffffff; }
    .cardTitle { font-size: 20px; font-weight: 1000; fill: #ffffff; }
    .itemTitle { font-size: 17px; font-weight: 1000; fill: #ffffff; }
    .skinTitle { font-size: 21px; font-weight: 1000; fill: #ffffff; }
    .listingTitle { font-size: 13px; font-weight: 1000; fill: #ffffff; }
    .uses { font-size: 12px; font-weight: 1000; }
    .price { font-size: 20px; font-weight: 1000; fill: #ffffff; }
    .priceSmall { font-size: 12px; font-weight: 1000; fill: #ffffff; }
    .goldRight { font-size: 14px; font-weight: 1000; fill: #ffd166; }
    .crateTitle { font-size: 54px; font-weight: 1000; fill: #ffffff; }
    .emptyTitle { font-size: 15px; font-weight: 1000; fill: #d8deea; }
    .okText { font-size: 12px; font-weight: 1000; fill: #00ef75; }
    .dangerText { font-size: 12px; font-weight: 1000; fill: #ff7a32; }
    .rankNum { font-size: 12px; font-weight: 1000; fill: #ffd166; }
    .mapTool { font-size: 22px; font-weight: 1000; fill: #f8f9ff; }
    .crateMark { font-size: 42px; font-weight: 1000; }
    .footer { font-size: 11px; font-weight: 700; fill: #8f99ad; }
  </style>
  <rect width="${BOARD_W}" height="${BOARD_H}" fill="${C.board}"/>
  <text x="${PAD}" y="38" font-family="Arial, Helvetica, sans-serif" font-size="18" font-weight="900" fill="#e8fff9">ORACULO NEXUS V4 - FIGMA IMPORT BOARD</text>
  ${frames}
</svg>`;
}

function buildHtml() {
  return `<!doctype html>
<html lang="es">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Oraculo Nexus V4</title>
  <style>
    body { margin: 0; background: #05070d; color: #f8f9ff; font-family: Arial, Helvetica, sans-serif; }
    header { position: sticky; top: 0; z-index: 2; display: flex; justify-content: space-between; gap: 18px; align-items: center; padding: 14px 20px; background: linear-gradient(90deg, #111c31, #07101f, #112a55); border-bottom: 1px solid #263246; }
    h1 { margin: 0; font-size: 18px; text-transform: uppercase; letter-spacing: .8px; }
    p { margin: 4px 0 0; color: #9aa4b8; font-size: 13px; }
    a { color: #ffd166; border: 1px solid #ffd166; border-radius: 8px; padding: 9px 12px; text-decoration: none; font-weight: 900; white-space: nowrap; }
    main { padding: 18px; }
    .note { border: 1px solid #263246; border-radius: 8px; padding: 12px 14px; margin-bottom: 18px; color: #ccd4e3; background: #0b111d; }
    .board { overflow: auto; border: 1px solid #263246; border-radius: 8px; background: #03060d; }
    img { width: ${BOARD_W}px; max-width: none; display: block; }
  </style>
</head>
<body>
  <header>
    <div>
      <h1>Oraculo Nexus V4</h1>
      <p>Nuevo tablero original de Refugio Primitivo: header propio, presencia del refugio, garaje, tienda, cajas, rankings y mapa vivo.</p>
    </div>
    <a href="./oraculo-nexus-v4-import.svg" download>Descargar SVG para Figma</a>
  </header>
  <main>
    <div class="note">Para Figma arrastra <strong>oraculo-nexus-v4-import.svg</strong>. Para mirar sin Figma, esta pagina muestra el tablero completo.</div>
    <div class="board"><img src="./oraculo-nexus-v4-import.svg" alt="Oraculo Nexus V4" /></div>
  </main>
</body>
</html>`;
}

function buildReadme() {
  return `# Oraculo Nexus V4

Nuevo paquete original para Refugio Primitivo: toma la idea funcional de un panel moderno de comunidad, pero usa logo, colores, textos, monedas y assets propios del proyecto.

## Ver sin Figma

Abre:

\`ver-oraculo-nexus-v4.html\`

## Importar en Figma

Arrastra:

\`oraculo-nexus-v4-import.svg\`

## Pantallas incluidas

- Panel principal
- Inventario
- Dino en vivo
- Moderacion
- Cajas del Refugio
- Tienda de dinosaurios
- Skin store
- Mercado
- Intercambios
- Clasificaciones
- Mapa
`;
}

fs.mkdirSync(outDir, { recursive: true });
fs.writeFileSync(path.join(outDir, "oraculo-nexus-v4-import.svg"), buildSvg(), "utf8");
fs.writeFileSync(path.join(outDir, "ver-oraculo-nexus-v4.html"), buildHtml(), "utf8");
fs.writeFileSync(path.join(outDir, "README.md"), buildReadme(), "utf8");

console.log("Generated docs/figma/v4-oraculo-nexus/oraculo-nexus-v4-import.svg");
console.log("Generated docs/figma/v4-oraculo-nexus/ver-oraculo-nexus-v4.html");
