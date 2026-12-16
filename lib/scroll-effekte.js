/* Lerngalaxie – Scroll-Effekte mit GSAP + ScrollTrigger (lokal in /lib/vendor/gsap, keine fremden Server).
   Einbinden (nach den Kacheln, am Ende von <body>):
     <script src="/lib/vendor/gsap/gsap.min.js" defer></script>
     <script src="/lib/vendor/gsap/ScrollTrigger.min.js" defer></script>
     <script src="/lib/scroll-effekte.js" defer></script>
   Was passiert:
   1. Eine kleine Rakete oben am Bildschirmrand zeigt, wie weit man schon gescrollt hat.
   2. Kacheln, die noch unterhalb des Bildschirms liegen, gleiten erst beim Herunterscrollen ins Bild.
   3. Der Kopfbereich (Planet, Überschrift) bewegt sich beim Scrollen leicht mit (Tiefenwirkung).
   Wer in den Systemeinstellungen „Bewegung reduzieren“ eingestellt hat, bekommt keine Effekte. */
(function () {
  var g = window.gsap, ST = window.ScrollTrigger;
  if (!g || !ST) return;
  if (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  g.registerPlugin(ST);
  var D = document;

  /* ---------- 1. Raketen-Fortschrittsbalken ---------- */
  var css = D.createElement("style");
  css.textContent =
    ".lw-scrollbar{position:fixed;left:0;top:0;height:4px;width:100%;z-index:9990;pointer-events:none;transform-origin:0 50%;transform:scaleX(0);" +
    "background:linear-gradient(90deg,#f2b84b,#d8ad74 55%,#ff8fa3);box-shadow:0 0 10px rgba(242,184,75,.6)}" +
    ".lw-scrollrocket{position:fixed;top:-7px;left:0;z-index:9991;pointer-events:none;font-size:18px;line-height:1;transform:translateX(-50%) rotate(45deg);opacity:0;transition:opacity .3s}" +
    "@media print{.lw-scrollbar,.lw-scrollrocket{display:none}}";
  D.head.appendChild(css);
  var bar = D.createElement("div"); bar.className = "lw-scrollbar"; bar.setAttribute("aria-hidden", "true");
  var rk = D.createElement("div"); rk.className = "lw-scrollrocket"; rk.setAttribute("aria-hidden", "true"); rk.textContent = "🚀";
  D.body.append(bar, rk);
  ST.create({
    start: 0, end: "max",
    onUpdate: function (s) {
      var p = s.progress;
      g.set(bar, { scaleX: p });
      rk.style.left = (p * 100) + "vw";
      rk.style.opacity = p > 0.01 && p < 0.995 ? "1" : "0";
    }
  });

  /* ---------- 2. Kacheln gleiten beim Scrollen ins Bild ---------- */
  var groups = new Map();
  function reveal(container) {
    (groups.get(container) || []).forEach(function (t) { t.kill(); });
    groups.delete(container);
    var below = [].filter.call(container.querySelectorAll(".card"), function (c) {
      return c.offsetParent && c.getBoundingClientRect().top > innerHeight * 0.92;
    });
    if (!below.length) return;
    below.forEach(function (c) { c.style.animation = "none"; });
    g.set(below, { opacity: 0, y: 46, scale: 0.97 });
    groups.set(container, ST.batch(below, {
      start: "top 92%", once: true,
      onEnter: function (b) {
        g.to(b, { opacity: 1, y: 0, scale: 1, duration: 0.7, ease: "power3.out", stagger: 0.08, overwrite: true,
          clearProps: "opacity,transform", onComplete: function () { b.forEach(function (c) { c.style.animation = ""; }); } });
      }
    }));
  }
  /* Startseite: Reiter-Bereiche (.panel) bekommen beim Anzeigen die Klasse „in“ */
  var panels = D.getElementById("panels");
  if (panels) {
    new MutationObserver(function (recs) {
      recs.forEach(function (r) {
        var p = r.target;
        if (p.classList && p.classList.contains("panel") && p.classList.contains("in") && !/\bin\b/.test(r.oldValue || "")) requestAnimationFrame(function () { reveal(p); });
      });
    }).observe(panels, { attributes: true, attributeFilter: ["class"], attributeOldValue: true, subtree: true });
    var cur = panels.querySelector(".panel.in:not([hidden])"); if (cur) reveal(cur);
  }
  /* Academy: Kacheln stehen in #grid und werden bei jedem Reiter-/Suchwechsel neu gezeichnet */
  var grid = !panels && D.getElementById("grid");
  if (grid) {
    new MutationObserver(function () { requestAnimationFrame(function () { reveal(grid); }); }).observe(grid, { childList: true });
    reveal(grid);
  }

  /* ---------- 3. Tiefenwirkung im Kopfbereich ---------- */
  var head = D.querySelector("header");
  if (head) {
    var tl = g.timeline({ scrollTrigger: { trigger: head, start: "top top", end: "bottom top", scrub: 0.6 } });
    var world = head.querySelector(".world");
    if (world) tl.to(world, { yPercent: 28, scale: 0.86, rotate: -8, ease: "none" }, 0);
    var h1 = head.querySelector("h1");
    if (h1) tl.to(h1, { y: -40, opacity: 0.35, ease: "none" }, 0);
    var sub = head.querySelector(".sub");
    if (sub) tl.to(sub, { y: -22, opacity: 0.5, ease: "none" }, 0);
    var astro = head.querySelector("svg.astro");
    if (astro) tl.to(astro, { y: 60, rotate: 10, ease: "none" }, 0);
  }

  /* Wenn Schriften nachladen, verschieben sich Höhen – Positionen neu berechnen */
  if (D.fonts && D.fonts.ready) D.fonts.ready.then(function () { ST.refresh(); });
  addEventListener("load", function () { ST.refresh(); });
})();
