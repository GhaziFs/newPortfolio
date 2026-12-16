// Dev-only: turns a word set in Readex Pro into a grid of LED dots.
// The browser shapes the Arabic (joined letters), then each grid cell becomes a dot when enough
// of it is covered by ink. Copy the JSON printed at the bottom into src/components/hero/ledWord.ts.
import '../../src/index.css';

const params = new URLSearchParams(location.search);
const WORD = params.get('word') ?? 'شغوف';
const WEIGHT = params.get('weight') ?? '700';
const ROWS = (params.get('rows') ?? '12,14,16,18').split(',').map(Number);
const THRESHOLD = Number(params.get('t') ?? '0.42');

function rasterize(rows: number) {
  const size = 600;
  const canvas = document.createElement('canvas');
  canvas.width = size * WORD.length;
  canvas.height = size * 2;
  const ctx = canvas.getContext('2d', { willReadFrequently: true })!;
  ctx.font = `${WEIGHT} ${size}px 'Readex Pro'`;
  ctx.direction = 'rtl';
  ctx.textAlign = 'right';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = '#000';
  const baseline = size * 1.3;
  ctx.fillText(WORD, canvas.width - size * 0.2, baseline);
  const m = ctx.measureText(WORD);
  // Ink bounds, so the grid hugs the word.
  const { data, width, height } = ctx.getImageData(0, 0, canvas.width, canvas.height);
  let x0 = width, x1 = 0, y0 = height, y1 = 0;
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++)
      if (data[(y * width + x) * 4 + 3] > 0) {
        if (x < x0) x0 = x;
        if (x > x1) x1 = x;
        if (y < y0) y0 = y;
        if (y > y1) y1 = y;
      }
  const pitch = (y1 - y0 + 1) / rows;
  const cols = Math.ceil((x1 - x0 + 1) / pitch);
  const grid: string[] = [];
  for (let r = 0; r < rows; r++) {
    let line = '';
    for (let c = 0; c < cols; c++) {
      let ink = 0, n = 0;
      const sx = x0 + c * pitch, sy = y0 + r * pitch;
      for (let y = Math.floor(sy); y < sy + pitch; y += 2)
        for (let x = Math.floor(sx); x < sx + pitch; x += 2) {
          n++;
          if (x <= x1 && y <= y1 && data[(y * width + x) * 4 + 3] > 127) ink++;
        }
      line += ink / n >= THRESHOLD ? '1' : '0';
    }
    grid.push(line);
  }
  // Where the baseline falls, in rows from the top, to align the dots with the text around them.
  const baselineRow = (baseline - y0) / pitch;
  return { rows, cols, grid, baselineRow: Math.round(baselineRow * 100) / 100, advance: m.width / size };
}

function preview(r: ReturnType<typeof rasterize>) {
  const p = 10;
  const dots = r.grid
    .flatMap((line, y) => [...line].map((v, x) => (v === '1' ? `<circle cx="${x * p + p / 2}" cy="${y * p + p / 2}" r="${p * 0.4}"/>` : '')))
    .join('');
  return `<figure><svg viewBox="0 0 ${r.cols * p} ${r.rows * p}" height="${r.rows * 10}" fill="var(--color-accent-text)">${dots}</svg>
    <figcaption class="font-mono text-label text-muted" dir="ltr">${r.rows} rows × ${r.cols} cols</figcaption></figure>`;
}

document.fonts.load(`${WEIGHT} 100px 'Readex Pro'`, WORD).then(() => {
  const results = ROWS.map(rasterize);
  document.getElementById('previews')!.innerHTML =
    `<p class="text-h1 font-bold">${WORD}</p>` + results.map(preview).join('');
  document.getElementById('out')!.textContent = JSON.stringify(results);
});
