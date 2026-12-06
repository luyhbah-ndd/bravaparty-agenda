// Prova local sense clau de Claude: un servidor fals imita l'API i el feed d'agenda.
import http from "node:http";
import { readFileSync } from "node:fs";
import { spawn } from "node:child_process";

const agendaPath = process.argv[2];
const agenda = readFileSync(agendaPath, "utf8");
let lastToolResult = "";

const mock = http.createServer(async (req, res) => {
  if (req.url === "/agenda.json") return res.end(agenda);
  let b = ""; for await (const c of req) b += c;
  const body = JSON.parse(b);
  const last = body.messages.at(-1);
  const reply = (content, stop = "end_turn") => res.end(JSON.stringify({ content, stop_reason: stop }));
  if (Array.isArray(last.content) && last.content[0].type === "tool_result") {
    lastToolResult = last.content[0].content;
    return reply([{ type: "text", text: "Resposta final després de l'eina" }]);
  }
  const t = last.content;
  if (/dissabte/.test(t)) return reply([{ type: "tool_use", id: "t1", name: "buscar_agenda",
    input: { data_inici: "2026-12-12", data_fi: "2026-12-12", franja: "nit", comarca: "Baix Empordà" } }], "tool_use");
  if (/whatsapp/i.test(t)) return reply([{ type: "tool_use", id: "t2", name: "avisar_lluis",
    input: { tipus: "promocio_pagament", nom_negoci: "Bar Prova", municipi: "Palamós", whatsapp: "600000000", resum: "Vol tarifes" } }], "tool_use");
  return reply([{ type: "text", text: "Hola! Quin dia, franja i zona?" }]);
});
await new Promise((r) => mock.listen(4100, r));

const srv = spawn("node", ["server.js"], {
  env: { ...process.env, PORT: "4200", ANTHROPIC_API_KEY: "x", ANTHROPIC_URL: "http://localhost:4100/v1/messages",
    AGENDA_URL: "http://localhost:4100/agenda.json", BOT_SECRET: "s3cret" },
  stdio: ["ignore", "inherit", "inherit"],
});
await new Promise((r) => setTimeout(r, 1200));

const post = async (text, id = "u1", secret = "s3cret") => {
  const r = await fetch("http://localhost:4200/manychat", { method: "POST",
    headers: { "content-type": "application/json", "x-bot-secret": secret },
    body: JSON.stringify({ subscriber_id: id, text, username: "provauser", name: "Prova" }) });
  return [r.status, await r.json()];
};

const checks = [];
const ok = (name, cond) => { checks.push([name, cond]); console.log(cond ? "✔" : "✘", name); };

let [s, j] = await post("hola, què hi ha?");
ok("salutació", s === 200 && j.reply.includes("Quin dia"));
[s, j] = await post("dissabte nit baix empordà");
const tr = JSON.parse(lastToolResult);
ok("eina agenda torna plans del Baix Empordà", tr.total > 0 && tr.resultats.every((e) => e.municipi));
console.log("   exemple:", tr.resultats.slice(0, 3));
[s, j] = await post("Tinc un bar, el meu whatsapp és 600000000", "u2");
ok("lead -> handoff", j.handoff === true);
[s, j] = await post("hola?", "u2");
ok("després del handoff el bot calla", j.reply === "" && j.handoff === true);
[s] = await post("hola", "u3", "dolent");
ok("secret incorrecte -> 401", s === 401);

srv.kill(); mock.close();
process.exit(checks.every((c) => c[1]) ? 0 : 1);
