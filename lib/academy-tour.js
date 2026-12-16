/* Lerngalaxie Academy – kurze Einführungs-Tour für neue Lernende (Driver.js, lokal in /lib/vendor/driver, keine fremden Server).
   Startet beim allerersten Besuch auf einem Gerät von selbst; danach jederzeit über den Knopf „❓ Tour“ (id="tour").
   Gespeichert wird nur „Tour gesehen“ im Browser dieses Geräts (localStorage „aca-tour“). */
(function () {
  var D = document;
  if (!window.driver || !window.driver.js) return;
  var css = D.createElement("style");
  css.textContent =
    ".driver-popover.lw-tour{font-family:'Nunito Sans',system-ui,sans-serif;border-radius:18px;padding:20px 20px 16px;max-width:330px;color:#16284a;box-shadow:0 18px 50px rgba(22,40,74,.35)}" +
    ".driver-popover.lw-tour .driver-popover-title{font:700 21px/1.25 Fraunces,Georgia,serif;color:#16284a}" +
    ".driver-popover.lw-tour .driver-popover-description{font-size:16.5px;line-height:1.5;color:#3b4a66}" +
    ".driver-popover.lw-tour .driver-popover-progress-text{font-weight:700;color:#8a6a3f}" +
    ".driver-popover.lw-tour .driver-popover-footer button{font:800 15px 'Nunito Sans',system-ui,sans-serif;text-shadow:none;border-radius:99px;padding:8px 14px;border:1px solid rgba(22,40,74,.15);background:#fff;color:#16284a}" +
    ".driver-popover.lw-tour .driver-popover-next-btn{background:linear-gradient(135deg,#f2b84b,#d8ad74)!important;border-color:transparent!important;color:#16284a!important}" +
    ".driver-popover.lw-tour .driver-popover-close-btn{color:#8a97ad;font-size:22px}";
  D.head.appendChild(css);
  var has = function (sel) { var e = D.querySelector(sel); return e && e.offsetParent !== null ? sel : null; };
  function steps() {
    var s = [{ popover: { title: "Willkommen! 🚀", description: "Das ist die Lerngalaxie Academy. Ich zeige dir kurz, wie alles funktioniert. Es dauert nur eine Minute." } }];
    if (has("#tabs")) s.push({ element: "#tabs", popover: { title: "📚 Fächer", description: "Tippe auf ein Fach. Dann siehst du alle Übungen und Escape Rooms dazu.", side: "bottom" } });
    if (has("#q")) s.push({ element: ".search", popover: { title: "🔎 Suchen", description: "Schreib hier ein Wort, zum Beispiel „Weihnachten“. Kleine Tippfehler sind kein Problem.", side: "bottom" } });
    if (has("#grid .card")) s.push({ element: "#grid .card", popover: { title: "🪐 Missionen", description: "Jede Karte ist eine Mission. Tippe darauf und los geht’s!", side: "top" } });
    if (has("#prog")) s.push({ element: "#prog", popover: { title: "🏆 Dein Fortschritt", description: "Hier siehst du, wie viel von der Galaxie du schon bereist hast. Das wird nur auf diesem Gerät gespeichert.", side: "bottom" } });
    if (has(".snd")) s.push({ element: ".snd", popover: { title: "🔔 Töne", description: "Hier schaltest du Musik und Effekte an oder aus.", side: "bottom" } });
    if (has("#tour")) s.push({ element: "#tour", popover: { title: "Fertig! 🎉", description: "Mit diesem Knopf kannst du die Tour jederzeit wieder starten. Viel Spaß beim Lernen!", side: "bottom" } });
    return s;
  }
  function start() {
    try { localStorage.setItem("aca-tour", "1"); } catch (e) {}
    var d = window.driver.js.driver({
      steps: steps(), showProgress: true, popoverClass: "lw-tour", overlayOpacity: 0.55, stagePadding: 8, stageRadius: 14, smoothScroll: true,
      progressText: "{{current}} von {{total}}", nextBtnText: "Weiter →", prevBtnText: "← Zurück", doneBtnText: "Los geht’s! 🚀"
    });
    d.drive();
  }
  window.LWTour = { start: start };
  var btn = D.getElementById("tour"); if (btn) btn.addEventListener("click", start);
  var seen = false; try { seen = !!localStorage.getItem("aca-tour"); } catch (e) { seen = true; }
  if (!seen && location.hash !== "#qr") {
    var go = function () {
      /* Läuft gerade der Kino-Vorspann (retro-weltraum.js), startet die Tour erst danach. */
      if (window.RWCrawl && window.RWCrawl.active) { addEventListener("rw-crawl-end", go, { once: true }); return; }
      setTimeout(function () { if (!D.hidden) start(); }, 2600);
    };
    if (D.readyState === "complete") go(); else addEventListener("load", go);
  }
})();
