/* =====================================================================
   RETRO-WELTRAUM-LOOK für die Lerngalaxie (Startseite + Academy) – gehört zu /lib/retro-weltraum.css
   - setzt eine selbst gezeichnete Kampfstation an die Stelle des Planeten (antippen = Feuer!)
   - lässt einen Sternkreuzer und kleine Jäger durch den Kopfbereich fliegen
   - Kino-Vorspann mit schrägem Lauftext (einmal pro Browser-Sitzung, „Überspringen“ jederzeit)
   - Lichtschwert-Linien an Reitern, Kacheln und am Scroll-Balken
   Alles selbst gezeichnet, keine fremden Bilder, Logos, Schriften oder Musik.
   Zurück zum alten Design: siehe Kopf von /lib/retro-weltraum.css.
   ===================================================================== */
(function () {
  var D = document, isAcademy = /^\/academy\//.test(location.pathname);
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var NS = "http://www.w3.org/2000/svg";

  /* ---------- kleiner Zufallsgenerator mit festem Startwert (Station sieht immer gleich aus) ---------- */
  var seed = 7; function rnd() { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }

  /* ---------- 1. Kampfstation ---------- */
  function station() {
    var g = "", i, x, y, w, h, dy, half;
    /* Breitengrad-Linien */
    for (y = 62; y <= 338; y += 12) { half = Math.sqrt(Math.max(0, 150 * 150 - (y - 200) * (y - 200))); g += '<line x1="' + (200 - half).toFixed(1) + '" y1="' + y + '" x2="' + (200 + half).toFixed(1) + '" y2="' + y + '" stroke="#0d0f13" stroke-opacity=".22" stroke-width="1"/>'; }
    /* Bauteile (Greebles) */
    for (i = 0; i < 230; i++) {
      x = 50 + rnd() * 300; y = 50 + rnd() * 300; dy = Math.hypot(x - 200, y - 200); if (dy > 146) continue;
      w = 3 + rnd() * 16; h = 2 + rnd() * 5;
      g += '<rect x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + w.toFixed(1) + '" height="' + h.toFixed(1) + '" fill="' + (rnd() > .45 ? "#22262d" : "#f2f4f7") + '" opacity="' + (.18 + rnd() * .25).toFixed(2) + '"/>';
    }
    /* Lichter auf der Nachtseite */
    var lamps = "";
    for (i = 0; i < 46; i++) {
      x = 180 + rnd() * 170; y = 190 + rnd() * 160; if (Math.hypot(x - 200, y - 200) > 145 || x + y < 420) continue;
      lamps += '<circle class="lamp" cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="' + (.7 + rnd() * .9).toFixed(1) + '" fill="#ffe9a8"/>';
    }
    /* Ladestrahlen vom Krater zum Brennpunkt */
    var ch = "", fx = 312, fy = 86;
    for (i = 0; i < 8; i++) { var a = i / 8 * Math.PI * 2; ch += '<line x1="' + (262 + Math.cos(a) * 34).toFixed(1) + '" y1="' + (128 + Math.sin(a) * 34).toFixed(1) + '" x2="' + fx + '" y2="' + fy + '" stroke="#8dff7a" stroke-width="2.2"/>'; }
    return '<svg class="rw-station" viewBox="0 0 400 400" role="img" aria-label="Kampfstation – antippen zum Feuern">' +
      '<defs>' +
      '<radialGradient id="rwBody" cx="34%" cy="30%" r="78%"><stop offset="0" stop-color="#e6e9ee"/><stop offset=".38" stop-color="#a5abb4"/><stop offset=".72" stop-color="#565b63"/><stop offset="1" stop-color="#1a1c20"/></radialGradient>' +
      '<radialGradient id="rwDish" cx="62%" cy="66%" r="70%"><stop offset="0" stop-color="#c9ced5"/><stop offset=".55" stop-color="#7c828b"/><stop offset="1" stop-color="#2c2f35"/></radialGradient>' +
      '<radialGradient id="rwShade" cx="30%" cy="26%" r="90%"><stop offset=".45" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".78"/></radialGradient>' +
      '<clipPath id="rwClip"><circle cx="200" cy="200" r="150"/></clipPath>' +
      '<filter id="rwGlow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="3.5" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>' +
      '<linearGradient id="rwScan" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5cc8ff" stop-opacity="0"/><stop offset=".5" stop-color="#5cc8ff" stop-opacity=".35"/><stop offset="1" stop-color="#5cc8ff" stop-opacity="0"/></linearGradient>' +
      '</defs>' +
      /* Zielerfassung (Hologramm-Blau) */
      '<g class="holo" fill="none" stroke="#5cc8ff" stroke-opacity=".55" stroke-width="1.5">' +
        '<circle cx="200" cy="200" r="178" stroke-dasharray="3 9"/>' +
        '<path d="M22 60V22h38M378 60V22h-38M22 340v38h38M378 340v38h-38"/>' +
        '<path d="M200 6v26M200 368v26M6 200h26M368 200h26" stroke-opacity=".8"/></g>' +
      '<g clip-path="url(#rwClip)">' +
        '<circle cx="200" cy="200" r="150" fill="url(#rwBody)"/>' + g +
        /* Graben am Äquator */
        '<path d="M44 206 Q200 230 356 206" fill="none" stroke="#111317" stroke-width="7"/>' +
        '<path d="M44 211 Q200 235 356 211" fill="none" stroke="#e4e7ec" stroke-opacity=".45" stroke-width="1.3"/>' +
        /* Krater-Schüssel */
        '<circle cx="262" cy="128" r="40" fill="url(#rwDish)"/>' +
        '<circle cx="262" cy="128" r="40" fill="none" stroke="#2a2d33" stroke-width="2"/>' +
        '<circle cx="262" cy="128" r="27" fill="none" stroke="#3b3f46" stroke-opacity=".7"/>' +
        '<circle cx="262" cy="128" r="14" fill="none" stroke="#3b3f46" stroke-opacity=".7"/>' +
        '<circle cx="262" cy="128" r="5" fill="#2a2d33"/>' +
        '<circle cx="200" cy="200" r="150" fill="url(#rwShade)"/>' + lamps +
        '<rect class="scan" x="40" y="0" width="320" height="26" fill="url(#rwScan)"/>' +
      '</g>' +
      '<circle cx="200" cy="200" r="150" fill="none" stroke="#cfd4db" stroke-opacity=".25"/>' +
      '<g class="charge" filter="url(#rwGlow)">' + ch + '<circle cx="' + fx + '" cy="' + fy + '" r="6" fill="#d9ffd2"/></g>' +
      '<line class="beam" x1="' + fx + '" y1="' + fy + '" x2="760" y2="-170" stroke="#9dff8a" stroke-width="7" stroke-linecap="round" stroke-dasharray="600" filter="url(#rwGlow)"/>' +
      '<g class="holo"><text x="24" y="392" font-size="13" fill="#5cc8ff">ZIEL ERFASST</text><text x="376" y="392" font-size="13" fill="#5cc8ff" text-anchor="end">WISSEN 100 %</text></g>' +
      '</svg>';
  }
  function placeStation() {
    var box = D.querySelector(".world") || D.querySelector(".scene");
    if (!box || box.querySelector(".rw-station")) return;
    box.insertAdjacentHTML("beforeend", station());
    var s = box.querySelector(".rw-station");
    box.removeAttribute("aria-hidden"); box.style.pointerEvents = "auto";
    function fire() {
      if (s.classList.contains("fire")) return;
      s.classList.add("fire");
      setTimeout(function () { s.classList.remove("fire"); }, 2300);
    }
    s.addEventListener("click", fire);
    if (!reduce) setTimeout(fire, 9000);
  }

  /* ---------- 2. Sternkreuzer + Jäger ---------- */
  var CRUISER = '<svg class="rw-cruiser" viewBox="0 0 620 260" aria-hidden="true" style="transform:rotate(22deg)">' +
    '<defs><linearGradient id="rwHull" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c3c8cf"/><stop offset=".5" stop-color="#7f858e"/><stop offset="1" stop-color="#3a3e45"/></linearGradient></defs>' +
    '<path d="M610 150 L40 52 L22 130 L40 238 Z" fill="url(#rwHull)" stroke="#1d2025" stroke-width="2"/>' +
    '<path d="M610 150 L40 142" stroke="#2b2f35" stroke-width="2"/>' +
    '<g stroke="#2b2f35" stroke-opacity=".6"><path d="M480 128 L470 160M380 112 L368 170M280 95 L266 182M180 78 L166 196M100 64 L86 210"/></g>' +
    '<g fill="#9aa0a9" stroke="#1d2025" stroke-width="1.5"><rect x="70" y="92" width="120" height="34"/><rect x="92" y="70" width="80" height="24"/><rect x="112" y="40" width="44" height="32"/><rect x="98" y="30" width="72" height="12"/></g>' +
    '<circle cx="104" cy="26" r="6" fill="#b8bdc4" stroke="#1d2025"/><circle cx="164" cy="26" r="6" fill="#b8bdc4" stroke="#1d2025"/>' +
    '<g fill="#7fd3ff"><rect x="10" y="100" width="16" height="20" rx="3"/><rect x="10" y="132" width="16" height="22" rx="3"/><rect x="12" y="164" width="14" height="18" rx="3"/></g>' +
    '<g fill="#fff" opacity=".7"><circle cx="300" cy="140" r="1.4"/><circle cx="360" cy="146" r="1.2"/><circle cx="220" cy="130" r="1.4"/><circle cx="420" cy="150" r="1.1"/></g></svg>';
  function fighter(cls, col, bolt) {
    return '<svg class="rw-fighter ' + cls + '" viewBox="0 0 80 40" aria-hidden="true" style="top:' + (10 + Math.random() * 50).toFixed(0) + '%">' +
      '<path d="M76 20 L18 8 L6 4 L12 20 L6 36 L18 32 Z" fill="#b9bec6" stroke="#2a2d33" stroke-width="1.5"/>' +
      '<path d="M50 20 L24 14 L24 26 Z" fill="' + col + '" opacity=".85"/>' +
      '<rect x="0" y="17" width="10" height="6" rx="2" fill="#ff8a5c"/>' +
      '<g class="bolt"><rect x="78" y="18.5" width="18" height="3" rx="1.5" fill="' + bolt + '"/></g></svg>';
  }
  function placeFleet() {
    if (reduce) return;
    var head = D.querySelector("header"); if (!head || head.querySelector(".rw-fleet")) return;
    var f = D.createElement("div"); f.className = "rw-fleet"; f.setAttribute("aria-hidden", "true");
    f.innerHTML = CRUISER + fighter("f1", "#c0392b", "#ff5a4a") + fighter("f2", "#2f6fb0", "#7dff7a") + fighter("f3", "#c0392b", "#ff5a4a");
    head.insertBefore(f, head.firstChild.nextSibling);
  }

  /* ---------- 3. Lichtschwerter: Kacheln + Scroll-Balken ---------- */
  var SABERS = ["#4cc3ff", "#5dff7a", "#b06bff", "#ffd21f", "#ff4b3a"];
  function sabers(root) {
    (root || D).querySelectorAll(".card").forEach(function (c, i) {
      if (c.querySelector(".rw-saber")) return;
      var s = D.createElement("span"); s.className = "rw-saber"; s.setAttribute("aria-hidden", "true");
      c.style.setProperty("--rw-saber", SABERS[i % SABERS.length]);
      c.appendChild(s);
    });
  }
  function watchCards() {
    sabers();
    var host = D.getElementById("panels") || D.getElementById("grid");
    if (host) new MutationObserver(function () { sabers(host); }).observe(host, { childList: true, subtree: true });
    var tabs = D.getElementById("tabs");
    if (tabs) tabs.style.setProperty("--rw-saber", "#4cc3ff");
    /* Griff für den Scroll-Balken */
    var tries = 0, t = setInterval(function () {
      if (D.querySelector(".lw-scrollbar")) { clearInterval(t); var h = D.createElement("div"); h.className = "rw-hilt"; h.setAttribute("aria-hidden", "true"); D.body.appendChild(h); var up = function () { h.style.opacity = scrollY > 8 ? "1" : "0"; }; addEventListener("scroll", up, { passive: true }); up(); }
      else if (++tries > 20) clearInterval(t);
    }, 250);
  }

  /* ---------- 4. Kino-Vorspann ---------- */
  var TEXT = isAcademy ? {
    pre: "Vor gar nicht langer Zeit, in einem Klassenzimmer gar nicht so weit entfernt&nbsp;…",
    logo: "Lern<br>galaxie",
    ep: "Episode 13",
    title: "Die Academy erwacht",
    p: [
      "Es ist Lernzeit in der Galaxis. Junge Kadettinnen und Kadetten trainieren in der Academy: Deutsch, DaZ und Politik.",
      "Ihr Werkzeug: Wörter, Wissen und Mut. Jede Mission macht sie ein bisschen stärker.",
      "Jetzt bist du dran. Wähle deine Mission, sammle Erfahrung und erreiche das nächste Level …",
      "Möge das Wissen mit dir sein!"
    ]
  } : {
    pre: "Vor gar nicht langer Zeit, in einem Klassenzimmer gar nicht so weit entfernt&nbsp;…",
    logo: "Lern<br>galaxie",
    ep: "Episode 13",
    title: "Die Rückkehr der Kommaregeln",
    p: [
      "Es herrscht Unterrichtszeit in der Galaxis. Von ihrer geheimen Basis am Berufskolleg aus schickt eine kleine Flotte mutiger Lehrkräfte ihre Lernenden auf Missionen.",
      "Escape Rooms, Übungen und Werkzeuge für Deutsch, DaZ und Politik stehen bereit. Doch die gefürchteten Kommafehler sammeln sich am Rand der Galaxis …",
      "Nur mit Teamgeist, Grammatik und einer Prise Humor kann die Lerngalaxie den Frieden im Klassenzimmer bewahren …",
      "Möge das Wissen mit euch sein!"
    ]
  };
  var crawlKey = "rw-crawl-" + (isAcademy ? "aca" : "home");
  window.RWCrawl = { active: false, play: crawl };
  function crawl() {
    if (D.getElementById("rw-crawl")) return;
    window.RWCrawl.active = true;
    var o = D.createElement("div"); o.id = "rw-crawl"; o.setAttribute("role", "dialog"); o.setAttribute("aria-label", "Vorspann");
    o.innerHTML = '<canvas aria-hidden="true"></canvas>' +
      '<div class="pre" aria-hidden="true">' + TEXT.pre + '</div>' +
      '<div class="logo" aria-hidden="true"><b>' + TEXT.logo + '</b></div>' +
      '<div class="stage"><div class="roll"><h2><span class="ep">' + TEXT.ep + '</span>' + TEXT.title + '</h2>' +
      TEXT.p.map(function (t) { return "<p>" + t + "</p>"; }).join("") + '</div></div>' +
      '<button type="button" class="skip">Überspringen ⏭</button>';
    D.body.appendChild(o);
    var roll = o.querySelector(".roll"); roll.style.setProperty("--rw-t", (isAcademy ? 32 : 38) + "s");
    stars(o.querySelector("canvas"));
    var done = false;
    function end() {
      if (done) return; done = true;
      try { sessionStorage.setItem(crawlKey, "1"); } catch (e) {}
      o.classList.add("out");
      setTimeout(function () { o.remove(); window.RWCrawl.active = false; dispatchEvent(new Event("rw-crawl-end")); }, 700);
      removeEventListener("keydown", onKey);
    }
    function onKey(e) { if (e.key === "Escape" || e.key === "Enter" || e.key === " ") { e.preventDefault(); end(); } }
    o.addEventListener("click", end);
    addEventListener("keydown", onKey);
    roll.addEventListener("animationend", end);
    o.querySelector(".skip").focus({ preventScroll: true });
  }
  function stars(cv) {
    var c = cv.getContext("2d"), dpr = Math.min(2, devicePixelRatio || 1);
    cv.width = innerWidth * dpr; cv.height = innerHeight * dpr;
    for (var i = 0; i < 380; i++) {
      var r = Math.random();
      c.fillStyle = "rgba(255,255,255," + (.35 + r * .65).toFixed(2) + ")";
      c.fillRect(Math.random() * cv.width, Math.random() * cv.height, r > .93 ? 2 * dpr : dpr, r > .93 ? 2 * dpr : dpr);
    }
  }
  function maybeCrawl() {
    if (reduce || location.hash === "#qr") return;
    var seen = false; try { seen = !!sessionStorage.getItem(crawlKey); } catch (e) { seen = true; }
    if (seen) return;
    /* Startseite: erst nach dem Lehrkraft-Passwort */
    (function wait(n) {
      if (D.getElementById("lwGate")) { if (n < 600) setTimeout(function () { wait(n + 1); }, 500); return; }
      crawl();
    })(0);
  }
  function replayButton() {
    var b = D.createElement("button"); b.type = "button"; b.className = "rw-replay"; b.textContent = "▶ Vorspann ansehen";
    b.addEventListener("click", function (e) { e.stopPropagation(); crawl(); });
    var spot = D.querySelector(".sound") || D.querySelector(".snd");
    if (spot) { b.style.margin = "0"; spot.appendChild(b); }
  }

  /* ---------- 5. Emblem vor dem Titel (eigenes Abzeichen der Lerngalaxie) ---------- */
  function emblem() {
    var h = D.querySelector("h1"); if (!h || h.querySelector(".rw-emblem")) return;
    var s = D.createElementNS(NS, "svg"); s.setAttribute("class", "rw-emblem"); s.setAttribute("viewBox", "0 0 40 40"); s.setAttribute("aria-hidden", "true");
    s.innerHTML = '<circle cx="20" cy="20" r="17" fill="none" stroke="#ffd21f" stroke-width="2.5"/><path d="M20 4 L23 17 L36 20 L23 23 L20 36 L17 23 L4 20 L17 17Z" fill="#ffd21f"/><circle cx="20" cy="20" r="3.4" fill="#000"/>';
    h.insertBefore(s, h.firstChild);
  }

  function init() { placeStation(); placeFleet(); watchCards(); emblem(); replayButton(); maybeCrawl(); }
  if (D.readyState === "loading") D.addEventListener("DOMContentLoaded", init); else init();
})();
