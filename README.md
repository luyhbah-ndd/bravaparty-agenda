# bravaparty-agenda

Feed públic de l'agenda de plans de [BravaParty](https://bravaparty.com/calendari/) (Girona i Costa Brava).

- `agenda.json` — llista de plans confirmats (schema 2.0.0). La web la llegeix cada 10 minuts.
- S'actualitza cada dia a partir del cens BravaParty (Instagram + agendes oficials).
- Només s'hi publiquen plans amb data, hora (o franja) i lloc confirmats per una font.

## Format d'un pla

```json
{"id":"2026-12-05-17-30-el-palmeo-platja-d-aro","title":"El Palmeo","date":"2026-12-05",
 "start_time":"17:30","venue":"Zsa Zsa","municipality":"Platja d'Aro","comarca":"Baix Empordà",
 "status":"confirmed","source_url":"https://www.instagram.com/elpalmeofestival/",
 "source_label":"@elpalmeofestival","checked_on":"2026-12-02"}
```

Opcionals: `end_time`, `time_label` (si no hi ha hora: "Nit", "Migdia", "Tot el dia"), `artists`, `price`, `description`, `featured` (true = estrella «Recomanat»).

`recomanats` (a dalt de tot): marques o locals clients que surten amb l'estrella «Recomanat» a l'agenda. Cada pla el text del qual contingui alguna clau de `match` la porta automàticament (codi a `web/agenda-recomanats.js` i `.css`, enganxat al final d'`assets/agenda.js` i `assets/agenda.css`).
`date` és el dia (o la nit) del pla; una hora com 01:00 vol dir la matinada següent.
