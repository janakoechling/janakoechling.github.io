/* Lerngalaxie – Suche, die Tippfehler verzeiht (Fuse.js, lokal in /lib/vendor/fuse, keine fremden Server).
   LWFuzzy.find(liste, suchwort, felder) → Treffer, die ähnlich geschrieben sind (z. B. „Timr“ → „Timer“).
   Solange Fuse.js noch lädt, liefert find() eine leere Liste; danach wird das Ereignis „lw-fuzzy-ready“ ausgelöst. */
(function () {
  var Fuse = null;
  window.LWFuzzy = {
    ready: false,
    find: function (list, q, keys) {
      if (!Fuse || !q || q.trim().length < 3) return [];
      var f = new Fuse(list, { keys: keys, threshold: 0.38, ignoreLocation: true, ignoreDiacritics: true, minMatchCharLength: 2 });
      return f.search(q.trim()).map(function (r) { return r.item; });
    }
  };
  import("/lib/vendor/fuse/fuse.min.mjs").then(function (m) {
    Fuse = m.default; window.LWFuzzy.ready = true;
    document.dispatchEvent(new Event("lw-fuzzy-ready"));
  }).catch(function () {});
})();
