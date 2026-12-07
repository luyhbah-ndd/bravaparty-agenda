// Bot de DMs de BravaParty
// ManyChat (External Request) -> aquest servidor -> Claude -> resposta -> ManyChat

import http from "node:http";
import nodemailer from "nodemailer";
import { systemPrompt, TOOLS, LINKS } from "./prompt.js";
import { loadAgenda, filterAgenda } from "./agenda.js";

const {
  PORT = 3000,
  ANTHROPIC_API_KEY,
  ANTHROPIC_URL = "https://api.anthropic.com/v1/messages",
  CLAUDE_MODEL = "claude-haiku-5-5",
  BOT_SECRET, // ha de coincidir amb la capçalera X-Bot-Secret de ManyChat
  SMTP_HOST,
  SMTP_PORT = "465",
  SMTP_USER,
  SMTP_PASS,
  LEAD_EMAIL_TO,
  TIME_BUDGET_MS = "8500", // ManyChat talla a uns 10 s
} = process.env;

// ---------- memòria de converses (en RAM, 48 h, últims 16 missatges) ----------
const convos = new Map();
const TTL = 48 * 3600 * 1000;
function getConvo(id) {
  const c = convos.get(id);
  if (c && Date.now() - c.at < TTL) return c;
  const fresh = { at: Date.now(), messages: [], handoff: false };
  convos.set(id, fresh);
  return fresh;
}
setInterval(() => {
  for (const [id, c] of convos) if (Date.now() - c.at > TTL) convos.delete(id);
}, 3600 * 1000).unref();

// ---------- data d'avui a Madrid ----------
function today() {
  const now = new Date();
  const iso = new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Madrid" }).format(now);
  const wd = new Intl.DateTimeFormat("ca-ES", { timeZone: "Europe/Madrid", weekday: "long" }).format(now);
  return { iso, wd };
}

// ---------- correu ----------
const mailer =
  SMTP_HOST && SMTP_USER && SMTP_PASS
    ? nodemailer.createTransport({
        host: SMTP_HOST,
        port: Number(SMTP_PORT),
        secure: Number(SMTP_PORT) === 465,
        auth: { user: SMTP_USER, pass: SMTP_PASS },
      })
    : null;

async function sendLeadEmail(lead, user) {
  const etiqueta = {
    promocio_pagament: "💰 Negoci interessat en promoció de pagament",
    promocio_gratuita: "📍 Negoci que vol sortir gratis a la web",
    altres: "📩 Consulta per a tu",
  }[lead.tipus] || "📩 Consulta";
  const ig = user.username ? `@${user.username}` : "(sense usuari)";
  const text = [
    etiqueta,
    "",
    `Instagram: ${ig}  ·  Nom: ${user.name || "-"}`,
    `Negoci: ${lead.nom_negoci || "-"}`,
    `Municipi: ${lead.municipi || "-"}`,
    `WhatsApp: ${lead.whatsapp || "-"}`,
    `Correu: ${lead.correu || "-"}`,
    "",
    `Què vol: ${lead.resum}`,
    "",
    "El bot ha deixat de contestar aquesta conversa. Continua tu pel DM.",
  ].join("\n");
  if (!mailer || !LEAD_EMAIL_TO) {
    console.log("[lead] (correu no configurat)\n" + text);
    return "Correu no configurat al servidor; dades guardades al registre.";
  }
  await mailer.sendMail({
    from: `"Bot BravaParty" <${SMTP_USER}>`,
    to: LEAD_EMAIL_TO,
    replyTo: lead.correu || undefined,
    subject: `${etiqueta} — ${lead.nom_negoci || ig}`,
    text,
  });
  return "Avís enviat a en Lluís.";
}

// ---------- eines ----------
async function runTool(name, input, ctx) {
  if (name === "buscar_agenda") {
    const events = await loadAgenda();
    const res = filterAgenda(events, input);
    return JSON.stringify({ resultats: res, total: res.length, enllac_agenda: LINKS.agenda });
  }
  if (name === "avisar_lluis") {
    if (!input.whatsapp && !input.correu && input.tipus !== "altres") {
      return "Encara no tens cap WhatsApp ni correu: demana'l abans d'avisar.";
    }
    try {
      const r = await sendLeadEmail(input, ctx.user);
      ctx.handoff = true;
      return r;
    } catch (err) {
      console.error("[lead] error enviant correu:", err.message);
      ctx.handoff = true;
      return "No s'ha pogut enviar el correu, però les dades s'han registrat.";
    }
  }
  return "Eina desconeguda";
}

