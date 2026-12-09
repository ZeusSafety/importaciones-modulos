#!/usr/bin/env node
import { chmodSync, copyFileSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "../..");
const hooksDir = join(root, ".git", "hooks");

if (!existsSync(join(root, ".git"))) {
  console.warn("[seguridad] No hay .git; se omite la instalación de hooks.");
  process.exit(0);
}

mkdirSync(hooksDir, { recursive: true });

const wrappers = {
  "pre-commit": `#!/bin/sh
# Instalado por scripts/seguridad/install-hooks.mjs — no editar a mano.
cd "$(git rev-parse --show-toplevel)" || exit 1
exec node scripts/seguridad/hook-pre-commit.mjs
`,
  "pre-push": `#!/bin/sh
# Instalado por scripts/seguridad/install-hooks.mjs — no editar a mano.
cd "$(git rev-parse --show-toplevel)" || exit 1
exec node scripts/seguridad/hook-pre-push.mjs "$@"
`,
};

for (const [nombre, contenido] of Object.entries(wrappers)) {
  const destino = join(hooksDir, nombre);
  writeFileSync(destino, contenido.replace(/\r\n/g, "\n"), "utf8");
  try {
    chmodSync(destino, 0o755);
  } catch {
    // Windows puede ignorar chmod; Git Bash igual ejecuta el hook.
  }
}

// Copia de referencia versionada
const refDir = join(root, ".githooks");
mkdirSync(refDir, { recursive: true });
for (const nombre of Object.keys(wrappers)) {
  copyFileSync(join(hooksDir, nombre), join(refDir, nombre));
}

console.log("[seguridad] Hooks pre-commit y pre-push instalados (anti-malware + sin force push).");
