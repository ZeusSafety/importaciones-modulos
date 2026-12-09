#!/usr/bin/env node
import { spawnSync } from "node:child_process";
import { join } from "node:path";

const scan = spawnSync(process.execPath, [join(process.cwd(), "scripts/seguridad/scan-malware.mjs")], {
  stdio: "inherit",
});

if (scan.status !== 0) {
  console.error("[pre-commit] Commit bloqueado por el escáner anti-malware.");
  process.exit(scan.status ?? 1);
}

process.exit(0);