// ---------- crida a Claude amb bucle d'eines ----------
async function callClaude(messages, deadline) {
  const { iso, wd } = today();
  const left = deadline - Date.now();
  if (left < 1500) throw new Error("timeout");
  const res = await fetch(ANTHROPIC_URL, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-api-key": ANTHROPIC_API_KEY,
      "anthropic-version": "2023-06-01",
    },
    body: JSON.stringify({
      model: CLAUDE_MODEL,
      max_tokens: 500,
      system: systemPrompt(iso, wd),
      tools: TOOLS,
      messages,
    }),
    signal: AbortSignal.timeout(left),
  });
  if (!res.ok) throw new Error(`Claude HTTP ${res.status}: ${(await res.text()).slice(0, 300)}`);
  return res.json();
}

async function answer(convo, text, user) {
  const deadline = Date.now() + Number(TIME_BUDGET_MS);
  const ctx = { user, handoff: false };
  const working = [...convo.messages, { role: "user", content: text }];

  for (let i = 0; i < 4; i++) {
    const resp = await callClaude(working, deadline);
    working.push({ role: "assistant", content: resp.content });
    const uses = resp.content.filter((b) => b.type === "tool_use");
    if (resp.stop_reason !== "tool_use" || !uses.length) {
      const reply = resp.content.filter((b) => b.type === "text").map((b) => b.text).join("\n").trim();
      // guardem només text pla a l'historial (més curt i barat)
      convo.messages.push({ role: "user", content: text }, { role: "assistant", content: reply || "…" });
      convo.messages = convo.messages.slice(-16);
      if (ctx.handoff) convo.handoff = true;
      return { reply, handoff: ctx.handoff };
    }
    const results = [];
    for (const u of uses) {
      results.push({ type: "tool_result", tool_use_id: u.id, content: await runTool(u.name, u.input, ctx) });
    }
    working.push({ role: "user", content: results });
  }
  throw new Error("massa voltes d'eines");
}

const FALLBACK = {
  ca: `Ara mateix no et puc contestar bé 🙏 Tens tots els plans aquí: ${LINKS.agenda} · Si ets un negoci, mira ${LINKS.surt}`,
};

// ---------- servidor HTTP ----------
function send(res, code, obj) {
  res.writeHead(code, { "content-type": "application/json; charset=utf-8" });
  res.end(JSON.stringify(obj));
}

const server = http.createServer(async (req, res) => {
  if (req.method === "GET" && req.url === "/health") return send(res, 200, { ok: true });
  if (req.method !== "POST" || !req.url.startsWith("/manychat")) return send(res, 404, { error: "not found" });
  if (BOT_SECRET && req.headers["x-bot-secret"] !== BOT_SECRET) return send(res, 401, { error: "unauthorized" });

  let body = "";
  for await (const chunk of req) {
    body += chunk;
    if (body.length > 20000) return send(res, 413, { error: "too large" });
  }
  let data;
  try {
    data = JSON.parse(body || "{}");
  } catch {
    return send(res, 400, { error: "bad json" });
  }

  // Accepta el JSON propi o el "Full Contact Data" de ManyChat
  const cf = data.custom_fields || {};
  if (data.handoff === undefined && cf.bot_handoff !== undefined) data.handoff = cf.bot_handoff;
  const id = String(data.subscriber_id || data.user_id || data.id || "");
  const text = String(data.text || data.last_input_text || "").trim().slice(0, 2000);
  if (!id) return send(res, 400, { error: "falta subscriber_id" });
  // Sense text (p. ex. un sticker, un àudio o la prova de ManyChat): no contestem
  if (!text) return send(res, 200, { reply: "", handoff: false });

  const user = {
    name: data.name || [data.first_name, data.last_name].filter(Boolean).join(" ") || "",
    username: String(data.username || data.ig_username || "").replace(/^@/, ""),
  };
  const convo = getConvo(id);
  convo.at = Date.now();

  // Si ja s'ha passat a en Lluís (aquí o al camp bot_handoff de ManyChat), el bot calla.
  const mcHandoff = data.handoff === true || /^(true|yes|1|sí|si)$/i.test(String(data.handoff || "").trim());
  if (convo.handoff || mcHandoff) return send(res, 200, { reply: "", handoff: true });

  try {
    const { reply, handoff } = await answer(convo, text, user);
    console.log(`[dm] ${user.username || id}: ${text.slice(0, 80)} -> ${reply.slice(0, 80)}${handoff ? " [HANDOFF]" : ""}`);
    return send(res, 200, { reply, handoff });
  } catch (err) {
    console.error("[dm] error:", err.message);
    return send(res, 200, { reply: FALLBACK.ca, handoff: false });
  }
});

server.listen(PORT, () => {
  console.log(`Bot BravaParty escoltant al port ${PORT} · model ${CLAUDE_MODEL} · correu ${mailer ? "OK" : "NO configurat"}`);
  loadAgenda().then((e) => console.log(`[agenda] ${e.length} plans carregats`));
});
