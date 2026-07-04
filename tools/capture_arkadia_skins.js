const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const ROOT = path.resolve(__dirname, '..');
const OUT_ROOT = path.join(ROOT, 'arkadia_captures');
const RAW_DIR = path.join(OUT_ROOT, 'raw');

const SPECIES = [
  'Allosaurus',
  'Beipiaosaurus',
  'Carnotaurus',
  'Ceratosaurus',
  'Deinosuchus',
  'Diabloceratops',
  'Dilophosaurus',
  'Dryosaurus',
  'Gallimimus',
  'Herrerasaurus',
  'Hypsilophodon',
  'Maiasaura',
  'Omniraptor',
  'Pachycephalosaurus',
  'Pteranodon',
  'Stegosaurus',
  'Tenontosaurus',
  'Triceratops',
  'Troodon',
  'Tyrannosaurus',
];

const PALETTES = [
  {
    name: 'default',
    colors: null,
  },
  {
    name: 'red_black',
    colors: {
      body: '#8e1717',
      markings: '#111111',
      flank: '#c34b2f',
      underbelly: '#f0c6a0',
      detail1: '#ffd166',
      male_display: '#ff2a2a',
      eyes: '#ffcf33',
    },
  },
  {
    name: 'blue_white',
    colors: {
      body: '#1f5fbf',
      markings: '#0b1733',
      flank: '#4fb3ff',
      underbelly: '#e8f3ff',
      detail1: '#80ffea',
      male_display: '#2357ff',
      eyes: '#9be7ff',
    },
  },
  {
    name: 'green_gold',
    colors: {
      body: '#2f7d32',
      markings: '#12351a',
      flank: '#6aa84f',
      underbelly: '#d7e7b1',
      detail1: '#ffd54a',
      male_display: '#caa01a',
      eyes: '#ffe76b',
    },
  },
  {
    name: 'purple_cyan',
    colors: {
      body: '#6531a8',
      markings: '#170d2e',
      flank: '#9656d9',
      underbelly: '#d7c7ff',
      detail1: '#35f2ff',
      male_display: '#00bcd4',
      eyes: '#7efcff',
    },
  },
  {
    name: 'white_orange',
    colors: {
      body: '#e8e1d5',
      markings: '#40342d',
      flank: '#f47b20',
      underbelly: '#fff4dd',
      detail1: '#ffbf47',
      male_display: '#d9480f',
      eyes: '#ff8c1a',
    },
  },
];

const SPECIES_TO_CAPTURE = process.env.CAPTURE_SPECIES
  ? SPECIES.filter((species) => process.env.CAPTURE_SPECIES.split(',').includes(species))
  : SPECIES;
const PALETTES_TO_CAPTURE = process.env.CAPTURE_PALETTES
  ? PALETTES.filter((palette) => process.env.CAPTURE_PALETTES.split(',').includes(palette.name))
  : PALETTES;
const VIEWPORT_WIDTH = Number(process.env.CAPTURE_VIEWPORT_WIDTH || 1920);
const VIEWPORT_HEIGHT = Number(process.env.CAPTURE_VIEWPORT_HEIGHT || 1200);
const HEIGHT_FILL = String(process.env.CAPTURE_HEIGHT_FILL || 0.42);

function safeName(value) {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '');
}

async function waitForMesh(page, species) {
  await page.waitForFunction(
    (target) => {
      const text = document.getElementById('mesh-status')?.textContent || '';
      return text.includes(target) && text.includes('✓');
    },
    species,
    { timeout: 90000 }
  );
  await page.waitForTimeout(1200);
}

async function setSpecies(page, species) {
  await page.selectOption('#species-select', species);
  await waitForMesh(page, species);
}

