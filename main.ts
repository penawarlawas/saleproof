import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const entryDirectory = fileURLToPath(new URL('.', import.meta.url));
const outputDirectory = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

function stageDirectory(name: string): void {
  const source = join(entryDirectory, name);
  if (existsSync(source)) cpSync(source, join(outputDirectory, name), { recursive: true });
}

mkdirSync(outputDirectory, { recursive: true });
for (const directory of ['app', 'screenshots']) stageDirectory(directory);

const dossier = buildDossier(outputDirectory, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
});
writeFileSync(join(outputDirectory, 'dossier.json'), dossier);
