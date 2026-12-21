import sharp from '../web/node_modules/sharp/lib/index.js';
import path from 'node:path';
import {writeFile,mkdir} from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const assets = fileURLToPath(new URL('../web/public/history-map/', import.meta.url));
const { data: mask, info: { width, height } } = await sharp(path.join(assets, 'east-asia-land-mask.png')).greyscale().raw().toBuffer({ resolveWithObject: true });
const relief = await sharp(path.join(assets, "east-asia-relief.webp")).removeAlpha().raw().toBuffer();
const land = Uint8Array.from(mask, value => value > 127 ? 1 : 0);
const distance = new Float32Array(land.length).fill(10000);
for (let y = 1; y < height - 1; y++) {
  for (let x = 1; x < width - 1; x++) {
    const i = y * width + x;
    if (land[i] !== land[i-1] || land[i] !== land[i+1] || land[i] !== land[i-width] || land[i] !== land[i+width]) distance[i] = 0;
  }
}
for (let y = 1; y < height - 1; y++) {
  for (let x = 1; x < width - 1; x++) {
    const i = y * width + x;
    distance[i] = Math.min(distance[i], distance[i-1]+1, distance[i-width]+1, distance[i-width-1]+1.414, distance[i-width+1]+1.414);
  }
}
for (let y = height - 2; y >= 1; y--) {
  for (let x = width - 2; x >= 1; x--) {
    const i = y * width + x;
    distance[i] = Math.min(distance[i], distance[i+1]+1, distance[i+width]+1, distance[i+width-1]+1.414, distance[i+width+1]+1.414);
  }
}
let state = 42;
function random() { state = (Math.imul(1664525, state) + 1013904223) >>> 0; return state / 4294967296; }
const pixels = Buffer.alloc(land.length * 3);
const coast = Buffer.alloc(land.length * 4);
for (let y = 0; y < height; y++) {
  for (let x = 0; x < width; x++) {
    const i = y * width + x;
    const d = distance[i];
    const grain = (random() - .5) * 9 + 3 * Math.sin(x / 37) * Math.cos(y / 53);
    const shallows = Math.exp(-d / 65);
    const contour = [12, 26, 48, 82].some(line => Math.abs(d - line) < .85);
    let rgb = land[i] ? [230, 218, 175] : [40 + 47*shallows, 87 + 43*shallows, 111 + 26*shallows];
    if (land[i] && d < 11) rgb = [215, 197, 151];
    if (!land[i] && contour) rgb = rgb.map(v => v + 14);
    if (d < 1.1) rgb = [53, 68, 57];
    for (let c = 0; c < 3; c++) pixels[i*3+c] = Math.max(0, Math.min(255, rgb[c] + grain));
    // Restore the inked shoreline above the political colour layer.
    if (d < 2.1) {
      coast[i*4] = 45; coast[i*4+1] = 59; coast[i*4+2] = 48; coast[i*4+3] = d < 1.1 ? 215 : 90;
    }
  }
}
const waves = [];
const hills = [];
// Pick illustrative ridges from relief contrast in the existing terrain image.
// The drawings are generalized at map scale and do not represent surveyed mountain locations.
for (let y = 40; y < height - 30; y += 75) {
  for (let x = 40; x < width - 30; x += 83) {
    const px = Math.round(x + (random() - .5) * 48);
    const py = Math.round(y + (random() - .5) * 48);
    const i = py * width + px;
    if (!land[i] || distance[i] < 20) continue;
    let sum = 0, squares = 0, count = 0;
    for (let dy = -9; dy <= 9; dy += 3) {
      for (let dx = -9; dx <= 9; dx += 3) {
        const value = relief[((py+dy)*width+px+dx)*3];
        sum += value; squares += value*value; count++;
      }
    }
    const contrast = Math.sqrt(Math.max(0, squares/count - (sum/count)**2));
    if (contrast < 9 || random() > Math.min(.78, contrast/28)) continue;
    const size = (.72 + random() * .45).toFixed(2);
    hills.push(`<g transform="translate(${px} ${py}) scale(${size})" opacity=".42"><path d="M-22 9L-9 -10L1 8L13 -8L25 9Z" fill="#f3e3b6" stroke="#685f42" stroke-width="1.4" stroke-linejoin="round"/><path d="M-9 -10L-5 9H1ZM13 -8L18 9H25Z" fill="#8a7852"/><path d="M-20 13h43" fill="none" stroke="#837451" stroke-width="1" stroke-linecap="round"/></g>`);
  }
}
for (let y = 42; y < height - 34; y += 45) {
  for (let x = 30; x < width - 36; x += 76) {
    const px = Math.round(x + (random() - .5) * 30);
    const py = Math.round(y + (random() - .5) * 21);
    const i = py * width + px;
    if (land[i] || distance[i] < 33) continue;
    waves.push(`<g transform="translate(${px} ${py})" opacity="${(.13 + random()*.13).toFixed(2)}"><path d="M-14 0q7 -6 14 0t14 0 M-5 7q6 -4 12 0"/></g>`);
  }
}
const waveArt = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}"><g fill="none" stroke="#c6e1df" stroke-width="1.6" stroke-linecap="round">${waves.join('')}</g></svg>`);
await sharp(pixels, { raw: { width, height, channels: 3 } }).composite([{ input: waveArt }]).webp({ quality: 92 }).toFile(path.join(assets, 'east-asia-strategy.webp'));
const hillArt = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">${hills.join('')}</svg>`);
await mkdir(path.join(assets,"hd"),{recursive:true});
await writeFile(path.join(assets,"hd/hills.svg"),hillArt);
await writeFile(path.join(assets,"hd/waves.svg"),waveArt);
await sharp(coast, { raw: { width, height, channels: 4 } }).composite([{ input: hillArt }]).png().toFile(path.join(assets, 'east-asia-strategy-coast.png'));

