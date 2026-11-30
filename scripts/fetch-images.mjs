// Downloads every file listed in scripts/wix-media.json into public/.
// Already-downloaded files are skipped, so it is safe to run again.
import { readFile, writeFile, mkdir, access } from 'node:fs/promises';
import { dirname, join } from 'node:path';

const manifest = JSON.parse(await readFile('scripts/wix-media.json', 'utf8'));
const MAX_BYTES = 90 * 1024 * 1024; // GitHub refuses files over 100 MB
let ok = 0, skipped = 0;
const failed = [];

for (const [path, source] of Object.entries(manifest)) {
  const dest = join('public', path);
  try { await access(dest); skipped++; continue; } catch {}
  try {
    const res = await fetch(source);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const buf = Buffer.from(await res.arrayBuffer());
    if (buf.length > MAX_BYTES) throw new Error(`too large (${Math.round(buf.length / 1e6)} MB)`);
    await mkdir(dirname(dest), { recursive: true });
    await writeFile(dest, buf);
    ok++;
  } catch (err) {
    failed.push(`${path} <- ${source}: ${err.message}`);
  }
}

console.log(`Downloaded ${ok}, already present ${skipped}, failed ${failed.length}`);
if (failed.length) console.log(failed.join('\n'));
