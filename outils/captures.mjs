// Captures d'images clés pour vérifier un rendu.
// Usage : node outils/captures.mjs <composition> <dossier> <sec1> <sec2> ...
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import path from 'node:path';
import fs from 'node:fs';

const [id, dir, ...secs] = process.argv.slice(2);
fs.mkdirSync(dir, {recursive: true});
const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts')});
// PROPS='{"lecon":2}' : props de la composition (ex. la leçon de « Cours »)
const inputProps = process.env.PROPS ? JSON.parse(process.env.PROPS) : {};
const composition = await selectComposition({serveUrl, id, inputProps});
for (const sec of secs) {
  const frame = Math.min(composition.durationInFrames - 1, Math.round(Number(sec) * composition.fps));
  const output = path.join(dir, `${id}-${String(sec).replace('.', '_')}.png`);
  await renderStill({serveUrl, composition, inputProps, frame, output, scale: 0.5, onBrowserLog: process.env.LOGS ? (l) => console.log('[navigateur]', l.type, l.text) : undefined, chromiumOptions: process.env.GL ? {gl: process.env.GL} : undefined});
  console.log(output);
}
