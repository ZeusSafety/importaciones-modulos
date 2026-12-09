#!/usr/bin/env node
/**
 * Hook de Cursor: bloquea force push y ejecución de cargadores sospechosos.
 */
import { readFileSync } from "node:fs";

let input = "";
try {
  input = readFileSync(0, "utf8");
} catch {
  input = "";
}

let payload = {};
try {
  payload = JSON.parse(input || "{}");
} catch {
  payload = {};
}

const command = String(payload.command || "");

function deny(userMessage, agentMessage) {
  process.stdout.write(
    JSON.stringify({
      permission: "deny",
      user_message: userMessage,
      agent_message: agentMessage,
    }),
  );
  process.exit(0);
}

function allow() {
  process.stdout.write(JSON.stringify({ permission: "allow" }));
  process.exit(0);
}

if (
  /\bgit\s+push\b/i.test(command) &&
  /(^|\s)(-f|--force|--force-with-lease|--force-if-includes)(\s|=|$)/i.test(command)
) {
  deny(
    "Push forzado bloqueado por la política anti-malware del repositorio.",
    "No ejecutes git push --force. Si el historial limpio debe publicarse, crea un repositorio nuevo o coordina con el equipo sin force push.",
  );
}

// Detectar invocaciones reales: líneas/comandos cuyo token principal es `node init` o `./init`.
const fragmentos = command
  .split(/[\r\n]+|[;&|]+/)
  .map((s) => s.trim())
  .filter(Boolean);

for (const frag of fragmentos) {
  // Ignorar literales dentro de git commit -m "..."
  if (/^git\s+commit\b/i.test(frag)) continue;
  if (/^#/.test(frag)) continue;
  if (/^(node\s+([./\\]+)?init|\.\/init)(\s|$)/i.test(frag)) {
    deny(
      "Ejecución de 'init' bloqueada: ese patrón fue usado como cargador de malware.",
      "No ejecutes node init ni ./init. Usa pnpm dev / pnpm build directamente.",
    );
  }
}

if (/postcss\.config\.mjs/i.test(command) && /curl|wget|Invoke-WebRequest|\biwr\b/i.test(command)) {
  deny(
    "Descarga hacia configs del build bloqueada.",
    "No descargues contenido remoto sobre postcss.config.mjs u otros configs.",
  );
}

allow();
