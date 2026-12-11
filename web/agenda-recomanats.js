/* BravaParty · plans recomanats (estrella) — afegit al final d'assets/agenda.js
   Llista editable sense tocar codi: "recomanats" a agenda.json (raw GitHub).
   Marca una targeta si el seu text conté alguna clau de "match", o si el pla té "featured": true. */
(function () {
  var FEED = 'https://raw.githubusercontent.com/luyhbah-ndd/bravaparty-agenda/main/agenda.json';
  function norm(s) { return (s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/\s+/g, ' ').trim(); }
  function mark(keys, ids) {
    var cards = document.querySelectorAll('.bpa-card');
    Array.prototype.forEach.call(cards, function (c) {
      if (c.classList.contains('bpa-featured')) return;
      var text = norm(c.textContent), h = c.querySelector('h3');
      var id = (c.getAttribute('data-date') || '') + '|' + norm(h && h.textContent);
      var hit = ids[id] || keys.some(function (k) { return k && text.indexOf(k) !== -1; });
      if (!hit) return;
      c.classList.add('bpa-featured');
      var b = document.createElement('span');
      b.className = 'bpa-star';
      b.title = 'Recomanat per BravaParty';
      b.textContent = '★ Recomanat';
      var hrs = c.querySelector('.bpa-hours');
      if (hrs) hrs.insertAdjacentElement('afterend', b); else c.insertAdjacentElement('afterbegin', b);
    });
  }
  function run() {
    if (!document.querySelector('.bpa-card') || !window.fetch) return;
    fetch(FEED, { cache: 'no-store' }).then(function (r) { return r.json(); }).then(function (d) {
      var keys = [], ids = {};
      (d.recomanats || []).forEach(function (r) { (r.match || []).forEach(function (k) { keys.push(norm(k)); }); });
      (d.events || []).forEach(function (e) { if (e.featured) ids[e.date + '|' + norm(e.title)] = 1; });
      mark(keys, ids);
    }).catch(function () {});
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run); else run();
})();
