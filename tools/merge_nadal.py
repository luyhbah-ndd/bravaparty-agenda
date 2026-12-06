"""Merge confirmed Christmas census events into bravaparty-agenda/agenda.json.

Rules (agenda web): only public events with date, time (or franja) and venue confirmed;
nothing with pending checks; no past dates; no duplicates by municipality + date + type.
"""
import json, re, sys, unicodedata, datetime
from pathlib import Path

NADAL = Path(sys.argv[1])
AGENDA = Path(sys.argv[2])
TODAY = sys.argv[3]          # YYYY-MM-DD
WRITE = len(sys.argv) > 4 and sys.argv[4] == "--write"

nadal = json.load(open(NADAL))["esdeveniments"]
agenda = json.load(open(AGENDA))
events = agenda["events"]

def norm(s):
    s = unicodedata.normalize("NFKD", s or "").encode("ascii", "ignore").decode().lower()
    return re.sub(r"[^a-z0-9]+", " ", s).strip()

def slug(s):
    return norm(s).replace(" ", "-")

def muni_of(poble):
    m = re.match(r"^(.*?) \((.*)\)$", poble)
    return m.group(2) if m else poble

ALIAS = {"castell d aro": "platja d aro", "castell d aro platja d aro i s agaro": "platja d aro",
         "calonge i sant antoni": "calonge", "forallac": "peratallada"}
def mkey(m):
    k = norm(m)
    return ALIAS.get(k, k)

KIND = {
    "encesa": r"encesa|llums|llum",
    "mercat": r"mercat|fira|market|nadal al carrer",
    "pessebre": r"pessebre|diorama",
    "tio": r"\btio\b|caga|cagada",
    "reis": r"reis|patge|campament|cavalcada",
    "pastorets": r"pastorets",
    "pista": r"pista|parc infantil|parc de nadal|nadal menut|fum fum",
}
def kinds(text):
    t = norm(text)
    return {k for k, rx in KIND.items() if re.search(rx, t)}

existing = {}
for e in events:
    existing.setdefault((e["date"], mkey(e["municipality"])), []).append(e)
ids = {e["id"] for e in events}

def ddmm(iso):
    d = datetime.date.fromisoformat(iso)
    return f"{d.day}/{d.month}"

# Already in the agenda under another date, or not an open public plan
EXCLUDE = [("Tossa de Mar","Fira de Nadal"),("Platja d'Aro","Pista de gel"),("L'Escala","Petit Campament")]
def excluded(muni, nom):
    return any(m == muni and nom.startswith(t) for m, t in EXCLUDE)

new, dups, skipped = [], [], []
for x in nadal:
    if x.get("pc") or not x.get("lloc"):
        skipped.append((x["poble"], x["nom"], "pc" if x.get("pc") else "sense lloc"))
        continue
    muni = muni_of(x["poble"])
    if excluded(muni, x["nom"]):
        skipped.append((x["poble"], x["nom"], "exclòs (ja hi és / no obert)"))
        continue
    slots = []
    for d in x.get("dies") or []:
        date, hora, nota = d
        if date < TODAY:
            continue
        if not hora:
            skipped.append((x["poble"], x["nom"], f"{date} sense hora"))
            continue
        slots.append((date, hora, None, nota))
    if x.get("rang"):
        a, b = x["rang"]
        if b >= TODAY:
            start = max(a, TODAY)
            label = (x.get("horari") or "Tot el dia") + (f" (fins al {ddmm(b)})" if b != start else "")
            slots.append((start, None, label, ""))
    for date, hora, label, nota in slots:
        k = (date, mkey(muni))
        mine = kinds(x["nom"] + " " + x["cat"])
        clash = [e for e in existing.get(k, []) if kinds(e["title"] + " " + e.get("description", "")) & mine]
        if clash:
            dups.append((date, muni, x["nom"], clash[0]["title"]))
            continue
        ev = {
            "id": f"{date}-{(hora or '00-00').replace(':','-')}-{slug(x['nom'])[:40].strip('-')}-{slug(muni)}",
            "title": x["nom"],
            "date": date,
            "venue": x["lloc"],
            "municipality": muni,
            "comarca": x["comarca"],
            "status": "confirmed",
            "source_url": x["font"],
            "source_label": re.sub(r"^https?://(www\.)?", "", x["font"]).split("/")[0],
            "checked_on": TODAY,
        }
        if hora:
            ev["start_time"] = hora
        else:
            ev["time_label"] = label
        if x.get("preu"):
            ev["price"] = x["preu"]
        desc = nota or (x.get("horari") if hora and x.get("horari") else "")
        if desc:
            ev["description"] = desc
        if ev["id"] in ids:
            dups.append((date, muni, x["nom"], "id ja existent"))
            continue
        ids.add(ev["id"])
        new.append(ev)

print(f"NOUS: {len(new)} | DUPLICATS: {len(dups)} | SALTATS: {len(skipped)}")
for d in dups:
    print("  DUP", d)
for e in new:
    print("  +", e["date"], e.get("start_time") or e.get("time_label"), "|", e["municipality"], "|", e["title"], "|", e["venue"])

if WRITE:
    # insert each new event after the last existing one with the same or earlier date (existing order untouched)
    for ev in sorted(new, key=lambda e: (e["date"], e.get("start_time") or "99:99")):
        pos = len(events)
        for i in range(len(events) - 1, -1, -1):
            if events[i]["date"] <= ev["date"]:
                pos = i + 1
                break
        else:
            pos = 0
        events.insert(pos, ev)
    agenda["updated_at"] = datetime.datetime.now(datetime.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
    AGENDA.write_text(json.dumps(agenda, ensure_ascii=False, indent=2))
    print("ESCRIT", AGENDA, len(events), "events")
