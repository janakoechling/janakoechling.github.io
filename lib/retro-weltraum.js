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

  /* ---------- 1b. Freundlicher Wald- und Seenplanet (statt Kampfstation, Wunsch vom 16.12.2026) ---------- */
  function planet() {
    var i, land = "", lakes = "", cl = "", cl2 = "";
    /* Kontinente: zwei Durchläufe nebeneinander, damit die Drehung nahtlos ist */
    for (var k = 0; k < 2; k++) {
      var o = k * 300;
      land += '<path d="M' + (60 + o) + ' 120 q40 -30 90 -6 q30 18 10 50 q-20 30 -70 22 q-45 -10 -30 -66z" fill="#3f9b4f"/>' +
        '<path d="M' + (180 + o) + ' 210 q50 -24 100 4 q26 22 -6 54 q-40 30 -86 8 q-30 -24 -8 -66z" fill="#46a457"/>' +
        '<path d="M' + (40 + o) + ' 250 q36 -12 60 14 q14 30 -24 40 q-40 4 -46 -24z" fill="#5bb562"/>' +
        '<path d="M' + (230 + o) + ' 90 q30 -8 44 14 q4 20 -26 22 q-26 -2 -18 -36z" fill="#5bb562"/>';
      /* Wälder (dunkle Tupfen) */
      for (i = 0; i < 26; i++) land += '<circle cx="' + (o + 40 + rnd() * 260).toFixed(0) + '" cy="' + (90 + rnd() * 220).toFixed(0) + '" r="' + (4 + rnd() * 7).toFixed(1) + '" fill="#2a7a3c" opacity=".55"/>';
      lakes += '<ellipse cx="' + (110 + o) + '" cy="142" rx="14" ry="7" fill="#7fd3f0"/><ellipse cx="' + (235 + o) + '" cy="236" rx="18" ry="8" fill="#7fd3f0"/><ellipse cx="' + (70 + o) + '" cy="272" rx="9" ry="5" fill="#7fd3f0"/>';
      cl += '<path d="M' + (20 + o) + ' 170 q30 -14 60 0 q20 -10 40 2 q-20 10 -50 8 q-30 4 -50 -10z" fill="#fff" opacity=".85"/>' +
        '<path d="M' + (160 + o) + ' 300 q40 -12 80 2 q-30 12 -80 -2z" fill="#fff" opacity=".75"/>';
      cl2 += '<path d="M' + (120 + o) + ' 100 q40 -10 76 4 q-36 10 -76 -4z" fill="#fff" opacity=".6"/><path d="M' + (230 + o) + ' 190 q26 -8 52 2 q-26 8 -52 -2z" fill="#fff" opacity=".7"/>';
    }
    return '<svg class="rw-planet" viewBox="0 0 400 400" role="img" aria-label="Freundlicher Wald- und Seenplanet">' +
      '<defs>' +
      '<radialGradient id="rwSea" cx="35%" cy="30%" r="80%"><stop offset="0" stop-color="#8fe0ff"/><stop offset=".5" stop-color="#2f9ed6"/><stop offset="1" stop-color="#145a8f"/></radialGradient>' +
      '<radialGradient id="rwNight" cx="30%" cy="26%" r="95%"><stop offset=".5" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#020a1c" stop-opacity=".7"/></radialGradient>' +
      '<radialGradient id="rwAir" r=".5"><stop offset=".78" stop-color="#9fe8ff" stop-opacity="0"/><stop offset=".86" stop-color="#9fe8ff" stop-opacity=".55"/><stop offset="1" stop-color="#9fe8ff" stop-opacity="0"/></radialGradient>' +
      '<radialGradient id="rwMoon" cx="35%" cy="30%" r="80%"><stop offset="0" stop-color="#fff6dc"/><stop offset="1" stop-color="#c9b48a"/></radialGradient>' +
      '<clipPath id="rwPc"><circle cx="200" cy="200" r="140"/></clipPath>' +
      '</defs>' +
      '<g fill="#fff"><circle class="twk" cx="40" cy="60" r="2"/><circle class="twk" cx="360" cy="50" r="1.6"/><circle class="twk" cx="372" cy="330" r="2.2"/><circle class="twk" cx="30" cy="320" r="1.6"/></g>' +
      '<circle class="glow" cx="200" cy="200" r="172" fill="url(#rwAir)"/>' +
      '<g clip-path="url(#rwPc)">' +
        '<circle cx="200" cy="200" r="140" fill="url(#rwSea)"/>' +
        '<g class="land">' + land + lakes + '</g>' +
        '<g class="clouds">' + cl + '</g><g class="clouds2">' + cl2 + '</g>' +
        '<circle cx="200" cy="200" r="140" fill="url(#rwNight)"/>' +
        '<ellipse cx="150" cy="130" rx="46" ry="26" fill="#fff" opacity=".16" transform="rotate(-30 150 130)"/>' +
      '</g>' +
      '<circle cx="200" cy="200" r="140" fill="none" stroke="#c9f2ff" stroke-opacity=".5" stroke-width="2"/>' +
      '<g class="moonorb"><circle cx="200" cy="26" r="13" fill="url(#rwMoon)"/><circle cx="196" cy="23" r="2.5" fill="#b49c70" opacity=".6"/></g>' +
      /* kleines Shuttle auf dem Weg nach Hause */
      '<g class="ship"><g transform="translate(330 300) rotate(-28)"><path d="M0 0 L26 -6 L30 0 L26 6Z" fill="#e8ecf1" stroke="#5a616c"/><path d="M8 -4 L14 -14 L18 -4Z M8 4 L14 14 L18 4Z" fill="#cfd5dd" stroke="#5a616c"/><rect x="-6" y="-2" width="7" height="4" rx="2" fill="#7fd3ff"/></g></g>' +
      '</svg>';
  }
  function placePlanet() {
    var box = D.querySelector(".world") || D.querySelector(".scene");
    if (!box || box.querySelector(".rw-planet")) return;
    box.insertAdjacentHTML("beforeend", planet());
  }

  /* ---------- 1c. Eigene Heldentruppe (frei erfunden): Pilotin Kira, Kommandant Aras, Copilot Brumm ---------- */
  var KIRA = '<svg viewBox="0 0 100 170" aria-hidden="true">' +
    '<rect x="34" y="118" width="13" height="40" rx="4" fill="#e8661a"/><rect x="53" y="118" width="13" height="40" rx="4" fill="#e8661a"/>' +
    '<rect x="31" y="150" width="18" height="12" rx="4" fill="#4a3426"/><rect x="51" y="150" width="18" height="12" rx="4" fill="#4a3426"/>' +
    '<rect x="28" y="68" width="44" height="58" rx="14" fill="#ff8a2a"/>' +
    '<path d="M38 68 L50 84 L62 68Z" fill="#2f5d9e"/><rect x="28" y="108" width="44" height="6" fill="#55595f"/><rect x="46" y="107" width="8" height="8" rx="1" fill="#e9c46a"/>' +
    '<circle cx="62" cy="88" r="5" fill="#ffe27a" stroke="#c0841a"/>' +
    '<rect x="14" y="72" width="12" height="38" rx="6" fill="#ff8a2a" transform="rotate(14 20 72)"/>' +
    '<g class="wave"><rect x="72" y="44" width="12" height="36" rx="6" fill="#ff8a2a" transform="rotate(-20 78 78)"/><circle cx="86" cy="44" r="6" fill="#f2c9a4"/></g>' +
    '<circle cx="50" cy="44" r="21" fill="#f2c9a4"/>' +
    '<path d="M28 46 Q26 20 50 19 Q74 20 72 46 L68 46 Q66 30 50 30 Q34 30 32 46Z" fill="#1d1b22"/>' +
    '<g fill="#9fd8ff" stroke="#3b3f46" stroke-width="2"><circle cx="42" cy="29" r="6"/><circle cx="58" cy="29" r="6"/></g><path d="M30 29h6M64 29h6" stroke="#3b3f46" stroke-width="2.5"/>' +
    '<circle cx="43" cy="46" r="2.4" fill="#1d1b22"/><circle cx="57" cy="46" r="2.4" fill="#1d1b22"/><path d="M43 54 Q50 59 57 54" stroke="#9c4a32" stroke-width="2" fill="none" stroke-linecap="round"/>' +
    '<circle cx="38" cy="52" r="3" fill="#ff9e8a" opacity=".5"/><circle cx="62" cy="52" r="3" fill="#ff9e8a" opacity=".5"/></svg>';
  var ARAS = '<svg viewBox="0 0 100 190" aria-hidden="true">' +
    '<path d="M24 62 Q50 52 76 62 L88 182 L12 182Z" fill="#26407e"/>' +
    '<path d="M32 66 L68 66 L74 180 L26 180Z" fill="#2f7d6d"/><rect x="30" y="112" width="40" height="7" fill="#7a5233"/>' +
    '<path d="M50 66 L50 180" stroke="#e9c46a" stroke-width="2"/>' +
    '<circle cx="34" cy="66" r="5" fill="#e9c46a"/><circle cx="66" cy="66" r="5" fill="#e9c46a"/>' +
    '<rect x="78" y="40" width="4" height="146" rx="2" fill="#8a6a45"/><circle class="orb" cx="80" cy="36" r="7" fill="#9fe8ff"/>' +
    '<rect x="66" y="80" width="12" height="34" rx="6" fill="#2f7d6d" transform="rotate(-18 72 80)"/>' +
    '<circle cx="50" cy="40" r="19" fill="#e0b48f"/>' +
    '<path d="M31 38 Q32 18 50 18 Q68 18 69 38 Q62 28 50 28 Q38 28 31 38Z" fill="#b9bcc2"/>' +
    '<path d="M34 46 Q36 64 50 64 Q64 64 66 46 Q60 54 50 54 Q40 54 34 46Z" fill="#c9ccd2"/>' +
    '<circle cx="43" cy="41" r="2.2" fill="#2a2420"/><circle cx="57" cy="41" r="2.2" fill="#2a2420"/><path d="M38 35h9M53 35h9" stroke="#8d9096" stroke-width="2.4" stroke-linecap="round"/>' +
    '<path d="M45 52 Q50 55 55 52" stroke="#7a4a32" stroke-width="2" fill="none" stroke-linecap="round"/></svg>';
  var BRUMM = '<svg viewBox="0 0 130 190" aria-hidden="true">' +
    '<path d="M18 96 L10 88 L20 84 L14 72 L26 72 L24 58 L36 62 L40 48 L50 56 L58 42 L66 54 L76 42 L82 56 L94 48 L96 62 L108 58 L106 72 L118 72 L112 84 L122 88 L114 96 L122 110 L112 116 L118 132 L106 134 L108 150 L96 148 L92 164 L80 156 L70 170 L62 158 L50 168 L44 154 L32 158 L30 144 L18 144 L22 130 L10 124 L18 112 L8 104Z" fill="#2fa58f"/>' +
    '<ellipse cx="65" cy="112" rx="40" ry="44" fill="#47c2a8"/>' +
    '<ellipse cx="18" cy="70" rx="10" ry="22" fill="#2fa58f" transform="rotate(-30 18 70)"/><ellipse cx="112" cy="70" rx="10" ry="22" fill="#2fa58f" transform="rotate(30 112 70)"/>' +
    '<path d="M28 74 Q65 30 102 74" stroke="#3b3f46" stroke-width="5" fill="none"/><rect x="20" y="70" width="12" height="18" rx="4" fill="#3b3f46"/><path d="M28 86 Q34 106 52 104" stroke="#3b3f46" stroke-width="3" fill="none"/><circle cx="53" cy="104" r="3.5" fill="#ff5a4a"/>' +
    '<circle cx="50" cy="88" r="11" fill="#fff"/><circle cx="80" cy="88" r="11" fill="#fff"/><circle class="eye" cx="52" cy="90" r="5.5" fill="#1d1b22"/><circle class="eye" cx="82" cy="90" r="5.5" fill="#1d1b22"/>' +
    '<ellipse cx="65" cy="102" rx="7" ry="5" fill="#1f5f55"/><path d="M52 112 Q65 124 78 112" stroke="#1f5f55" stroke-width="3" fill="none" stroke-linecap="round"/>' +
    '<path d="M40 132 Q65 142 90 132 L86 142 Q65 150 44 142Z" fill="#ffd21f"/>' +
    '<ellipse cx="45" cy="178" rx="14" ry="8" fill="#2fa58f"/><ellipse cx="85" cy="178" rx="14" ry="8" fill="#2fa58f"/></svg>';
  var CREW = [
    { n: "Pilotin Kira", svg: KIRA, says: ["Hi, ich bin Kira! Bereit für die nächste Mission?", "Anschnallen, wir starten gleich!", "Ein Tipp: Erst lesen, dann losfliegen."] },
    { n: "Kommandant Aras", svg: ARAS, says: ["Willkommen an Bord. Jede Übung macht dich stärker.", "Fehler sind Sternenstaub – daraus wird Wissen.", "Ruhig bleiben, genau hinsehen, dann gelingt es."] },
    { n: "Copilot Brumm", svg: BRUMM, says: ["Brummmm! (Das heißt: Viel Spaß beim Lernen!)", "Bruumm-brumm! (Ich glaube an dich!)", "Brumm? (Schon die Suche ausprobiert?)"] }
  ];
  function placeCrew() {
    var box = D.querySelector(".world"); if (!box || box.querySelector(".rw-crew")) return;
    var c = D.createElement("div"); c.className = "rw-crew";
    c.innerHTML = '<div class="rw-bubble" aria-live="polite"></div>' + CREW.map(function (m, i) {
      return '<button type="button" class="rw-hero h' + i + '" aria-label="' + m.n + ' sagt etwas">' + m.svg + '<span class="rw-name">' + m.n.split(" ").pop() + '</span></button>';
    }).join("");
    box.appendChild(c);
    var bub = c.querySelector(".rw-bubble"), k = [0, 0, 0], t;
    function say(i) {
      var m = CREW[i]; bub.innerHTML = "<b>" + m.n + ":</b> " + m.says[k[i]++ % m.says.length];
      bub.className = "rw-bubble on p" + i; clearTimeout(t); t = setTimeout(function () { bub.className = "rw-bubble"; }, 5200);
      c.querySelectorAll(".rw-hero").forEach(function (b, j) { b.classList.toggle("talk", j === i); });
      blip(i);
    }
    c.querySelectorAll(".rw-hero").forEach(function (b, i) { b.addEventListener("click", function () { say(i); }); });
    if (!reduce) { var n = 0; setTimeout(function loop() { if (!D.hidden && !D.getElementById("rw-crawl")) say(n++ % 3); setTimeout(loop, 9000); }, 3500); }
  }

  /* ---------- 1d. Lord Kragor: taucht auf, wenn die Suche nichts findet (tiefes, selbst erzeugtes Brummen) ---------- */
  var KRAGOR = '<svg viewBox="0 0 120 170" aria-hidden="true">' +
    '<path d="M22 60 Q60 46 98 60 L112 168 L8 168Z" fill="#4a1022"/>' +
    '<path d="M32 64 L88 64 L92 166 L28 166Z" fill="#2b2233"/>' +
    '<path d="M26 60 Q40 50 52 62 L46 76 L22 72Z M94 60 Q80 50 68 62 L74 76 L98 72Z" fill="#6c5a7a"/>' +
    '<path d="M36 100 L84 100 L80 112 L40 112Z" fill="#6c5a7a"/><rect x="54" y="98" width="12" height="16" rx="2" fill="#c9a227"/>' +
    '<path d="M34 92 Q60 110 86 92 L84 104 Q60 120 36 104Z" fill="#3a2f45"/>' +
    '<path d="M38 24 Q60 6 82 24 L86 56 L72 64 L48 64 L34 56Z" fill="#3a2f45" stroke="#6c5a7a" stroke-width="2"/>' +
    '<path d="M60 8 L64 26 L56 26Z" fill="#6c5a7a"/>' +
    '<path d="M38 26 Q22 18 18 2 Q32 10 42 20Z M82 26 Q98 18 102 2 Q88 10 78 20Z" fill="#6c5a7a"/>' +
    '<path class="visor" d="M42 38 L78 38 L74 44 L46 44Z" fill="#ff3b30"/>' +
    '<path d="M60 46 L60 60 M52 50 L52 58 M68 50 L68 58" stroke="#6c5a7a" stroke-width="2"/></svg>';
  var KR_SAYS = ["Ha! Daneben … Versuch es mit einem anderen Wort!", "Nichts gefunden. Das gefällt mir … aber du gibst nicht auf, oder?", "Hmmm … Prüf die Schreibweise. Die helle Seite hilft dir."];
  var kr, krN = 0, actx;
  function sfxOn() { var b = D.getElementById("sfx"); return !b || b.getAttribute("aria-pressed") !== "false"; }
  function ctx() { try { actx = actx || new (window.AudioContext || window.webkitAudioContext)(); if (actx.state === "suspended") actx.resume(); return actx; } catch (e) { return null; } }
  function blip(i) {
    if (!sfxOn()) return; var a = ctx(); if (!a) return;
    var o = a.createOscillator(), g = a.createGain(), f = [660, 440, 180][i] || 500;
    o.type = i === 2 ? "sawtooth" : "sine"; o.frequency.setValueAtTime(f, a.currentTime); o.frequency.exponentialRampToValueAtTime(f * (i === 2 ? .7 : 1.4), a.currentTime + .18);
    g.gain.setValueAtTime(.0001, a.currentTime); g.gain.exponentialRampToValueAtTime(.05, a.currentTime + .02); g.gain.exponentialRampToValueAtTime(.0001, a.currentTime + .25);
    o.connect(g).connect(a.destination); o.start(); o.stop(a.currentTime + .3);
  }
  function rumble() {
    if (!sfxOn()) return; var a = ctx(); if (!a) return;
    var t = a.currentTime, lp = a.createBiquadFilter(), g = a.createGain();
    lp.type = "lowpass"; lp.frequency.value = 320; g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.09, t + .25); g.gain.exponentialRampToValueAtTime(.0001, t + 1.6);
    lp.connect(g).connect(a.destination);
    [55, 82.4, 58].forEach(function (f, i) { var o = a.createOscillator(); o.type = i ? "triangle" : "sawtooth"; o.frequency.setValueAtTime(f, t); o.frequency.linearRampToValueAtTime(f * .85, t + 1.5); o.connect(lp); o.start(t); o.stop(t + 1.7); });
  }
  function kragor(text) {
    if (!kr) {
      kr = D.createElement("div"); kr.className = "rw-kragor"; kr.setAttribute("role", "status");
      kr.innerHTML = KRAGOR + '<p></p><button type="button" aria-label="Lord Kragor wegschicken">✕</button>';
      D.body.appendChild(kr);
      kr.querySelector("button").addEventListener("click", function () { kr.classList.remove("on"); });
    }
    kr.querySelector("p").innerHTML = "<b>Lord Kragor:</b> " + (text || KR_SAYS[krN++ % KR_SAYS.length]);
    kr.classList.remove("on"); void kr.offsetWidth; kr.classList.add("on");
    rumble();
    clearTimeout(kr._t); kr._t = setTimeout(function () { kr.classList.remove("on"); }, 5500);
  }
  window.RWKragor = { show: kragor };
  function watchSearch() {
    var q = D.getElementById("q"), host = D.getElementById("panels"); if (!q || !host) return;
    var last = "", t;
    q.addEventListener("input", function () {
      clearTimeout(t);
      t = setTimeout(function () {
        var v = q.value.trim(); if (!v || v === last) return;
        var empty = host.querySelector(".panel:not([hidden]) .empty");
        if (empty) { last = v; kragor(); }
      }, 1300);
    });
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

  function init() { placePlanet(); if (!isAcademy) { placeCrew(); watchSearch(); } placeFleet(); watchCards(); emblem(); replayButton(); maybeCrawl(); }
  if (D.readyState === "loading") D.addEventListener("DOMContentLoaded", init); else init();
})();