async function applyPalette(page, palette) {
  if (!palette.colors) {
    await page.click('#btn-reset');
    await page.waitForTimeout(500);
    return;
  }

  await page.evaluate((colors) => {
    for (const [slot, hex] of Object.entries(colors)) {
      const input = document.querySelector(`input[type="color"][data-slot="${slot}"]`);
      if (!input) continue;
      input.value = hex;
      input.dispatchEvent(new Event('input', { bubbles: true }));
      input.dispatchEvent(new Event('change', { bubbles: true }));
    }
  }, palette.colors);
  await page.waitForTimeout(500);
}

async function saveCanvas(page, filePath) {
  const base64 = await page.evaluate(() => {
    const canvas = document.querySelector('canvas#viewport');
    return canvas.toDataURL('image/png').split(',')[1];
  });
  fs.writeFileSync(filePath, Buffer.from(base64, 'base64'));
}

async function main() {
  fs.mkdirSync(RAW_DIR, { recursive: true });

  const browser = await chromium.launch({
    headless: true,
    executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
    args: [
      '--use-gl=swiftshader',
      '--ignore-gpu-blocklist',
      '--disable-blink-features=AutomationControlled',
    ],
  });

  const page = await browser.newPage({
    viewport: { width: VIEWPORT_WIDTH, height: VIEWPORT_HEIGHT },
    deviceScaleFactor: 1,
    userAgent:
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/137.0.0.0 Safari/537.36',
    extraHTTPHeaders: {
      'Accept-Language': 'es-ES,es;q=0.9,en;q=0.8',
    },
  });

  await page.addInitScript(() => {
    const originalGetContext = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function getContext(type, attrs) {
      if (type === 'webgl' || type === 'webgl2' || type === 'experimental-webgl') {
        attrs = Object.assign({}, attrs || {}, {
          preserveDrawingBuffer: true,
          alpha: true,
          premultipliedAlpha: false,
        });
      }
      return originalGetContext.call(this, type, attrs);
    };
  });

  await page.route('**/assets/vendor/three.module.js', async (route) => {
    const response = await route.fetch();
    let source = await response.text();
    source += `
;{
  const __arkadiaAdd = Object3D.prototype.add;
  Object3D.prototype.add = function addWithoutCaptureFloor(...objects) {
    return __arkadiaAdd.call(this, ...objects.filter((object) => {
      const type = object && object.geometry && object.geometry.type;
      return type !== 'CircleGeometry' && type !== 'RingGeometry';
    }));
  };
}
`;
    await route.fulfill({
      status: 200,
      contentType: 'application/javascript',
      body: source,
    });
  });

  await page.route('**/skin/index.inline1.module.js*', async (route) => {
    const response = await route.fetch();
    let source = await response.text();
    source = source.replace(
      'controls.autoRotate = true; controls.autoRotateSpeed = 0.45;',
      'controls.autoRotate = false; controls.autoRotateSpeed = 0.45;'
    );
    source = source.replace('const HEIGHT_FILL = 0.30;', `const HEIGHT_FILL = ${HEIGHT_FILL};`);
    await route.fulfill({
      status: 200,
      contentType: 'application/javascript',
      body: source,
    });
  });

  await page.goto('https://arkadiasurvival.com/skin/?embedded=1&v=2', {
    waitUntil: 'domcontentloaded',
    timeout: 60000,
  });
  await page.waitForSelector('canvas#viewport', { timeout: 30000 });
  await waitForMesh(page, 'Tyrannosaurus');

  for (const species of SPECIES_TO_CAPTURE) {
    await setSpecies(page, species);
    for (const palette of PALETTES_TO_CAPTURE) {
      await applyPalette(page, palette);
      const filename = `${safeName(species)}__${palette.name}.png`;
      const filePath = path.join(RAW_DIR, filename);
      await saveCanvas(page, filePath);
      console.log(`saved ${filename}`);
    }
  }

  await browser.close();
  console.log(`done ${SPECIES_TO_CAPTURE.length * PALETTES_TO_CAPTURE.length} captures`);
}

main().catch((error) => {
  console.error(error.stack || error);
  process.exit(1);
});
