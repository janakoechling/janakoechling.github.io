/* =====================================================================
   LORD KRAGOR – frei erfundener dunkler Gegenspieler der Lerngalaxie (eigene Figur, eigenes Geräusch).
   Taucht bei einem Fehler kurz unten rechts auf, brummt tief und verschwindet wieder.
   Einbinden:  <script src="/lib/kragor.js" defer></script>
   Auslösen:   window.RWKragor && RWKragor.show();        (optional eigener Text: RWKragor.show("…"))
   Ton: aus, wenn auf der Seite ein Knopf #sfx mit aria-pressed="false" steht oder ein Escape Room
        seine Effekte (Sfx.on) ausgeschaltet hat. Ganz ausschalten: Knopf „Aus“ in der Einblendung
        (merkt sich das Gerät, localStorage „kragor-aus“).
   ===================================================================== */
(function () {
  if (window.RWKragor) return;
  var D = document;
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
  var SAYS = ["Ha! Daneben … Versuch es noch einmal!", "Ein Fehler! Das gefällt mir … aber du gibst nicht auf, oder?", "Hmmm … Lies noch einmal genau. Dein Wissen hilft dir.", "Falsch! Doch Fehler machen dich nur stärker … leider.", "Hmmm … ich wittere einen Fehler. Prüf deine Antwort!"];
  var CSS = '/* Lord Kragor (Gegenspieler bei „nichts gefunden“) */ .rw-kragor{position:fixed;right:16px;bottom:16px;z-index:9000;display:flex;align-items:flex-end;gap:10px;max-width:min(420px,94vw);   transform:translateY(130%);opacity:0;transition:transform .5s cubic-bezier(.2,.9,.3,1.2),opacity .3s;pointer-events:none} .rw-kragor.on{transform:none;opacity:1;pointer-events:auto} .rw-kragor svg{width:96px;flex:none;filter:drop-shadow(0 0 16px rgba(255,59,48,.35))} .rw-kragor .visor{animation:rwlamp 1.2s ease-in-out infinite} .rw-kragor p{margin:0 0 30px;background:#120a10;color:#f3e9ee;border:1px solid #ff3b30;border-radius:6px;padding:10px 32px 10px 12px;font:600 15px/1.4 "Nunito Sans",system-ui,sans-serif;box-shadow:0 0 24px rgba(255,59,48,.3)} .rw-kragor p b{font-weight:700;display:block;color:#ff6b5f;font-family:Orbitron,sans-serif;font-size:12px;letter-spacing:.05em} .rw-kragor .kr-x{position:absolute;right:6px;bottom:58px;border:0;background:none;color:#f3e9ee;font-size:16px;cursor:pointer;padding:4px} ' +
    '.rw-kragor{font-family:"Nunito Sans",system-ui,sans-serif}.rw-kragor .kr-off{position:absolute;left:108px;bottom:8px;border:1px solid rgba(255,59,48,.5);background:#120a10;color:#f3e9ee;border-radius:3px;font:700 11px system-ui,sans-serif;padding:3px 7px;cursor:pointer}' +
    '@media(max-width:600px){.rw-kragor svg{width:68px}.rw-kragor p{font-size:14px}.rw-kragor .kr-off{left:78px}}' +
    '@media(prefers-reduced-motion:reduce){.rw-kragor,.rw-kragor *{animation:none!important;transition:none!important}}';
  var kr, n = 0, actx;
  function off() { try { return localStorage.getItem("kragor-aus") === "1"; } catch (e) { return false; } }
  function soundOn() {
    var b = D.getElementById("sfx"); if (b && b.getAttribute("aria-pressed") === "false") return false;
    try { if (typeof Sfx !== "undefined" && Sfx && Sfx.on === false) return false; } catch (e) {}
    return true;
  }
  function rumble() {
    if (!soundOn()) return;
    try { actx = actx || new (window.AudioContext || window.webkitAudioContext)(); if (actx.state === "suspended") actx.resume(); } catch (e) { return; }
    var a = actx, t = a.currentTime, lp = a.createBiquadFilter(), g = a.createGain();
    lp.type = "lowpass"; lp.frequency.value = 320; g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.09, t + .25); g.gain.exponentialRampToValueAtTime(.0001, t + 1.6);
    lp.connect(g).connect(a.destination);
    [55, 82.4, 58].forEach(function (f, i) { var o = a.createOscillator(); o.type = i ? "triangle" : "sawtooth"; o.frequency.setValueAtTime(f, t); o.frequency.linearRampToValueAtTime(f * .85, t + 1.5); o.connect(lp); o.start(t); o.stop(t + 1.7); });
  }
  function build() {
    var st = D.createElement("style"); st.textContent = CSS; D.head.appendChild(st);
    kr = D.createElement("div"); kr.className = "rw-kragor"; kr.setAttribute("role", "status");
    kr.innerHTML = KRAGOR + '<p></p><button type="button" class="kr-x" aria-label="Lord Kragor wegschicken">✕</button><button type="button" class="kr-off" title="Lord Kragor auf diesem Gerät ausschalten">Aus</button>';
    D.body.appendChild(kr);
    kr.querySelector(".kr-x").addEventListener("click", function () { kr.classList.remove("on"); });
    kr.querySelector(".kr-off").addEventListener("click", function () { try { localStorage.setItem("kragor-aus", "1"); } catch (e) {} kr.classList.remove("on"); });
  }
  function show(text) {
    if (off() || !D.body) return;
    if (!kr) build();
    kr.querySelector("p").innerHTML = "<b>Lord Kragor:</b> " + String(text || SAYS[n++ % SAYS.length]).replace(/</g, "&lt;");
    kr.classList.remove("on"); void kr.offsetWidth; kr.classList.add("on");
    rumble();
    clearTimeout(kr._t); kr._t = setTimeout(function () { kr.classList.remove("on"); }, 5000);
  }
  window.RWKragor = { show: show, on: function () { try { localStorage.removeItem("kragor-aus"); } catch (e) {} } };
})();
