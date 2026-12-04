// Downloads the design assets exported from Figma into public/assets.
// Figma MCP asset URLs expire ~7 days after export. Once a deployment exists,
// set ASSET_FALLBACK_ORIGIN (e.g. https://zenin.vercel.app) so later builds can
// copy the same files from the live site instead.
import { mkdir, writeFile, access } from 'node:fs/promises';
import { dirname, join } from 'node:path';

const F = 'https://www.figma.com/api/mcp/asset/';
const hero = F + 'f2043385-30f5-4cc6-9fad-d1892516c82e/';
const adv = F + 'e6fa25b1-e032-4d3d-9486-9eaa37b54e04/';
const testi = F + '0107ee13-09fb-4624-acb5-50b68d3b8a16/';
const green = F + 'f39464b2-fd05-4437-b17f-abd2a7b481f9/';
const partners = F + 'ca05d565-f5c4-4365-b2ce-44f6ad027240/';
const footer = F + '58edf662-04b6-44e2-9476-ddf68f53fa1e/';

export const ASSETS = {
  'hero/waves.png': hero + 'a31a5.png',
  'hero/speaker.png': hero + '4013f.png',
  'hero/avatar-1.png': hero + '2bb71.png',
  // the original 4066b export was an empty 32px PNG; this is the source photo (re-exported 2026-12-04)
  'hero/avatar-2.png': 'https://www.figma.com/api/mcp/asset/a33d9304-12d4-4347-bc92-c48d5dd4302a',
  'hero/avatar-3.png': hero + '3f532.png',
  'hero/hotspot.svg': hero + '089e7.svg',
  'hero/star.svg': hero + '82c78.svg',
  'icons/arrow-up.svg': hero + '8e08b.svg',
  'logomark.svg': hero + 'b808e.svg',

  'adv/speaker-green.png': adv + 'ab66f.png',
  'adv/speaker-violet.png': adv + '7233b.png',
  'adv/dots.svg': adv + '8f662.svg',
  'adv/hotspot.svg': adv + 'a7f3c.svg',
  'adv/ring.svg': adv + 'bdd73.svg',
  'adv/dot.svg': adv + '7d301.svg',
  'adv/line.svg': adv + 'cc079.svg',
  'icons/arrow-right-dark.svg': adv + '2b25f.svg',
  'icons/arrow-up-alt.svg': adv + '56d2c.svg',

  'testi/avatar-1.png': testi + '63005.png',
  'testi/avatar-2.png': testi + 'dfa1b.png',
  'testi/avatar-3.png': testi + 'e5d92.png',
  'testi/logo-boltshift.svg': testi + '6c12d.svg',
  'testi/logo-lightbox.svg': testi + '38a7f.svg',
  'testi/logo-spherule.svg': testi + 'd2970.svg',
  'testi/pattern.svg': testi + '7e20c.svg',
  'icons/chev-left.svg': testi + 'c3c43.svg',
  'icons/chev-right.svg': testi + '38fe9.svg',

  'green/speakers.png': green + 'c65c7.png',
  'green/thumb.png': green + '6c73e.png',
  'green/hotspot.svg': green + '2aec2.svg',
  'dots.svg': green + 'df34d.svg',

  'partners/tower.png': partners + '14ec3.png',
  'partners/hotspot.svg': partners + '69d0d.svg',

  'footer/youtube.svg': footer + '8b93b.svg',
  'footer/tiktok.svg': footer + '3826e.svg',
  'footer/instagram.svg': footer + 'cde90.svg',
};

const OUT = join(process.cwd(), 'public', 'assets');
const fallback = process.env.ASSET_FALLBACK_ORIGIN;

async function exists(p) {
  try { await access(p); return true; } catch { return false; }
}

async function get(url) {
  const res = await fetch(url, { redirect: 'follow' });
  if (!res.ok) throw new Error(`${res.status} ${url}`);
  const buf = Buffer.from(await res.arrayBuffer());
  if (buf.length < 50) throw new Error(`empty file from ${url}`);
  return buf;
}

let failed = 0;
await Promise.all(
  Object.entries(ASSETS).map(async ([path, url]) => {
    const dest = join(OUT, path);
    if (await exists(dest)) return;
    await mkdir(dirname(dest), { recursive: true });
    const sources = [url];
    if (fallback) sources.push(`${fallback.replace(/\/$/, '')}/assets/${path}`);
    for (const src of sources) {
      try {
        await writeFile(dest, await get(src));
        console.log('asset ok', path, src === url ? '(figma)' : '(fallback)');
        return;
      } catch (e) {
        console.warn('asset retry', path, e.message);
      }
    }
    failed++;
    console.error('asset FAILED', path);
  }),
);
if (failed) {
  console.error(`${failed} assets could not be downloaded`);
  process.exit(1);
}
