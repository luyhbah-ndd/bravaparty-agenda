# Mapa de l'agenda (bravaparty.com/calendari)

`agenda-map.js` i `agenda-map.css` afegeixen el bloc «On és la festa» a l'agenda:
mapa D3 de les comarques de Girona amb un punt per població (mida = plans visibles
amb els filtres actuals), llista de poblacions clicable i l'enllaç «Com arribar» a cada pla.

Desplegament sense tocar PHP: enganxar `agenda-map.js` al final de
`bravaparty-explora/assets/agenda.js` i `agenda-map.css` al final de `assets/agenda.css`
(versió viva del web). Fa servir `assets/d3.v7.min.js` i `data/municipis.geojson` del mateix complement.
Purgar la memòria cau després.
