/* BravaParty agenda · mapa de plans per població (v1). Afegit al final d'agenda.js.
 * Llegeix les targetes ja pintades (data-mun, data-comarca, hidden) i els filtres existents.
 * Carrega d3 i municipis.geojson del mateix complement; si alguna cosa falla, l'agenda continua igual. */
(function () {
  'use strict';
  var me = document.currentScript || document.querySelector('script[src*="bravaparty-explora/assets/agenda"]');
  var ASSETS = me && /bravaparty-explora\/assets\//.test(me.src || '') ? me.src.replace(/[^\/]*(\?.*)?$/, '') : location.origin + '/wp-content/plugins/bravaparty-explora/assets/';
  var GEO = ASSETS.replace(/assets\/$/, 'data/municipis.geojson');
  var COMARQUES = ['Alt Empordà', 'Baix Empordà', 'Gironès', 'Selva', "Pla de l'Estany"];
  // Localitats que no són municipi propi: punt exacte (lon, lat) i municipi del mapa.
  var PLACES = {
    "platja d'aro": { at: [3.0667, 41.8175], mun: "Castell-Platja d'Aro" },
    "castell d'aro": { at: [3.0283, 41.8169], mun: "Castell-Platja d'Aro" },
    "s'agaró": { at: [3.0525, 41.7932], mun: "Castell-Platja d'Aro" },
    "l'estartit": { at: [3.1981, 42.0536], mun: 'Torroella de Montgrí' },
    'empuriabrava': { at: [3.1206, 42.2467], mun: "Castelló d'Empúries" },
    'calonge': { at: [3.0786, 41.8594], mun: 'Calonge i Sant Antoni' },
    'sant antoni de calonge': { at: [3.0997, 41.8467], mun: 'Calonge i Sant Antoni' },
    'peratallada': { at: [3.0897, 41.9775], mun: 'Forallac' },
    'peratallada (forallac)': { at: [3.0897, 41.9775], mun: 'Forallac' },
    'llafranc': { at: [3.1947, 41.8939], mun: 'Palafrugell' },
    'calella de palafrugell': { at: [3.1858, 41.8875], mun: 'Palafrugell' },
    'tamariu': { at: [3.2069, 41.9183], mun: 'Palafrugell' },
    'aiguablava': { at: [3.2150, 41.9367], mun: 'Begur' },
    'santa cristina d\'aro': { at: null, mun: "Santa Cristina d'Aro" }
  };
  function key(s) { return String(s || '').trim().toLowerCase(); }
  function loadD3(cb) {
    if (window.d3 && window.d3.geoPath) return cb();
    var s = document.createElement('script');
    s.src = ASSETS + 'd3.v7.min.js'; s.defer = true;
    s.onload = function () { if (window.d3 && window.d3.geoPath) cb(); };
    document.head.appendChild(s);
  }
  function mapsLink(card) {
    if (card.querySelector('.bpa-directions')) return;
    var venue = card.querySelector('.bpa-venue strong');
    var q = (venue ? venue.textContent.trim() + ', ' : '') + (card.dataset.mun || '');
    var a = document.createElement('a');
    a.className = 'bpa-directions';
    a.href = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(q);
    a.target = '_blank'; a.rel = 'noopener';
    a.innerHTML = T.go + ' <span aria-hidden="true">↗</span>';
    var src = card.querySelector('.bpa-source');
    if (src && src.parentNode === card) card.insertBefore(a, src); else card.appendChild(a);
  }
  // Franja del pla a partir de l'hora mostrada: dia (6-14 h), tarda (14-20 h), nit (20-6 h).
  function franja(card) {
    var pt = card.dataset.part;
    if (pt === 'nit' || pt === 'tarda') return pt;
    if (pt === 'mati') return 'dia';
    var h = card.querySelector('.bpa-hours'), t = h ? h.textContent.trim().toLowerCase() : '';
    var m = t.match(/^(\d{1,2}):(\d{2})/);
    if (m) { var x = +m[1]; return x >= 20 || x < 6 ? 'nit' : (x >= 14 ? 'tarda' : 'dia'); }
    if (/nit|vespre/.test(t)) return 'nit';
    if (/tarda|tardeo/.test(t)) return 'tarda';
    return 'dia';
  }
  var EN = /^en/i.test(document.documentElement.lang || '');
  var T = EN ? { dia: 'Day', tarda: 'Afternoon', nit: 'Night', go: 'Directions', h2: 'Where the party is', lead: 'Tap a dot to see only that town\'s plans. Tap it again to see everything.', loading: 'Loading map…', side: 'Towns with plans', none: 'No plans with these filters.', note: 'Dot colour: time of day with most plans. Size: how many plans match your filters. Exact address: “Directions” on each plan.', one: 'plan', many: 'plans', withf: ' with these filters', total: ' in total', aria: 'Map of plans by town', clear: 'Clear filter', pick: 'Filter by this town' }
    : { dia: 'Dia', tarda: 'Tarda', nit: 'Nit', go: 'Com arribar', h2: 'On és la festa', lead: 'Toca un punt i veuràs només els plans d\'aquella població. Torna-hi a tocar per veure-ho tot.', loading: 'Carregant el mapa…', side: 'Poblacions amb plans', none: 'Cap pla amb aquests filtres.', note: 'Color del punt: franja on hi ha més plans. La mida diu quants n\'hi ha amb els filtres actuals; l\'adreça exacta, a «Com arribar» de cada pla.', one: 'pla', many: 'plans', withf: ' amb aquests filtres', total: ' en total', aria: 'Mapa de plans per població', clear: 'Treu el filtre', pick: 'Filtra per aquesta població' };
  var FRANGES = { dia: T.dia, tarda: T.tarda, nit: T.nit };
  function build(root) {
    if (root.dataset.bpaMap) return;
    root.dataset.bpaMap = '1';
    var cards = Array.prototype.slice.call(root.querySelectorAll('[data-bpa-event]'));
    cards.forEach(function (c) {
      mapsLink(c);
      var f = franja(c); c.dataset.bpaFranja = f;
      var h = c.querySelector('.bpa-hours');
      if (h && !h.querySelector('.bpa-franja')) { var b = document.createElement('span'); b.className = 'bpa-franja'; b.textContent = FRANGES[f]; h.appendChild(b); }
    });
    if (!cards.length) return;
    var comSel = root.querySelector('[data-bpa-comarca]');
    var munSel = root.querySelector('[data-bpa-mun]');
    var anchor = root.querySelector('[data-bpa-filters]') || root.querySelector('.bpa-hero');
    var shell = document.createElement('div');
    shell.className = 'bpa-map';
    shell.innerHTML = '<div class="bpa-map-head"><h2>' + T.h2 + '</h2><p>' + T.lead + '</p></div>' +
      '<div class="bpa-map-body"><div class="bpa-map-canvas" data-bpa-map-canvas><p class="bpa-map-loading">' + T.loading + '</p></div>' +
      '<div class="bpa-map-side"><p class="bpa-map-side-title">' + T.side + '</p><div class="bpa-map-chips" data-bpa-map-side></div></div></div>' +
      '<p class="bpa-map-note"><span class="bpa-legend"><i data-f="dia"></i>' + T.dia + '</span><span class="bpa-legend"><i data-f="tarda"></i>' + T.tarda + '</span><span class="bpa-legend"><i data-f="nit"></i>' + T.nit + '</span> ' + T.note + '</p>';
    if (anchor && anchor.nextSibling) anchor.parentNode.insertBefore(shell, anchor.nextSibling); else root.insertBefore(shell, root.firstChild);
    var canvas = shell.querySelector('[data-bpa-map-canvas]');
    var tip = document.createElement('div'); tip.className = 'bpa-map-tip'; tip.hidden = true;
    loadD3(function () {
      fetch(GEO, { credentials: 'same-origin' }).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }).then(function (geo) {
        draw(geo);
      }).catch(function () { shell.remove(); });
    });
    function draw(geo) {
      var d3 = window.d3;
      var feats = (geo.features || []).filter(function (f) { return f && f.properties && COMARQUES.indexOf(f.properties.county) !== -1; });
      if (!feats.length) { shell.remove(); return; }
      var byName = {};
      feats.forEach(function (f) { byName[key(f.properties.name)] = f; });
      // One marker per municipality value used by the cards.
      var markers = {};
      cards.forEach(function (c) {
        var m = c.dataset.mun; if (!m || markers[m]) return;
        var p = PLACES[key(m)];
        var f = byName[key(p ? p.mun : m)];
        var at = p && p.at ? p.at : (f ? d3.geoCentroid(f) : null);
        if (!at) return;
        markers[m] = { name: m, comarca: c.dataset.comarca || '', at: at, n: 0, total: 0, f: { dia: 0, tarda: 0, nit: 0 } };
      });
      canvas.innerHTML = '';
      var fc = { type: 'FeatureCollection', features: feats };
      var svg = d3.select(canvas).append('svg').attr('role', 'group').attr('aria-label', T.aria);
      var gm = svg.append('g'), g = svg.append('g');
      var list = Object.keys(markers).map(function (k) { return markers[k]; });
      var nodes = g.selectAll('g').data(list).join('g').attr('class', 'bpa-pin').attr('tabindex', 0).attr('role', 'button');
      nodes.append('circle');
      nodes.append('text').attr('dy', '0.35em');
      canvas.appendChild(tip);
      var side = shell.querySelector('[data-bpa-map-side]');
      function layout() {
        var W = Math.max(280, Math.round(canvas.clientWidth));
        var b = d3.geoPath(d3.geoMercator().fitWidth(W - 24, fc)).bounds(fc);
        var H = Math.round(Math.min(Math.max(b[1][1] - b[0][1] + 24, 260), 640));
        var proj = d3.geoMercator().fitExtent([[12, 12], [W - 12, H - 12]], fc);
        svg.attr('viewBox', '0 0 ' + W + ' ' + H).attr('width', W).attr('height', H);
        canvas.style.height = H + 'px';
        gm.selectAll('path').data(feats).join('path').attr('class', 'bpa-mun').attr('d', d3.geoPath(proj));
        list.forEach(function (o) { o.xy = proj(o.at); });
        nodes.attr('transform', function (d) { return 'translate(' + d.xy[0] + ',' + d.xy[1] + ')'; });
        scale = W < 520 ? 0.72 : 1;
        update();
      }
      var scale = 1;
      function choose(d) {
        if (!munSel) return;
        var same = munSel.value === d.name;
        if (!same && comSel && comSel.value && comSel.value !== d.comarca) { comSel.value = ''; comSel.dispatchEvent(new Event('change', { bubbles: true })); }
        munSel.value = same ? '' : d.name;
        if (!same && munSel.value !== d.name) return;
        munSel.dispatchEvent(new Event('change', { bubbles: true }));
        if (!same) {
          var target = root.querySelector('.bpa-count') || root.querySelector('[data-bpa-list]');
          if (target && target.scrollIntoView && window.matchMedia('(max-width: 899px)').matches) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }
      function showTip(d) {
        var parts = ['dia', 'tarda', 'nit'].filter(function (k) { return d.f[k]; }).map(function (k) { return d.f[k] + ' ' + FRANGES[k].toLowerCase(); });
        tip.textContent = d.name + ' · ' + (d.n === 1 ? '1 ' + T.one : d.n + ' ' + T.many) + (parts.length > 1 ? ' (' + parts.join(', ') + ')' : '') + (d.n === 0 && d.total ? T.withf + ' (' + d.total + T.total + ')' : '');
        tip.style.left = Math.round(d.xy[0]) + 'px'; tip.style.top = Math.round(d.xy[1]) + 'px';
        tip.hidden = false;
      }
      nodes.on('click', function (ev, d) { choose(d); })
        .on('keydown', function (ev, d) { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); choose(d); } })
        .on('mouseenter focus', function (ev, d) { showTip(d); })
        .on('mouseleave blur', function () { tip.hidden = true; });
      function update() {
        var now = Date.now() / 1000, sel = munSel ? munSel.value : '';
        list.forEach(function (d) { d.n = 0; d.total = 0; d.f = { dia: 0, tarda: 0, nit: 0 }; });
        cards.forEach(function (c) {
          var d = markers[c.dataset.mun]; if (!d) return;
          if (Number(c.dataset.end) > now) d.total++;
          var day = c.closest('[data-bpa-day]');
          if (!c.hidden && !(day && day.hidden)) { d.n++; d.f[c.dataset.bpaFranja || 'dia']++; }
        });
        nodes.attr('data-franja', function (d) { var f = d.f; return f.nit >= f.tarda && f.nit >= f.dia && f.nit ? 'nit' : (f.tarda >= f.dia && f.tarda ? 'tarda' : 'dia'); });
        nodes.attr('data-state', function (d) { return d.name === sel ? 'on' : (d.n ? 'some' : (d.total ? 'none' : 'gone')); })
          .attr('aria-label', function (d) { return d.name + ': ' + d.n + ' ' + T.many + '. ' + (d.name === sel ? T.clear : T.pick); })
          .attr('aria-pressed', function (d) { return String(d.name === sel); })
          .sort(function (a, b) { return (a.name === sel) - (b.name === sel) || a.n - b.n; });
        nodes.select('circle').attr('r', function (d) { return (d.n ? Math.min(28, 10 + Math.sqrt(d.n) * 3.2) : 5) * scale; });
        nodes.select('text').text(function (d) { return d.n ? d.n : ''; }).style('font-size', (scale < 1 ? 11 : 13) + 'px');
        if (side) {
          var top = list.filter(function (d) { return d.n > 0 || d.name === sel; }).sort(function (a, b) { return b.n - a.n || a.name.localeCompare(b.name, 'ca'); });
          side.innerHTML = '';
          top.forEach(function (d) {
            var btn = document.createElement('button');
            btn.type = 'button'; btn.className = 'bpa-map-chip';
            btn.setAttribute('aria-pressed', String(d.name === sel));
            btn.innerHTML = '<span></span><b></b>';
            btn.firstChild.textContent = d.name; btn.lastChild.textContent = d.n;
            btn.addEventListener('click', function () { choose(d); });
            side.appendChild(btn);
          });
          if (!top.length) side.innerHTML = '<p class="bpa-map-empty">' + T.none + '</p>';
        }
      }
      var rt = null;
      window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(layout, 150); });
      var t = null;
      function soon() { clearTimeout(t); t = setTimeout(update, 60); }
      root.addEventListener('change', soon);
      root.addEventListener('click', soon);
      root.addEventListener('input', soon);
      window.setInterval(update, 60000);
      layout();
    }
  }
  function start() { document.querySelectorAll('[data-bpa-agenda]').forEach(build); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
}());
