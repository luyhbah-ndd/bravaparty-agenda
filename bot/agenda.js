// Llegeix agenda.json (el mateix feed que fa servir la web) i filtra plans.

const AGENDA_URL =
  process.env.AGENDA_URL ||
  "https://raw.githubusercontent.com/luyhbah-ndd/bravaparty-agenda/main/agenda.json";
const CACHE_MS = 10 * 60 * 1000;

let cache = { at: 0, events: [] };

export async function loadAgenda() {
  if (Date.now() - cache.at < CACHE_MS && cache.events.length) return cache.events;
  try {
    const res = await fetch(AGENDA_URL, { signal: AbortSignal.timeout(4000) });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    cache = { at: Date.now(), events: Array.isArray(data) ? data : data.events || [] };
  } catch (err) {
    console.error("[agenda] no s'ha pogut carregar:", err.message);
  }
  return cache.events;
}

// "fins al 24/12" -> data final de plans de diversos dies
function endDate(ev) {
  const txt = `${ev.time_label || ""} ${ev.description || ""}`;
  const m = txt.match(/fins al? (\d{1,2})\/(\d{1,2})/i);
  if (!m) return ev.date;
  const [y, mo] = ev.date.split("-").map(Number);
  const em = Number(m[2]);
  const year = em < mo ? y + 1 : y;
  return `${year}-${String(em).padStart(2, "0")}-${String(m[1]).padStart(2, "0")}`;
}

function franjaOf(ev) {
  const lbl = (ev.time_label || "").toLowerCase();
  if (ev.start_time) {
    const h = Number(ev.start_time.slice(0, 2));
    if (h >= 20 || h < 6) return "nit";
    if (h >= 14) return "tarda";
    return "mati";
  }
  if (/nit|mitjanit|campanades|portes 2/.test(lbl)) return "nit";
  if (/vespre|tarda/.test(lbl)) return "tarda";
  // horaris tipus "11-14 h i 17-20 h" o "de 8 a 18 h": si tanca abans de les 22, és de dia
  const hours = [...lbl.matchAll(/(\d{1,2})(?:[.:]\d{2})?\s*(?=h|–|-|\s*i\s|\s*$)/g)].map((m) => Number(m[1])).filter((h) => h <= 24);
  if (hours.length && Math.max(...hours) <= 21) return "dia";
  return "tot"; // tot el dia, sense horari clar, etc.
}

const norm = (s) =>
  (s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/['’`]/g, "");

export function filterAgenda(events, { data_inici, data_fi, franja = "tot", comarca = "totes", municipi }) {
  const out = events.filter((ev) => {
    if (ev.status && ev.status !== "confirmed") return false;
    const start = ev.date;
    const end = endDate(ev);
    if (end < data_inici || start > data_fi) return false;
    if (comarca && comarca !== "totes" && ev.comarca !== comarca) return false;
    if (municipi && !norm(ev.municipality).includes(norm(municipi))) return false;
    if (franja && franja !== "tot") {
      const f = franjaOf(ev);
      if (f === "dia" && franja === "nit") return false;
      if (f !== "tot" && f !== "dia" && f !== franja) return false;
    }
    return true;
  });
  // primer els plans que comencen dins del rang (no les fires de setmanes)
  const key = (e) => (e.date < data_inici ? "1" : "0") + e.date + (e.start_time || "99");
  out.sort((a, b) => key(a).localeCompare(key(b)));
  return out.slice(0, 15).map((ev) => ({
    titol: ev.title,
    data: ev.date,
    hora: ev.start_time || ev.time_label || "",
    lloc: ev.venue,
    municipi: ev.municipality,
    preu: ev.price,
    font: ev.source_label,
  }));
}
