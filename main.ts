// Twin Postcards: The Lantern Atlas — entry program (v2, four scenes).
// Copies game/ and screenshots/ into the output directory and writes
// dossier.json with the kit's buildDossier, byte for byte deterministic.
import { cpSync, mkdirSync, readdirSync, statSync, writeFileSync, chmodSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const repoDir = dirname(fileURLToPath(import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';

const DOSSIER_CAPS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 48 * 1024 * 1024,
  game_path_max_bytes: 1000,
};

function copyTreeWorldReadable(from: string, to: string): void {
  mkdirSync(to, { recursive: true });
  for (const entry of readdirSync(from, { withFileTypes: true })) {
    const src = join(from, entry.name);
    const dst = join(to, entry.name);
    if (entry.isDirectory()) {
      copyTreeWorldReadable(src, dst);
    } else if (entry.isFile()) {
      cpSync(src, dst);
      chmodSync(dst, 0o644);
    }
  }
}

function main(): void {
  mkdirSync(outputDir, { recursive: true });
  copyTreeWorldReadable(join(repoDir, 'game'), join(outputDir, 'game'));
  copyTreeWorldReadable(join(repoDir, 'screenshots'), join(outputDir, 'screenshots'));
  const dossier = buildDossier(repoDir, DOSSIER_CAPS);
  const dossierPath = join(outputDir, 'dossier.json');
  writeFileSync(dossierPath, dossier);
  chmodSync(dossierPath, 0o644);
  const shotCount = readdirSync(join(repoDir, 'screenshots')).filter((n) => !n.startsWith('.')).length;
  const gameBytes = statSync(join(repoDir, 'game', 'index.html')).size;
  console.log(`lantern-atlas: copied game/ (${gameBytes} byte index) and ${shotCount} screenshots, dossier ${dossier.length} bytes -> ${outputDir}`);
}

main();
