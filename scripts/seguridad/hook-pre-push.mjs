#!/usr/bin/env node
/**
 * Bloquea push forzado y vuelve a pasar el escáner anti-malware.
 * No usa force push bajo ninguna circunstancia.
 */
import { spawnSync } from "node:child_process";
import { join } from "node:path";
import { createInterface } from "node:readline";

const argv = process.argv.slice(2).join(" ");
if (/(^|\s)(-f|--force|--force-with-lease|--force-if-includes)(\s|=|$)/.test(argv)) {
  console.error("[pre-push] Push forzado bloqueado por política de seguridad del repo.");
  process.exit(1);
}

// También detectar force push vía refs (historia no fast-forward)
const rl = createInterface({ input: process.stdin, crlfDelay: Infinity });
const ceros = "0".repeat(40);

for await (const linea of rl) {
  const partes = linea.trim().split(/\s+/);
  if (partes.length < 4) continue;
  const [, localSha, , remoteSha] = partes;
  if (!localSha || localSha === ceros) continue; // delete
  if (!remoteSha || remoteSha === ceros) continue; // nuevo branch
  const ancestro = spawnSync("git", ["merge-base", "--is-ancestor", remoteSha, localSha], {
    stdio: "ignore",
  });
  if (ancestro.status !== 0) {
    console.error(
      "[pre-push] Se detectó un push no fast-forward (equivalente a force push). Bloqueado.",
    );
    console.error(
      "[pre-push] Si necesitas publicar un historial limpio, crea un repo nuevo o coordina con el equipo; no uses --force.",
    );
    process.exit(1);
  }
}

const scan = spawnSync(process.execPath, [join(process.cwd(), "scripts/seguridad/scan-malware.mjs")], {
  stdio: "inherit",
});
if (scan.status !== 0) {
  console.error("[pre-push] Push bloqueado por el escáner anti-malware.");
  process.exit(scan.status ?? 1);
}

process.exit(0);
