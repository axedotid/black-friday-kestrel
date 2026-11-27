// Hand-in program for black-friday-deal-finder-01 (Node 22+, standard library only).
// The site itself is plain files in app/: no build, no server-side rendering, no network.
// This program stages app/ and screenshots/ into the output directory and asks the kit's
// vendored frontend library to write the dossier the judge reads.

import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const repo = fileURLToPath(new URL('.', import.meta.url));
const output = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(output, { recursive: true });
cpSync(join(repo, 'app'), join(output, 'app'), { recursive: true });
mkdirSync(join(output, 'screenshots'), { recursive: true });
if (existsSync(join(repo, 'screenshots'))) {
  cpSync(join(repo, 'screenshots'), join(output, 'screenshots'), { recursive: true });
}

// Preflight the staged files so a missing or oversized capture fails here, not at grading.
const shotDir = join(output, 'screenshots');
const shots = readdirSync(shotDir).filter((name) => /\.(png|jpe?g)$/i.test(name));
if (shots.length < 3 || shots.length > 4) {
  throw new Error(`screenshots/ needs 3 or 4 images, found ${shots.length}`);
}
for (const name of shots) {
  const size = statSync(join(shotDir, name)).size;
  if (size === 0 || size > 262144) throw new Error(`screenshot ${name} is ${size} bytes`);
}

const dossier = buildDossier(output, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
});
writeFileSync(join(output, 'dossier.json'), dossier);
console.log(`Kestrel Deal Desk staged to ${output}: ${shots.length} screenshots, ${dossier.byteLength} dossier bytes`);
