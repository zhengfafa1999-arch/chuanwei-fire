// Render the product photographs with Indonesian callouts, before the site's watermark step.
// Run with Playwright and local Edge available. Pass a directory to render comparison copies.
const fs = require('node:fs/promises');
const path = require('node:path');
const { chromium } = require('playwright');

const sources = path.join(__dirname, '..', 'assets', 'products', 'alibaba-20261023');
const output = process.argv[2] ? path.resolve(process.argv[2]) : sources;
// Point coordinates refer to the original 800 × 800 hero photographs. Each
// leader starts at the indicated feature and ends at its numbered marker.
const figures = [
  {
    slug: 'grooved-concentric-reducers', title: 'Reduser konsentris beralur',
    parts: [
      ['Leher atas', [516, 324], [614, 247]],
      ['Bahu tirus', [242, 394], [116, 380]],
      ['Leher bawah', [424, 502], [483, 589]]
    ]
  },
  {
    slug: 'grooved-equal-tees', title: 'Tee beralur berdiameter sama', subtitle: 'Tiga sambungan beralur',
    parts: [['Alur pada ujung cabang', [366, 584], [214, 662]]]
  },
  {
    slug: 'grooved-flange-adapters', title: 'Adaptor flensa beralur',
    parts: [
      ['Lubang tengah', [422, 92], [500, 47]],
      ['Lubang baut', [314, 149], [214, 110]]
    ]
  },
  {
    slug: 'horizontal-single-stage-fire-pumps', title: 'Pompa kebakaran horizontal', subtitle: 'Konfigurasi satu tahap',
    parts: [
      ['Sambungan flensa', [98, 335], [47, 242]],
      ['Motor horizontal', [533, 335], [640, 171]],
      ['Pelat dasar bersama', [394, 567], [338, 681]]
    ]
  },
  {
    slug: 'threaded-mechanical-tees', title: 'Tee mekanis berulir',
    parts: [['Lubang cabang berulir dalam', [357, 351], [286, 198]]]
  }
];

function markup(figure, photograph) {
  const pointScale = 750 / 800;
  const markers = figure.parts.map(([, target, label], index) => {
    const [x, y] = target.map(value => value * pointScale);
    const [lx, ly] = label.map(value => value * pointScale);
    const length = Math.hypot(lx - x, ly - y);
    const rotation = Math.atan2(ly - y, lx - x);
    return `<span class="line" style="left:${x}px;top:${y}px;width:${length}px;transform:rotate(${rotation}rad)"></span>
      <span class="point" style="left:${x}px;top:${y}px"></span>
      <span class="marker" style="left:${lx}px;top:${ly}px">${index + 1}</span>`;
  }).join('');
  const legend = figure.parts.map(([label], index) => `<li><b>${index + 1}</b>${label}</li>`).join('');
  return `<!doctype html><html lang="id"><meta charset="utf-8"><style>
    * { box-sizing:border-box }
    body { width:750px;height:1000px;margin:0;color:#102c45;background:white;font-family:Arial,sans-serif }
    header { height:118px;display:flex;flex-direction:column;justify-content:center;padding:0 34px;border-top:7px solid #122f4a }
    h1 { font-size:38px;line-height:1.12;letter-spacing:-.7px;margin:0 }
    header p { margin:6px 0 0;font-size:22px;color:#435e72 }
    figure { margin:0 }
    .photo { position:relative;width:750px;height:750px }
    .photo img { display:block;width:100%;height:100% }
    .line,.point,.marker { position:absolute;display:block }
    .line { height:2px;background:#102c45;box-shadow:0 0 0 1px #fff;transform-origin:0 0 }
    .point,.marker { transform:translate(-50%,-50%);border-radius:50%;border:2px solid white;background:#102c45 }
    .point { width:10px;height:10px }
    .marker { color:white;width:34px;height:34px;font-size:21px;font-weight:bold;text-align:center;line-height:30px }
    ol { display:flex;gap:22px;align-items:flex-start;margin:10px 28px 0;padding:18px 0 0;border-top:2px solid #c4d1db;list-style:none }
    li { display:flex;align-items:baseline;gap:8px;font-size:22px;font-weight:bold;line-height:1.15;flex:1 }
    li b { display:inline-block;border-radius:50%;background:#102c45;color:white;min-width:26px;height:26px;font-size:17px;line-height:26px;text-align:center }
  </style><header><h1>${figure.title}</h1>${figure.subtitle ? '<p>' + figure.subtitle + '</p>' : ''}</header>
    <figure><div class="photo"><img src="data:image/webp;base64,${photograph.toString('base64')}" alt="${figure.title}">${markers}</div>
    <figcaption><ol>${legend}</ol></figcaption></figure></html>`;
}

async function render() {
  const browser = await chromium.launch(process.env.EDGE_PATH ? { executablePath: process.env.EDGE_PATH } : { channel: 'msedge' });
  try {
    const page = await browser.newPage({ viewport: { width:750, height:1000 }, deviceScaleFactor:1 });
    const session = await page.context().newCDPSession(page);
    for (const figure of figures) {
      const original = await fs.readFile(path.join(sources, figure.slug, 'hero.webp'));
      await page.setContent(markup(figure, original));
      await page.locator('img').evaluate(async img => {
        await img.decode();
        if (img.naturalWidth !== 800 || img.naturalHeight !== 800) throw new Error('Check callout positions for the updated product photograph.');
      });
      const { data } = await session.send('Page.captureScreenshot', { format:'webp',quality:94 });
      const folder = path.join(output, figure.slug);
      await fs.mkdir(folder, { recursive:true });
      // Published figures may have an additional rights watermark. Never overwrite them.
      await fs.writeFile(path.join(folder, 'features-id.webp'), Buffer.from(data, 'base64'), { flag:'wx' });
      console.log(figure.slug);
    }
  } finally {
    await browser.close();
  }
}

render().catch(error => { console.error(error); process.exitCode = 1; });
