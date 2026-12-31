// Planche rapide d'images fixes sans rendre la vidéo.
// Usage : node outils/vues.mjs <composition> <dossier_bundle> <dossier_sortie> [echelle] t1 t2 ...
import {openBrowser, renderStill, selectComposition} from '@remotion/renderer';
import {execSync} from 'node:child_process';
import {mkdirSync, rmSync} from 'node:fs';
const [id, serveUrl, out, ech, ...ts] = process.argv.slice(2);
const browserExecutable = '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell';
rmSync(`${out}/i`, {recursive: true, force: true});
mkdirSync(`${out}/i`, {recursive: true});
const puppeteerInstance = await openBrowser('chrome', {browserExecutable});
const composition = await selectComposition({serveUrl, id, browserExecutable, puppeteerInstance});
const file = ts.map((t, i) => [Number(t), i]);
await Promise.all([1, 2, 3, 4].map(async () => {
  for (let x; (x = file.shift()); )
    await renderStill({composition, serveUrl, puppeteerInstance, browserExecutable, scale: Number(ech), imageFormat: 'jpeg', frame: Math.min(composition.durationInFrames - 1, Math.round(x[0] * 30)), output: `${out}/i/${String(x[1]).padStart(3, '0')}.jpg`});
}));
await puppeteerInstance.close({silent: true});
execSync(`ffmpeg -v error -y -pattern_type glob -i '${out}/i/*.jpg' -vf tile=6x${Math.ceil(ts.length / 6)} -frames:v 1 ${out}/planche.jpg`);
