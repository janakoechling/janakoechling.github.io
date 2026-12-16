/* =====================================================================================
   Jana Köchlings Lerngalaxie Academy – interaktive 3D-Galaxie
   Technik: Three.js (lokal in /lib/vendor/three), GSAP (lokal), Driver.js (lokal), Fuse.js (lokal).
   Inhalte kommen ausschließlich aus /academy/angebote.js – hier muss für neue Angebote nichts geändert werden.
   Alle Texturen, Planeten, Raumstationen, Schiffe, Klänge und Musik werden hier selbst erzeugt
   (keine fremden Bilder, Logos, Schriften oder Musikstücke).
   Gespeichert wird nur auf diesem Gerät: aca-progress (Fortschritt), aca3d-ton/-musik/-bewegung, aca-tour3d.
   ===================================================================================== */
(function () {
  "use strict";
  const D = document, W = window, $ = (id) => D.getElementById(id);
  const CFG = W.ACADEMY || { FAECHER: [], ANGEBOTE: [] };
  const FA = CFG.FAECHER;
  const AN = CFG.ANGEBOTE.map((a, i) => Object.assign({ auchIn: [], klasse: ["alle"], niveau: [], stichworte: [], farbe: "", planet: "fels" }, a, { id: "m" + i }));
  const PV = W.ACA_PREVIEW || null; /* nur in der Vorschau gesetzt: Links zeigen dann auf die echte Website */
  const asset = (p) => (PV && p ? PV.asset(p) : p);
  const link = (u) => (PV && /^\//.test(u) ? PV.site + u : u);
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const fachOf = (id) => FA.find((f) => f.id === id);
  const inSys = (f) => AN.filter((a) => a.fach === f.id || a.auchIn.indexOf(f.id) >= 0);
  const ls = {
    get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : v === "1"; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, v ? "1" : "0"); } catch (e) {} }
  };
  const reduced = !!(W.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches);
  const SET = { sfx: ls.get("aca3d-ton", false), music: ls.get("aca3d-musik", false), motion: ls.get("aca3d-bewegung", !reduced) };
  const S = { view: "galaxy", sys: null, list: false, sel: null, hov: null, q: "", fach: "", kl: "", nv: "", flying: false };
  const ICO = {
    go: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h13M13 6l6 6-6 6"/></svg>',
    gal: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="2.2"/><path d="M12 4c5 0 8 3 8 6M12 20c-5 0-8-3-8-6M4 9c1-3 4-5 8-5M20 15c-1 3-4 5-8 5"/></svg>'
  };
  const lvText = (a) => (a.klasse.indexOf("alle") >= 0 ? "Alle Klassen" : "Klasse " + a.klasse.join(" / "));
  const nvText = (a) => (!a.niveau.length ? "—" : a.niveau.length > 1 ? a.niveau[0] + "–" + a.niveau[a.niveau.length - 1] : a.niveau[0]);

  /* ================= Fortschritt (gleiches Verfahren wie bisher: /warp-in.js trägt Seiten ein) ================= */
  const progKey = (h) => { try { const u = new URL(h, location.href); return u.origin === location.origin ? u.pathname.replace(/index\.html$/, "") : u.href; } catch (e) { return h; } };
  const progData = () => { try { return JSON.parse(localStorage.getItem("aca-progress") || "{}") || {}; } catch (e) { return {}; } };
  const isDone = (a) => !!progData()[progKey(a.url)];
  function markExternal(a) {
    const k = progKey(a.url); if (!/^https?:/.test(k)) return;
    const o = progData(); if (!o[k]) { o[k] = Date.now(); try { localStorage.setItem("aca-progress", JSON.stringify(o)); } catch (x) {} }
  }
  function drawProgress() {
    const done = AN.filter(isDone).length, n = AN.length, pct = n ? Math.round(done / n * 100) : 0;
    $("progPct").textContent = pct + " %";
    $("progRing").style.strokeDashoffset = (75.4 * (1 - (n ? done / n : 0))).toFixed(1);
    $("prog").setAttribute("aria-label", "Fortschritt: " + pct + " Prozent, " + done + " von " + n + " Missionen");
    $("progSum").textContent = done ? done + " von " + n + " Missionen bereist (" + pct + " %)." + (pct >= 100 ? " Du hast alles entdeckt!" : " Weiter so!") : "Noch " + n + (n === 1 ? " Mission wartet" : " Missionen warten") + " auf dich.";
    $("progRows").innerHTML = FA.map((f) => { const it = inSys(f), d = it.filter(isDone).length;
      return '<div class="pp-row" style="--c:' + f.farbe + '"><div class="l"><span>' + esc(f.name) + "</span><span>" + d + "/" + it.length + '</span></div><div class="pp-bar"><i style="width:' + (it.length ? Math.round(d / it.length * 100) : 0) + '%"></i></div></div>'; }).join("");
  }
  $("prog").onclick = (e) => { e.stopPropagation(); const p = $("progPanel"), open = p.hidden; p.hidden = !open; $("prog").setAttribute("aria-expanded", open); if (open) { drawProgress(); AU.sfx("open"); } };
  D.addEventListener("click", (e) => { if (!$("progPanel").hidden && !e.target.closest(".progwrap")) { $("progPanel").hidden = true; $("prog").setAttribute("aria-expanded", "false"); } });

  /* ================= Klang: selbst erzeugt (Web Audio), standardmäßig AUS ================= */
  const AU = (() => {
    let ac = null, master, sfxBus, musBus, rev, musicOn = false, musT = 0, chordI = 0, drone = null;
    function init() {
      if (ac) return ac;
      const AC = W.AudioContext || W.webkitAudioContext; if (!AC) return null;
      try { ac = new AC(); } catch (e) { return null; }
      master = ac.createGain(); master.gain.value = 0.9; master.connect(ac.destination);
      rev = ac.createConvolver(); const len = ac.sampleRate * 3, ir = ac.createBuffer(2, len, ac.sampleRate);
      for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.6); }
      rev.buffer = ir; const rg = ac.createGain(); rg.gain.value = 0.32; rev.connect(rg); rg.connect(master);
      sfxBus = ac.createGain(); sfxBus.gain.value = 0.55; sfxBus.connect(master); sfxBus.connect(rev);
      musBus = ac.createGain(); musBus.gain.value = 0; musBus.connect(master); musBus.connect(rev);
      return ac;
    }
    function tone(f, t0, dur, vol, type, f2, bus) {
      const o = ac.createOscillator(), g = ac.createGain(); o.type = type || "sine"; o.frequency.setValueAtTime(f, t0);
      if (f2) o.frequency.exponentialRampToValueAtTime(f2, t0 + dur);
      g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(vol, t0 + Math.min(0.02, dur / 3)); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      o.connect(g); g.connect(bus || sfxBus); o.start(t0); o.stop(t0 + dur + 0.05);
    }
    function whoosh(dur) {
      const t = ac.currentTime, n = ac.createBufferSource(), b = ac.createBuffer(1, ac.sampleRate * dur, ac.sampleRate), d = b.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      n.buffer = b; const bp = ac.createBiquadFilter(); bp.type = "bandpass"; bp.Q.value = 1.4;
      bp.frequency.setValueAtTime(180, t); bp.frequency.exponentialRampToValueAtTime(2600, t + dur * 0.55); bp.frequency.exponentialRampToValueAtTime(300, t + dur);
      const g = ac.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.22, t + dur * 0.5); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      n.connect(bp); bp.connect(g); g.connect(sfxBus); n.start(t); n.stop(t + dur);
      tone(70, t + dur * 0.45, 1.2, 0.18, "sine", 38);
    }
    function sfx(kind) {
      if (!SET.sfx || !init()) return; if (ac.state === "suspended") ac.resume();
      const t = ac.currentTime;
      if (kind === "tick") tone(1800, t, 0.05, 0.035, "sine", 2200);
      else if (kind === "sel") { tone(520, t, 0.14, 0.07, "triangle"); tone(780, t + 0.07, 0.2, 0.06, "triangle"); }
      else if (kind === "open") tone(900, t, 0.22, 0.045, "sine", 1400);
      else if (kind === "back") tone(700, t, 0.25, 0.05, "triangle", 350);
      else if (kind === "warp") whoosh(1.8);
    }
    const CH = [[110, 130.81, 164.81], [87.31, 110, 130.81], [130.81, 164.81, 196], [98, 123.47, 146.83]];
    function chord() {
      if (!musicOn) return; const t = ac.currentTime, c = CH[chordI++ % CH.length];
      c.forEach((f) => [-5, 5].forEach((det) => {
        const o = ac.createOscillator(), lp = ac.createBiquadFilter(), g = ac.createGain();
        o.type = "sawtooth"; o.frequency.value = f; o.detune.value = det; lp.type = "lowpass"; lp.frequency.setValueAtTime(320, t); lp.frequency.linearRampToValueAtTime(900, t + 4); lp.frequency.linearRampToValueAtTime(380, t + 9);
        g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.03, t + 3); g.gain.linearRampToValueAtTime(0.0001, t + 9.5);
        o.connect(lp); lp.connect(g); g.connect(musBus); o.start(t); o.stop(t + 10);
      }));
      if (Math.random() < 0.6) tone(c[2] * 4, t + 2 + Math.random() * 3, 3.5, 0.012, "sine", null, musBus);
      musT = setTimeout(chord, 7000);
    }
    function music(on) {
      musicOn = on; if (!init()) return; if (ac.state === "suspended") ac.resume();
      const t = ac.currentTime; musBus.gain.cancelScheduledValues(t); musBus.gain.setValueAtTime(musBus.gain.value, t);
      if (on) {
        musBus.gain.linearRampToValueAtTime(0.9, t + 2);
        if (!drone) { drone = ac.createOscillator(); const g = ac.createGain(); drone.frequency.value = 55; g.gain.value = 0.05; drone.connect(g); g.connect(musBus); drone.start(); }
        clearTimeout(musT); chord();
      } else { musBus.gain.linearRampToValueAtTime(0, t + 1.2); clearTimeout(musT); }
    }
    return { sfx, music, init };
  })();
  function paintSet() {
    const s = (id, on, a, b) => { const el = $(id); el.setAttribute("aria-pressed", on); el.classList.toggle("off", !on); $(id + "T").textContent = on ? a : b; el.setAttribute("aria-label", on ? a : b); };
    s("bSfx", SET.sfx, "Ton an", "Ton aus"); s("bMusic", SET.music, "Musik an", "Musik aus"); s("bMotion", SET.motion, "Bewegung an", "Bewegung aus");
    D.body.classList.toggle("calm", !SET.motion);
  }
  $("bSfx").onclick = () => { SET.sfx = !SET.sfx; ls.set("aca3d-ton", SET.sfx); paintSet(); AU.sfx("sel"); };
  $("bMusic").onclick = () => { SET.music = !SET.music; ls.set("aca3d-musik", SET.music); paintSet(); AU.music(SET.music); };
  $("bMotion").onclick = () => { SET.motion = !SET.motion; ls.set("aca3d-bewegung", SET.motion); paintSet(); };
  paintSet();
  if (SET.music) { const go = () => { ["pointerdown", "keydown"].forEach((e) => removeEventListener(e, go, true)); if (SET.music) AU.music(true); }; ["pointerdown", "keydown"].forEach((e) => addEventListener(e, go, true)); }
  addEventListener("pagehide", () => { if (SET.music) AU.music(false); });

  /* ================= Bausteine für Vorschau und Liste ================= */
  const cover = (a, f) => '<div class="pv-img" style="--c:' + (a.farbe || f.farbe) + '">' +
    (a.bild ? '<img src="' + esc(asset(a.bild)) + '" alt="" loading="lazy">' : '<div class="pv-gen"></div>') +
    (a.neu ? '<span class="new">NEU</span>' : "") + (isDone(a) ? '<span class="done">✓ bereist</span>' : "") + "</div>";
  const goLink = (a) => '<a class="go" href="' + esc(link(a.url)) + '" data-mission="' + a.id + '" data-warp-title="' + esc(a.titel) + '" data-warp-ico="🚀"' +
    (PV ? ' target="_blank" rel="noopener"' : "") + ">" + ICO.go + "Mission starten</a>";
  D.addEventListener("click", (e) => { const g = e.target.closest && e.target.closest("[data-mission]"); if (!g) return; const a = AN.find((x) => x.id === g.dataset.mission); if (a) { markExternal(a); AU.sfx("warp"); } });

  function showPreview(a, f) {
    f = f || fachOf(a.fach);
    const p = $("preview");
    p.style.setProperty("--c", f.farbe);
    p.innerHTML = '<button class="x" type="button" id="pvX" aria-label="Vorschau schließen">×</button>' + cover(a, f) +
      '<div class="pv-body"><div class="pv-f">' + esc(f.name) + (a.fach !== f.id ? " · " + esc(fachOf(a.fach).name) : "") + "</div><h2>" + esc(a.titel) + "</h2><p>" + esc(a.beschreibung) + "</p>" +
      '<dl class="facts"><div><dt>Klassenstufe</dt><dd>' + esc(lvText(a)) + "</dd></div><div><dt>Sprachniveau</dt><dd>" + esc(nvText(a)) + "</dd></div>" +
      "<div><dt>Dauer</dt><dd>" + esc(a.dauer || "—") + "</dd></div><div><dt>Lernformat</dt><dd>" + esc(a.format || "—") + "</dd></div></dl>" + goLink(a) + "</div>";
    if (p.hidden || p.dataset.id !== a.id) { p.hidden = false; p.style.animation = "none"; void p.offsetWidth; p.style.animation = ""; }
    p.dataset.id = a.id; D.body.classList.add("pv-open");
    $("pvX").onclick = () => closePreview(true);
  }
  function closePreview(back) {
    $("preview").hidden = true; $("preview").dataset.id = ""; D.body.classList.remove("pv-open");
    if (S.sel) { S.sel = null; if (back && S.view === "system" && G) G.focusSystem(S.sys, true); }
  }

  /* ================= Listenansicht, Suche, Filter ================= */
  const uniq = (arr) => arr.filter((x, i) => arr.indexOf(x) === i);
  const KL = uniq(["11", "12", "13"].concat(...AN.map((a) => a.klasse)).filter((x) => x !== "alle")).sort();
  const NV = uniq(["A1", "A2", "B1", "B2", "C1"].concat(...AN.map((a) => a.niveau))).sort();
  $("fFach").innerHTML = '<option value="">Alle Fächer</option>' + FA.map((f) => '<option value="' + f.id + '">' + esc(f.name) + "</option>").join("");
  $("fKlasse").innerHTML = '<option value="">Alle Klassen</option>' + KL.map((k) => '<option value="' + k + '">Klasse ' + esc(k) + "</option>").join("");
  $("fNiveau").innerHTML = '<option value="">Alle Niveaus</option>' + NV.map((k) => '<option value="' + k + '">' + esc(k) + "</option>").join("");
  const norm = (s) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
  function filtered() {
    let list = AN.filter((a) => (!S.kl || a.klasse.indexOf("alle") >= 0 || a.klasse.indexOf(S.kl) >= 0) && (!S.nv || a.niveau.indexOf(S.nv) >= 0));
    const q = S.q.trim();
    if (q) {
      const n = norm(q), hay = (a) => norm([a.titel, a.beschreibung, a.format, a.stichworte.join(" "), fachOf(a.fach).name].join(" "));
      const fz = W.LWFuzzy ? W.LWFuzzy.find(list.map((a) => ({ a, titel: a.titel, text: a.beschreibung, tags: a.stichworte.join(" ") })), q, [{ name: "titel", weight: 3 }, "text", "tags"]).map((x) => x.a) : [];
      list = list.filter((a) => hay(a).indexOf(n) >= 0 || fz.indexOf(a) >= 0);
    }
    return list;
  }
  function drawList() {
    const list = filtered(), show = S.fach ? FA.filter((f) => f.id === S.fach) : FA;
    let html = "";
    show.forEach((f) => {
      const it = list.filter((a) => a.fach === f.id || a.auchIn.indexOf(f.id) >= 0);
      if (!it.length && (S.q || S.kl || S.nv)) return;
      html += '<section class="grp" style="--c:' + f.farbe + '"><h3 class="grp-h"><span class="dot"></span>' + esc(f.name) + " <small>" + esc(f.text) + "</small></h3>" +
        (it.length ? '<div class="cards">' + it.map((a) => '<article class="card holo" style="--c:' + (a.farbe || f.farbe) + '">' + cover(a, f) +
          '<div class="cb"><div class="pv-f" style="--c:' + f.farbe + '">' + esc(a.format || "") + "</div><h3>" + esc(a.titel) + "</h3><p>" + esc(a.beschreibung) + "</p>" +
          '<div class="chips"><span>' + esc(lvText(a)) + "</span>" + (a.niveau.length ? "<span>Niveau " + esc(nvText(a)) + "</span>" : "") + (a.dauer ? "<span>" + esc(a.dauer) + "</span>" : "") + "</div>" +
          '<div class="row">' + goLink(a) + (G ? '<button class="show3d" type="button" data-show="' + a.id + '" data-f="' + f.id + '">In 3D zeigen</button>' : "") + "</div></div></article>").join("") + "</div>"
          : '<p class="empty">Hier entstehen bald neue Missionen.</p>') + "</section>";
    });
    $("groups").innerHTML = html || '<p class="empty">Nichts gefunden. Versuche ein anderes Wort oder wähle „Alle“.</p>';
    const cnt = S.fach ? list.filter((a) => a.fach === S.fach || a.auchIn.indexOf(S.fach) >= 0).length : list.length;
    $("count").textContent = cnt === 1 ? "1 Mission" : cnt + " Missionen";
  }
  $("q").oninput = () => { S.q = $("q").value; drawList(); };
  $("fFach").onchange = () => { S.fach = $("fFach").value; drawList(); };
  $("fKlasse").onchange = () => { S.kl = $("fKlasse").value; drawList(); };
  $("fNiveau").onchange = () => { S.nv = $("fNiveau").value; drawList(); };
  D.addEventListener("lw-fuzzy-ready", () => { if (S.q.trim()) drawList(); });
  $("groups").addEventListener("click", (e) => { const b = e.target.closest("[data-show]"); if (!b) return; const a = AN.find((x) => x.id === b.dataset.show); pendingSel = a; nav(b.dataset.f); });
  let pendingSel = null;

  function openList(focus) {
    S.list = true; $("list").hidden = false; closePreview(false);
    $("bView").setAttribute("aria-pressed", "true"); $("bViewT").textContent = G ? "3D-Karte" : "Liste";
    $("bView").querySelector("svg").innerHTML = G ? '<path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z"/><path d="M4 7.5l8 4.5 8-4.5M12 12v9"/>' : '<path d="M4 6h16M4 12h16M4 18h16"/>';
    $("where").hidden = true; $("hintG").hidden = true; drawList(); paintDock();
    if (focus) setTimeout(() => $("q").focus(), 50);
  }
  function closeList() {
    if (!G) return; S.list = false; $("list").hidden = true;
    $("bView").setAttribute("aria-pressed", "false"); $("bViewT").textContent = "Liste";
    $("bView").querySelector("svg").innerHTML = '<path d="M4 6h16M4 12h16M4 18h16"/>';
  }
  $("bView").onclick = () => { AU.sfx("sel"); if (!G) return; if (S.list) nav(S.sys || "galaxie"); else nav("liste"); };
  $("bSearch").onclick = () => { AU.sfx("sel"); if (S.list || !G) { $("q").focus(); return; } nav("liste"); setTimeout(() => $("q").focus(), 60); };

  /* ================= Schnellnavigation (Fächer-Leiste) ================= */
  function paintDock() {
    const cur = S.list ? (G ? "liste" : S.fach) : S.view === "system" ? S.sys : "galaxie";
    $("dock").innerHTML = '<button class="dk" type="button" data-go="galaxie" style="--c:#f4c75a" aria-current="' + (cur === "galaxie" || (!G && !cur)) + '">' + ICO.gal + (G ? "Galaxie" : "Alle") + "</button>" +
      FA.map((f) => '<button class="dk" type="button" data-go="' + f.id + '" style="--c:' + f.farbe + '" aria-current="' + (cur === f.id) + '"><span class="dot"></span>' + esc(f.name) + '<span class="n">' + inSys(f).length + "</span></button>").join("");
  }
  $("dock").onclick = (e) => { const b = e.target.closest("[data-go]"); if (!b) return; AU.sfx("sel");
    if (!G) { S.fach = b.dataset.go === "galaxie" ? "" : b.dataset.go; $("fFach").value = S.fach; drawList(); paintDock(); return; }
    nav(b.dataset.go); };
  $("back").onclick = () => { AU.sfx("back"); nav("galaxie"); };
  $("home").onclick = (e) => { e.preventDefault(); AU.sfx("back"); nav("galaxie"); };

  /* ================= Navigation über die Adresse (#deutsch, #daz, #politik, #escape, #liste, #qr) ================= */
  function nav(h) { if (location.hash.slice(1) !== h) location.hash = h; else route(); }
  function route() {
    const h = decodeURIComponent(location.hash.slice(1));
    if (h === "qr") { showQR(); return; }
    if (!G) { const f0 = fachOf(h); if (f0) { S.fach = f0.id; $("fFach").value = f0.id; } openList(false); return; }
    if (h === "liste") { openList(false); return; }
    closeList();
    const f = fachOf(h);
    if (f) enterSystem(f.id); else toGalaxy();
  }
  addEventListener("hashchange", route);
  addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    if (!$("qr").hidden) { $("qrClose").click(); return; }
    if (!$("preview").hidden) { closePreview(true); return; }
    if (S.list && G) { nav(S.sys || "galaxie"); return; }
    if (S.view === "system") nav("galaxie");
  });

  function setWhere(f) {
    if (!f) { $("where").hidden = true; $("hintG").hidden = false; return; }
    const n = inSys(f).length;
    $("where").hidden = false; $("hintG").hidden = true; $("where").style.setProperty("--c", f.farbe);
    $("whereT").textContent = f.name; $("whereP").textContent = f.text;
    $("whereH").textContent = !n ? "Hier entstehen bald neue Missionen." : f.art === "station" ? "Tippe auf eine Raumstation." : "Tippe auf einen Planeten.";
  }
  function enterSystem(id) {
    S.view = "system"; const prev = S.sys; S.sys = id; closePreview(false); S.sel = null;
    setWhere(fachOf(id)); paintDock(); G.flyToSystem(id, prev);
    if (pendingSel) { const a = pendingSel; pendingSel = null; setTimeout(() => G.select(a), SET.motion ? 2300 : 100); }
  }
  function toGalaxy() {
    const was = S.view; S.view = "galaxy"; S.sys = null; closePreview(false); S.sel = null;
    setWhere(null); paintDock(); G.flyToGalaxy(was === "system");
  }

  /* ================= QR-Code für den Beamer (…/academy/#qr) ================= */
  const URL0 = (PV ? PV.site : location.origin) + "/academy/";
  function showQR() { $("qrCode").innerHTML = W.LW && LW.qr ? LW.qr(URL0) : ""; $("qrUrl").textContent = URL0.replace(/^https?:\/\//, ""); $("qr").hidden = false; }
  $("qrClose").onclick = () => { $("qr").hidden = true; history.replaceState(null, "", location.pathname + (S.sys ? "#" + S.sys : "")); };
  $("qrCopy").onclick = async () => { try { await navigator.clipboard.writeText(URL0); $("qrCopy").textContent = "Kopiert"; } catch (e) { $("qrCopy").textContent = URL0; } };

  /* =====================================================================================
     3D-GALAXIE
     ===================================================================================== */
  function webglOK() { try { const c = D.createElement("canvas"); return !!(W.WebGLRenderingContext && (c.getContext("webgl2") || c.getContext("webgl"))); } catch (e) { return false; } }
  let G = null;
  if (W.THREE && W.gsap && webglOK()) { try { G = build3D(); } catch (e) { console.warn("3D nicht verfügbar:", e); G = null; } }
  if (!G) { D.body.classList.add("no3d"); D.body.classList.remove("intro-on"); $("note3d").hidden = false; $("bView").hidden = true; $("bMotion").hidden = true; $("hintG").hidden = true; }

  function build3D() {
    const T = W.THREE, gs = W.gsap;
    const canvas = $("gx");
    const cores = navigator.hardwareConcurrency || 4, mem = navigator.deviceMemory || 4;
    let low = cores <= 4 || mem <= 2 || Math.min(screen.width, screen.height) < 500;
    let dpr = Math.min(W.devicePixelRatio || 1, low ? 1.25 : 1.75);
    const R = new T.WebGLRenderer({ canvas, antialias: !low, alpha: false, powerPreference: "high-performance" });
    R.setPixelRatio(dpr); R.setSize(innerWidth, innerHeight, false); R.setClearColor(0x02030a, 1);
    R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = 1.1;
    const scene = new T.Scene(); scene.fog = new T.FogExp2(0x02030a, 0.0012);
    const cam = new T.PerspectiveCamera(50, innerWidth / innerHeight, 0.1, 4000); scene.add(cam);
    scene.add(new T.AmbientLight(0x8090b0, 0.35));

    /* ---------- Rauschen für selbst erzeugte Texturen ---------- */
    function rng(seed) { let s = seed >>> 0 || 1; return () => ((s = Math.imul(s ^ (s >>> 15), 2246822519) + 0x9e3779b9 >>> 0) / 4294967296); }
    function noise3(seed) {
      const r = rng(seed), p = new Uint16Array(512), v = new Float32Array(256), perm = [];
      for (let i = 0; i < 256; i++) { perm[i] = i; v[i] = r(); }
      for (let i = 255; i > 0; i--) { const j = Math.floor(r() * (i + 1)); const t = perm[i]; perm[i] = perm[j]; perm[j] = t; }
      for (let i = 0; i < 512; i++) p[i] = perm[i & 255];
      const L = (x, y, z) => v[p[p[p[x & 255] + (y & 255)] + (z & 255)]];
      return (x, y, z) => {
        const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z), xf = x - xi, yf = y - yi, zf = z - zi;
        const u = xf * xf * (3 - 2 * xf), w = yf * yf * (3 - 2 * yf), q = zf * zf * (3 - 2 * zf);
        const a = L(xi, yi, zi) + (L(xi + 1, yi, zi) - L(xi, yi, zi)) * u, b = L(xi, yi + 1, zi) + (L(xi + 1, yi + 1, zi) - L(xi, yi + 1, zi)) * u;
        const c = L(xi, yi, zi + 1) + (L(xi + 1, yi, zi + 1) - L(xi, yi, zi + 1)) * u, d = L(xi, yi + 1, zi + 1) + (L(xi + 1, yi + 1, zi + 1) - L(xi, yi + 1, zi + 1)) * u;
        const e = a + (b - a) * w, f = c + (d - c) * w; return e + (f - e) * q;
      };
    }
    const fbm = (n, x, y, z, o) => { let s = 0, a = 0.5, f = 1, m = 0; for (let i = 0; i < o; i++) { s += a * n(x * f, y * f, z * f); m += a; a *= 0.5; f *= 2.03; } return s / m; };
    const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
    const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
    const hex = (h) => { const c = new T.Color(h); return [c.r * 255, c.g * 255, c.b * 255]; };
    const tex = (c, srgb) => { const t = new T.CanvasTexture(c); if (srgb !== false) t.colorSpace = T.SRGBColorSpace; return t; };
    const cv = (w, h) => { const c = D.createElement("canvas"); c.width = w; c.height = h; return c; };

    /* Planetenoberfläche (Kugelkoordinaten → nahtlos) + Nachtlichter */
    function planetTextures(type, color, seed) {
      const Wd = low ? 256 : 512, Hd = Wd / 2, c = cv(Wd, Hd), e = cv(Wd, Hd), g = c.getContext("2d"), ge = e.getContext("2d");
      const im = g.createImageData(Wd, Hd), em = ge.createImageData(Wd, Hd), d = im.data, de = em.data;
      const n = noise3(seed), n2 = noise3(seed * 7 + 3), tint = hex(color), oct = low ? 4 : 5, rr = rng(seed + 11);
      for (let y = 0; y < Hd; y++) {
        const lat = (y / Hd - 0.5) * Math.PI, cl = Math.cos(lat), py = Math.sin(lat);
        for (let x = 0; x < Wd; x++) {
          const lon = (x / Wd) * Math.PI * 2, px = cl * Math.cos(lon), pz = cl * Math.sin(lon);
          let col, glow = 0;
          const h = fbm(n, px * 2.2 + 5, py * 2.2 + 5, pz * 2.2 + 5, oct);
          if (type === "eis") {
            col = mix([235, 244, 255], [130, 168, 214], clamp((h - 0.35) * 2.4, 0, 1));
            const cr = Math.abs(fbm(n2, px * 4 + 9, py * 4 + 9, pz * 4 + 9, 3) - 0.5); if (cr < 0.018) col = mix(col, [70, 110, 170], 0.7);
            if (Math.abs(py) > 0.82) col = mix(col, [250, 252, 255], 0.8);
            if (h > 0.56 && rr() < 0.05) glow = 1;
          } else if (type === "ozean" || type === "wald") {
            const land = type === "wald" ? 0.45 : 0.53;
            if (h > land) { const t = clamp((h - land) * 5, 0, 1); col = type === "wald" ? mix([40, 110, 60], [120, 140, 80], t) : mix([70, 130, 70], [170, 150, 100], t); if (rr() < 0.04) glow = 1; }
            else col = mix([10, 40, 110], [30, 90, 170], clamp(h * 1.8, 0, 1));
            const cl2 = fbm(n2, px * 3 + 2, py * 3 + 2, pz * 3 + 2, 4); if (cl2 > 0.55) col = mix(col, [245, 248, 255], clamp((cl2 - 0.55) * 3.2, 0, 0.9));
          } else if (type === "gas") {
            const t = Math.sin(py * 16 + fbm(n, px * 2, py * 5, pz * 2, 4) * 5) * 0.5 + 0.5;
            col = mix(mix(tint, [255, 240, 220], 0.45), mix(tint, [60, 40, 30], 0.35), t);
          } else if (type === "wueste") {
            const t = Math.sin((px + py * 0.4) * 34 + h * 9) * 0.5 + 0.5;
            col = mix([214, 160, 98], [160, 100, 60], t * 0.6 + h * 0.4); if (h > 0.6 && rr() < 0.03) glow = 1;
          } else if (type === "lava") {
            col = mix([30, 22, 20], [85, 60, 50], h);
            const cr = Math.abs(fbm(n2, px * 3 + 4, py * 3 + 4, pz * 3 + 4, 4) - 0.5); if (cr < 0.035) { col = [255, 120, 40]; glow = 1 - cr / 0.035; }
          } else {
            col = mix([70, 68, 72], [175, 165, 150], h);
            const cr = fbm(n2, px * 6, py * 6, pz * 6, 3); if (cr > 0.62) col = mix(col, [40, 38, 40], 0.5);
          }
          col = mix(col, tint, type === "gas" ? 0 : 0.12);
          const i = (y * Wd + x) * 4; d[i] = col[0]; d[i + 1] = col[1]; d[i + 2] = col[2]; d[i + 3] = 255;
          const gc = type === "lava" ? [255, 110, 30] : [255, 200, 110];
          de[i] = gc[0] * glow; de[i + 1] = gc[1] * glow; de[i + 2] = gc[2] * glow; de[i + 3] = 255;
        }
      }
      g.putImageData(im, 0, 0); ge.putImageData(em, 0, 0);
      return { map: tex(c), emi: tex(e) };
    }
    function sunTexture(c1, c2, seed) {
      const Wd = 256, Hd = 128, c = cv(Wd, Hd), g = c.getContext("2d"), im = g.createImageData(Wd, Hd), d = im.data, n = noise3(seed), a = hex(c1), b = hex(c2);
      for (let y = 0; y < Hd; y++) { const lat = (y / Hd - 0.5) * Math.PI, cl = Math.cos(lat), py = Math.sin(lat);
        for (let x = 0; x < Wd; x++) { const lon = (x / Wd) * Math.PI * 2, px = cl * Math.cos(lon), pz = cl * Math.sin(lon);
          const h = fbm(n, px * 6, py * 6, pz * 6, 4), col = mix(b, [255, 255, 255], 0.3 + h * 0.4), c2x = mix(a, col, clamp(h * 1.4, 0, 1)), i = (y * Wd + x) * 4;
          d[i] = c2x[0]; d[i + 1] = c2x[1]; d[i + 2] = c2x[2]; d[i + 3] = 255; } }
      g.putImageData(im, 0, 0); return tex(c);
    }
    function glowTexture(rays) {
      const s = 256, c = cv(s, s), g = c.getContext("2d"), gr = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
      gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.18, "rgba(255,255,255,.55)"); gr.addColorStop(0.45, "rgba(255,255,255,.12)"); gr.addColorStop(1, "rgba(255,255,255,0)");
      g.fillStyle = gr; g.fillRect(0, 0, s, s);
      if (rays) { g.globalCompositeOperation = "lighter"; g.translate(s / 2, s / 2); const r = rng(7);
        for (let i = 0; i < 48; i++) { g.rotate((Math.PI * 2) / 48 + r() * 0.05); const l = s * (0.2 + r() * 0.3); const lg = g.createLinearGradient(0, 0, l, 0); lg.addColorStop(0, "rgba(255,255,255,.22)"); lg.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = lg; g.fillRect(0, -0.8, l, 1.6); } }
      return tex(c);
    }
    function nebulaTexture(seed) {
      const s = low ? 128 : 192, c = cv(s, s), g = c.getContext("2d"), im = g.createImageData(s, s), d = im.data, n = noise3(seed);
      for (let y = 0; y < s; y++) for (let x = 0; x < s; x++) {
        const dx = x / s - 0.5, dy = y / s - 0.5, r = Math.sqrt(dx * dx + dy * dy) * 2, f = fbm(n, x / s * 3, y / s * 3, seed * 0.1, 5);
        const a = clamp((f - 0.35) * 2.2, 0, 1) * Math.pow(clamp(1 - r, 0, 1), 1.6), i = (y * s + x) * 4;
        d[i] = d[i + 1] = d[i + 2] = 255; d[i + 3] = a * 255;
      }
      g.putImageData(im, 0, 0); return tex(c);
    }
    function reticleTexture() {
      const s = 256, c = cv(s, s), g = c.getContext("2d"); g.translate(s / 2, s / 2); g.strokeStyle = "rgba(255,255,255,.95)"; g.lineWidth = 3;
      for (let i = 0; i < 4; i++) { g.beginPath(); g.arc(0, 0, 100, i * Math.PI / 2 + 0.2, i * Math.PI / 2 + 1.3); g.stroke(); }
      g.lineWidth = 1.5; g.globalAlpha = 0.6; g.beginPath(); g.arc(0, 0, 112, 0, Math.PI * 2); g.stroke();
      g.globalAlpha = 1; g.lineWidth = 3; for (let i = 0; i < 4; i++) { g.rotate(Math.PI / 2); g.beginPath(); g.moveTo(118, 0); g.lineTo(126, 0); g.stroke(); }
      return tex(c);
    }
    const GLOW = glowTexture(false), CORONA = glowTexture(true), NEB = [nebulaTexture(3), nebulaTexture(17), nebulaTexture(41)], RET = reticleTexture();
    const sprite = (map, color, scale, opacity, additive) => { const s = new T.Sprite(new T.SpriteMaterial({ map, color, transparent: true, opacity: opacity == null ? 1 : opacity, depthWrite: false, blending: additive === false ? T.NormalBlending : T.AdditiveBlending, fog: false })); s.scale.setScalar(scale); return s; };

    /* ---------- Sterne (eigener Shader: funkeln, ohne Bilder) ---------- */
    const starMat = (att) => new T.ShaderMaterial({
      uniforms: { uT: { value: 0 }, uPR: { value: dpr }, uAtt: { value: att } }, transparent: true, depthWrite: false, blending: T.AdditiveBlending,
      vertexShader: "attribute float aSize; attribute vec3 aCol; varying vec3 vC; uniform float uT; uniform float uPR; uniform float uAtt;" +
        "void main(){ vC=aCol; vec4 mv=modelViewMatrix*vec4(position,1.0); float tw=0.75+0.25*sin(uT*1.6+position.x*0.37+position.y*0.11);" +
        "float s=aSize*uPR*tw; if(uAtt>0.0) s*=uAtt/max(1.0,-mv.z); gl_PointSize=clamp(s,1.0,64.0); gl_Position=projectionMatrix*mv; }",
      fragmentShader: "varying vec3 vC; void main(){ vec2 c=gl_PointCoord-0.5; float d=length(c); float a=smoothstep(0.5,0.0,d); a*=a; gl_FragColor=vec4(vC*a,a); }"
    });
    function starField(n, rMin, rMax, seed) {
      const r = rng(seed), pos = new Float32Array(n * 3), size = new Float32Array(n), col = new Float32Array(n * 3);
      for (let i = 0; i < n; i++) {
        const u = r() * 2 - 1, t = r() * Math.PI * 2, s = Math.sqrt(1 - u * u), rad = rMin + r() * (rMax - rMin);
        pos[i * 3] = s * Math.cos(t) * rad; pos[i * 3 + 1] = u * rad; pos[i * 3 + 2] = s * Math.sin(t) * rad;
        size[i] = 1 + Math.pow(r(), 6) * 4.5; const k = r(), c = k < 0.15 ? [1, 0.85, 0.6] : k < 0.4 ? [0.7, 0.85, 1] : [1, 1, 1];
        col.set(c, i * 3);
      }
      const g = new T.BufferGeometry(); g.setAttribute("position", new T.BufferAttribute(pos, 3)); g.setAttribute("aSize", new T.BufferAttribute(size, 1)); g.setAttribute("aCol", new T.BufferAttribute(col, 3));
      const p = new T.Points(g, starMat(0)); p.frustumCulled = false; return p;
    }
    const stars = starField(low ? 2500 : 5000, 1200, 1900, 5); scene.add(stars);

    /* ---------- Galaxie-Scheibe unter den Sonnensystemen ---------- */
    const disc = (() => {
      const n = low ? 6000 : 14000, r = rng(9), pos = new Float32Array(n * 3), size = new Float32Array(n), col = new Float32Array(n * 3), Rm = 460;
      const core = new T.Color("#ffd9a0"), arm = [new T.Color("#5f8dff"), new T.Color("#9a6bff"), new T.Color("#3fd8c2")];
      for (let i = 0; i < n; i++) {
        const a = i % 3, d = Math.pow(r(), 1.7) * Rm, ang = a * (Math.PI * 2 / 3) + d * 0.014 + (r() - 0.5) * (0.5 + 30 / (d + 20));
        const sp = (r() - 0.5) * (14 + d * 0.06);
        pos[i * 3] = Math.cos(ang) * d + sp; pos[i * 3 + 2] = Math.sin(ang) * d + sp; pos[i * 3 + 1] = (r() + r() + r() - 1.5) * (14 * (1 - d / Rm) + 2);
        const c = core.clone().lerp(arm[a], clamp(d / 220, 0, 1)); const b = 0.45 + r() * 0.55; col[i * 3] = c.r * b; col[i * 3 + 1] = c.g * b; col[i * 3 + 2] = c.b * b;
        size[i] = (d < 60 ? 3 : 1.6) + Math.pow(r(), 5) * 5;
      }
      const g = new T.BufferGeometry(); g.setAttribute("position", new T.BufferAttribute(pos, 3)); g.setAttribute("aSize", new T.BufferAttribute(size, 1)); g.setAttribute("aCol", new T.BufferAttribute(col, 3));
      const p = new T.Points(g, starMat(260)); p.frustumCulled = false;
      const grp = new T.Group(); grp.add(p); const cg = sprite(GLOW, 0xffc98a, 220, 0.55); grp.add(cg);
      grp.position.set(-10, -70, -90); grp.rotation.set(0.12, 0, 0.06); scene.add(grp); return grp;
    })();

    /* ---------- Nebel ---------- */
    const nebulae = [];
    function nebula(pos, color, scale, op, k) { const s = sprite(NEB[k % 3], color, scale, op); s.position.copy(pos); s.material.rotation = k * 1.3; scene.add(s); nebulae.push(s); return s; }

    /* ---------- Raumstation (eigener Entwurf) ---------- */
    const MET = new T.MeshStandardMaterial({ color: 0xaab3c5, metalness: 0.75, roughness: 0.35 });
    const DARK = new T.MeshStandardMaterial({ color: 0x232838, metalness: 0.5, roughness: 0.6 });
    const PANEL = new T.MeshStandardMaterial({ color: 0x1b2f6b, metalness: 0.3, roughness: 0.4, emissive: 0x0a1640, emissiveIntensity: 0.6 });
    function station(color, big) {
      const g = new T.Group(), glow = new T.MeshBasicMaterial({ color }), seg = low ? 40 : 72;
      /* Nabe als flache Trommel (keine Kugel, damit nichts an eine Kampfstation erinnert) */ { const hub = new T.Mesh(new T.CylinderGeometry(1.1, 1.1, 1.3, 20), MET); hub.rotation.x = Math.PI / 2; g.add(hub); const band = new T.Mesh(new T.CylinderGeometry(1.13, 1.13, 0.25, 20, 1, true), glow); band.rotation.x = Math.PI / 2; g.add(band); }
      const ring = new T.Group(); ring.add(new T.Mesh(new T.TorusGeometry(2.7, 0.3, 12, seg), MET));
      const w1 = new T.Mesh(new T.TorusGeometry(2.7, 0.07, 6, seg), glow); w1.position.z = 0.27; ring.add(w1);
      const w2 = w1.clone(); w2.position.z = -0.27; ring.add(w2);
      for (let i = 0; i < 4; i++) { const sp = new T.Mesh(new T.CylinderGeometry(0.08, 0.08, 2.7, 6), DARK); sp.rotation.z = i * Math.PI / 2; sp.position.set(Math.cos(i * Math.PI / 2 + Math.PI / 2) * 1.35, Math.sin(i * Math.PI / 2 + Math.PI / 2) * 1.35, 0); ring.add(sp); }
      g.add(ring); g.userData.ring = ring;
      const spine = new T.Mesh(new T.CylinderGeometry(0.22, 0.22, 6, 10), MET); spine.rotation.x = Math.PI / 2; g.add(spine);
      [-1, 1].forEach((s) => { const p = new T.Mesh(new T.BoxGeometry(3.4, 0.04, 1.1), PANEL); p.position.set(0, 0, s * 2.6); g.add(p);
        const b = sprite(GLOW, s > 0 ? 0xff5050 : 0xffffff, 0.9, 0.9); b.position.set(0, 0, s * 3.15); g.add(b); (g.userData.blink = g.userData.blink || []).push(b); });
      const core = sprite(GLOW, color, 5, 0.6); g.add(core);
      if (big) { const r2 = new T.Mesh(new T.TorusGeometry(4.4, 0.18, 10, seg), DARK); const r2w = new T.Mesh(new T.TorusGeometry(4.4, 0.05, 6, seg), glow); r2w.position.z = 0.2; const rg = new T.Group(); rg.add(r2, r2w); rg.rotation.x = 0.5; g.add(rg); g.userData.ring2 = rg; }
      return g;
    }

    /* ---------- Raumschiffe im Hintergrund (eigener Entwurf, sehr dezent) ---------- */
    const SHIPMAT = new T.MeshStandardMaterial({ color: 0x8e97a8, metalness: 0.6, roughness: 0.45 });
    function ship() {
      const g = new T.Group();
      const hull = new T.Mesh(new T.ConeGeometry(0.5, 4, 5), SHIPMAT); hull.rotation.z = -Math.PI / 2; g.add(hull);
      const deck = new T.Mesh(new T.BoxGeometry(1.4, 0.35, 0.8), DARK); deck.position.set(-1.2, 0.3, 0); g.add(deck);
      const wing = new T.Mesh(new T.BoxGeometry(1.6, 0.06, 3.2), SHIPMAT); wing.position.x = -1.3; g.add(wing);
      [-0.9, 0.9].forEach((z) => { const e = sprite(GLOW, 0x7fe9ff, 1.6, 0.95); e.position.set(-2.2, 0, z); g.add(e); });
      return g;
    }
    const ships = [];
    for (let i = 0; i < (low ? 2 : 4); i++) {
      const s = ship(), r = rng(100 + i), a = new T.Vector3(-420, 30 + r() * 120, -260 + r() * 200), b = new T.Vector3(420, 20 + r() * 120, -200 + r() * 240);
      if (i % 2) { const t = a.clone(); a.copy(b); b.copy(t); }
      s.scale.setScalar(1.6 + r() * 1.8); scene.add(s); ships.push({ s, a, b, dur: 70 + r() * 60, ph: r() });
    }

    /* ---------- Sonnensysteme ---------- */
    /* Querformat: Systeme nebeneinander · Hochformat (Handy): Systeme untereinander */
    const PORTRAIT = innerHeight > innerWidth * 1.15;
    const PRESET = PORTRAIT ? [[-20, 4, -70], [22, -2, -26], [-20, 3, 18], [20, 10, 64]] : [[-64, 4, -14], [-14, -2, 40], [54, 3, 16], [20, 10, -60]];
    const systems = {}, pickSys = [], pickMis = [], labels = [], planetObjs = [];
    let seedC = 1;
    FA.forEach((f, k) => {
      const p = PRESET[k] || [Math.cos(k * 1.7) * 90, 0, Math.sin(k * 1.7) * 90];
      const grp = new T.Group(); grp.position.set(p[0], p[1], p[2]); scene.add(grp);
      const sys = { f, grp, pos: grp.position.clone(), planets: [], radius: 10 };
      let core;
      if (f.art === "station") {
        core = station(new T.Color(f.farbe).getHex(), true); core.scale.setScalar(1.5); core.rotation.set(0.6, 0.3, 0.2); grp.add(core);
        grp.add(sprite(GLOW, f.farbe, 26, 0.5));
        for (let i = 0; i < 5; i++) { const q = new T.Vector3((Math.random() - 0.5) * 60, (Math.random() - 0.5) * 24, (Math.random() - 0.5) * 50).add(grp.position); nebula(q, i % 2 ? f.farbe : "#5b2a9e", 70 + Math.random() * 60, 0.32, i); }
      } else {
        const sun = new T.Mesh(new T.SphereGeometry(3.2, 48, 32), new T.MeshBasicMaterial({ map: sunTexture(f.farbe, f.sonne, seedC++ * 13), fog: false }));
        grp.add(sun); core = sun;
        grp.add(sprite(GLOW, f.sonne, 18, 0.95)); const cor = sprite(CORONA, f.farbe, 34, 0.75); grp.add(cor); sys.corona = cor;
        nebula(grp.position.clone().add(new T.Vector3(-20, -6, -30)), f.farbe, 110, 0.18, k);
        nebula(grp.position.clone().add(new T.Vector3(26, 8, -42)), f.sonne, 80, 0.1, k + 1);
      }
      sys.core = core;
      const L = new T.PointLight(f.sonne, 3.2, 90, 0); grp.add(L);
      /* Treffer-Kugel für Klicks auf das ganze System */
      const hit = new T.Mesh(new T.SphereGeometry(9, 12, 8), new T.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false, colorWrite: false }));
      hit.userData = { kind: "sys", id: f.id }; grp.add(hit); pickSys.push(hit);
      /* Asteroidengürtel */
      { const n = low ? 300 : 700, r = rng(k + 50), pos = new Float32Array(n * 3), sz = new Float32Array(n), col = new Float32Array(n * 3), c = new T.Color(f.farbe);
        for (let i = 0; i < n; i++) { const a = r() * Math.PI * 2, d = 19 + r() * 3.5; pos[i * 3] = Math.cos(a) * d; pos[i * 3 + 1] = (r() - 0.5) * 1.2; pos[i * 3 + 2] = Math.sin(a) * d; sz[i] = 1 + r() * 1.6; const b = 0.25 + r() * 0.3; col[i * 3] = c.r * b + 0.15; col[i * 3 + 1] = c.g * b + 0.15; col[i * 3 + 2] = c.b * b + 0.15; }
        const g = new T.BufferGeometry(); g.setAttribute("position", new T.BufferAttribute(pos, 3)); g.setAttribute("aSize", new T.BufferAttribute(sz, 1)); g.setAttribute("aCol", new T.BufferAttribute(col, 3));
        const belt = new T.Points(g, starMat(90)); belt.frustumCulled = false; grp.add(belt); sys.belt = belt; }
      /* Lernangebote als Planeten bzw. Raumstationen */
      inSys(f).forEach((a, i) => {
        const orbit = 8 + i * 4.6, size = 1.25 + ((i * 37) % 5) * 0.12, color = a.farbe || f.farbe;
        const ring = new T.LineLoop(new T.BufferGeometry().setFromPoints(Array.from({ length: 128 }, (_, j) => new T.Vector3(Math.cos(j / 128 * Math.PI * 2) * orbit, 0, Math.sin(j / 128 * Math.PI * 2) * orbit))),
          new T.LineBasicMaterial({ color: f.farbe, transparent: true, opacity: 0.28, depthWrite: false }));
        grp.add(ring);
        const pivot = new T.Group(); pivot.rotation.y = i * 2.1 + 0.6; grp.add(pivot);
        const holder = new T.Group(); holder.position.x = orbit; pivot.add(holder);
        let body;
        if (f.art === "station") { body = station(new T.Color(color).getHex(), false); body.scale.setScalar(size * 0.55); body.rotation.set(0.5, i, 0.3); }
        else {
          const tx = planetTextures(a.planet, color, 31 + i * 17 + k * 101);
          body = new T.Mesh(new T.SphereGeometry(size, low ? 32 : 48, low ? 24 : 32), new T.MeshStandardMaterial({ map: tx.map, emissiveMap: tx.emi, emissive: 0xffffff, emissiveIntensity: 0.9, roughness: 0.85, metalness: 0 }));
          const atm = new T.Mesh(new T.SphereGeometry(size * 1.08, 32, 24), new T.ShaderMaterial({
            uniforms: { uC: { value: new T.Color(color) } }, transparent: true, depthWrite: false, blending: T.AdditiveBlending,
            vertexShader: "varying vec3 vN; varying vec3 vP; void main(){ vN=normalize(normalMatrix*normal); vec4 mv=modelViewMatrix*vec4(position,1.0); vP=mv.xyz; gl_Position=projectionMatrix*mv; }",
            fragmentShader: "uniform vec3 uC; varying vec3 vN; varying vec3 vP; void main(){ float f=1.0-abs(dot(normalize(-vP),vN)); f=pow(f,2.6); gl_FragColor=vec4(uC*f*1.3,f); }"
          }));
          holder.add(atm);
          if (a.planet === "gas") { const r = new T.Mesh(new T.RingGeometry(size * 1.5, size * 2.3, 64), new T.MeshBasicMaterial({ color, transparent: true, opacity: 0.35, side: T.DoubleSide, depthWrite: false })); r.rotation.x = -1.2; holder.add(r); }
        }
        holder.add(body);
        const hitM = new T.Mesh(new T.SphereGeometry(size * 2.1, 10, 8), new T.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false, colorWrite: false }));
        hitM.userData = { kind: "mis", a, f: f.id }; holder.add(hitM); pickMis.push(hitM);
        const P = { a, f, pivot, holder, body, size, speed: 0.06 / Math.sqrt(orbit / 8), hit: hitM };
        sys.planets.push(P); planetObjs.push(P); sys.radius = Math.max(sys.radius, orbit + size);
        labels.push({ el: mkLabel("pl", a.titel, a.format + (isDone(a) ? ' · <span class="ok">✓ bereist</span>' : ""), color, a.neu, () => select(a, f.id), () => hoverMis(P)), obj: holder, kind: "mis", sys: f.id, P });
      });
      sys.radius = Math.max(sys.radius, 20);
      const n = inSys(f).length;
      labels.push({ el: mkLabel("sys", f.name, n ? "<b>" + n + "</b> " + (n === 1 ? "Mission" : "Missionen") : "bald neue Missionen", f.farbe, false, () => { AU.sfx("sel"); nav(f.id); }, () => hoverSys(f.id)), obj: grp, kind: "sys", sys: f.id });
      systems[f.id] = sys;
    });

    function mkLabel(kind, name, sub, color, neu, onClick, onHover) {
      const b = D.createElement("button"); b.type = "button"; b.className = "lbl " + kind + " off"; b.style.setProperty("--c", color);
      b.innerHTML = '<span class="tag"><span class="nm">' + esc(name) + (neu ? '<span class="new">NEU</span>' : "") + '</span><span class="sub">' + sub + "</span></span>";
      b.onclick = (e) => { e.stopPropagation(); onClick(); }; b.onmouseenter = onHover; b.onfocus = onHover;
      $("labels").appendChild(b); return b;
    }

    /* ---------- Markierung (Fadenkreuz) ---------- */
    const ret = sprite(RET, 0x63e6ff, 6, 0); scene.add(ret);

    /* ---------- Hyperraum-Streifen (hängen an der Kamera) ---------- */
    const WN = low ? 260 : 520, wpos = new Float32Array(WN * 6), wdat = [];
    for (let i = 0; i < WN; i++) { const a = Math.random() * Math.PI * 2, r = 1.2 + Math.random() * 10; wdat.push({ x: Math.cos(a) * r, y: Math.sin(a) * r, z: -Math.random() * 160 - 4, v: 0.7 + Math.random() * 0.6 }); }
    const wgeo = new T.BufferGeometry(); wgeo.setAttribute("position", new T.BufferAttribute(wpos, 3));
    const warpLines = new T.LineSegments(wgeo, new T.LineBasicMaterial({ color: 0xbff4ff, transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false, fog: false }));
    warpLines.frustumCulled = false; cam.add(warpLines);
    const WARP = { v: 0 };

    /* ---------- Kamera: eigene, sanfte Steuerung ---------- */
    const CS = { tx: 0, ty: 0, tz: 0, r: 170, phi: 1.05, theta: 0.15, fov: 50 };
    const tgt = new T.Vector3();
    const aspectK = () => clamp(1.25 / (innerWidth / innerHeight), 1, 2.2);
    const OV = () => (PORTRAIT ? { tx: 0, ty: 0, tz: -2, r: 175 * clamp(0.6 / (innerWidth / innerHeight), 1, 1.6), phi: 0.8, theta: 0 } : { tx: -4, ty: 0, tz: -2, r: 138 * aspectK(), phi: 1.0 });
    let lim = [60, 420];
    function applyCam() {
      tgt.set(CS.tx, CS.ty, CS.tz);
      const s = Math.sin(CS.phi); cam.position.set(tgt.x + CS.r * s * Math.sin(CS.theta), tgt.y + CS.r * Math.cos(CS.phi), tgt.z + CS.r * s * Math.cos(CS.theta));
      cam.lookAt(tgt); if (cam.fov !== CS.fov) { cam.fov = CS.fov; cam.updateProjectionMatrix(); }
    }
    let tl = null;
    function flyTo(to, opt) {
      opt = opt || {}; if (tl) tl.kill(); S.flying = true; hoverClear();
      const motion = SET.motion && !opt.instant;
      if (!motion) {
        tl = gs.timeline({ onComplete: () => { S.flying = false; } });
        tl.to("#flash", { opacity: 0.25, duration: 0.12 }).add(() => { Object.assign(CS, to); CS.fov = 50; }).to("#flash", { opacity: 0, duration: 0.3 }); return;
      }
      const dur = opt.dur || 2.4;
      tl = gs.timeline({ onComplete: () => { S.flying = false; } });
      let th = to.theta != null ? to.theta : CS.theta; th = CS.theta + Math.atan2(Math.sin(th - CS.theta), Math.cos(th - CS.theta));
      tl.to(CS, { tx: to.tx, ty: to.ty, tz: to.tz, r: to.r, phi: to.phi, theta: th, duration: dur, ease: "power3.inOut" }, 0);
      if (opt.warp) {
        AU.sfx("warp");
        tl.to(WARP, { v: 1, duration: dur * 0.4, ease: "power2.in" }, 0).to(WARP, { v: 0, duration: dur * 0.55, ease: "power2.out" }, dur * 0.42);
        tl.to(CS, { fov: 78, duration: dur * 0.45, ease: "power2.in" }, 0).to(CS, { fov: 50, duration: dur * 0.5, ease: "power2.out" }, dur * 0.45);
        tl.to("#flash", { opacity: 0.35, duration: 0.12 }, dur * 0.4).to("#flash", { opacity: 0, duration: 0.5 }, dur * 0.4 + 0.12);
      }
    }
    function sysView(id) { const s = systems[id]; const r = (s.radius * 2.1 + 14) * clamp(aspectK() * 0.85, 1, 1.9); return { tx: s.pos.x, ty: s.pos.y, tz: s.pos.z, r, phi: 1.12 }; }
    function flyToSystem(id, prev) {
      const to = sysView(id); lim = [to.r * 0.45, to.r * 1.8];
      flyTo(Object.assign(to, { theta: CS.theta + (prev ? 0.6 : 0.3) }), { warp: true, dur: prev ? 2.6 : 2.4 });
      showLabels(); D.body.dataset.view = "system";
    }
    function flyToGalaxy(fromSys) { const o = OV(); lim = [o.r * 0.45, o.r * 1.9]; flyTo(o, { warp: false, dur: fromSys ? 2.2 : 1.6 }); showLabels(); D.body.dataset.view = "galaxy"; }
    function focusSystem(id) { if (S.view !== "system") return; const to = sysView(id); flyTo(to, { dur: 1.4 }); }
    function select(a, fid) {
      fid = fid || S.sys || a.fach; if (S.view !== "system" || S.sys !== fid) { pendingSel = a; nav(fid); return; }
      const P = systems[fid].planets.find((p) => p.a === a); if (!P) return;
      S.sel = P; AU.sfx("sel"); showPreview(a, fachOf(fid));
      const wp = new T.Vector3(); P.holder.getWorldPosition(wp);
      const mobile = innerWidth < 900, r = P.size * (mobile ? 10 : 8);
      /* Kamera außen vor dem Planeten (nie durch die Sonne/Station), schräg beleuchtet */
      const c = systems[fid].pos, th = Math.atan2(wp.x - c.x, wp.z - c.z) + 0.85;
      const right = new T.Vector3(Math.cos(th), 0, -Math.sin(th));
      /* Planet links neben der Vorschau (Desktop) bzw. oberhalb (Handy) */
      const off = mobile ? new T.Vector3(0, -P.size * 1.7, 0) : right.multiplyScalar(P.size * 2.3);
      flyTo({ tx: wp.x + off.x, ty: wp.y + off.y, tz: wp.z + off.z, r, phi: 1.18, theta: th }, { dur: 1.6 });
    }

    /* ---------- Hover / Klick ---------- */
    const ray = new T.Raycaster(), mp = new T.Vector2();
    function hoverClear() { if (S.hov) { S.hov = null; canvas.classList.remove("hot"); labels.forEach((l) => l.el.classList.remove("hov")); } }
    function hoverSys(id) { if (S.view !== "galaxy" || S.flying) return; if (!S.hov || S.hov.id !== id) { S.hov = { kind: "sys", id }; AU.sfx("tick"); labels.forEach((l) => l.el.classList.toggle("hov", l.kind === "sys" && l.sys === id)); } }
    function hoverMis(P) {
      if (S.view !== "system" || S.flying) return;
      if (!S.hov || S.hov.P !== P) { S.hov = { kind: "mis", P }; AU.sfx("tick"); labels.forEach((l) => l.el.classList.toggle("hov", l.P === P)); if (lastPtr === "mouse") showPreview(P.a, P.f); }
    }
    let lastPtr = "mouse";
    function pick(x, y) {
      mp.set((x / innerWidth) * 2 - 1, -(y / innerHeight) * 2 + 1); ray.setFromCamera(mp, cam);
      const list = S.view === "galaxy" ? pickSys : pickMis.filter((h) => h.userData.f === S.sys);
      const hit = ray.intersectObjects(list, false)[0]; return hit ? hit.object.userData : null;
    }
    /* Ziehen = umsehen, zwei Finger / Mausrad = zoomen */
    const ptrs = new Map(); let drag = null, moved = 0, pinch0 = 0, idleT = 0;
    canvas.addEventListener("pointerdown", (e) => { lastPtr = e.pointerType; ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY }); canvas.setPointerCapture(e.pointerId); idleT = 0;
      if (ptrs.size === 1) { drag = { x: e.clientX, y: e.clientY }; moved = 0; } else if (ptrs.size === 2) { const [a, b] = [...ptrs.values()]; pinch0 = Math.hypot(a.x - b.x, a.y - b.y); } });
    canvas.addEventListener("pointermove", (e) => {
      lastPtr = e.pointerType; idleT = 0;
      if (ptrs.has(e.pointerId)) ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (ptrs.size === 2 && !S.flying) { const [a, b] = [...ptrs.values()], d = Math.hypot(a.x - b.x, a.y - b.y); if (pinch0) CS.r = clamp(CS.r * pinch0 / d, lim[0], lim[1]); pinch0 = d; moved = 99; return; }
      if (drag && ptrs.size === 1) {
        const dx = e.clientX - drag.x, dy = e.clientY - drag.y; moved += Math.abs(dx) + Math.abs(dy); drag = { x: e.clientX, y: e.clientY };
        if (moved > 6 && !S.flying) { canvas.classList.add("drag"); CS.theta -= dx * 0.005; CS.phi = clamp(CS.phi - dy * 0.004, 0.35, 1.48); }
        return;
      }
      if (S.flying || S.list) return;
      const u = pick(e.clientX, e.clientY);
      if (!u) { if (S.hov) hoverClear(); return; }
      canvas.classList.add("hot");
      if (u.kind === "sys") hoverSys(u.id); else hoverMis(systems[u.f].planets.find((p) => p.a === u.a));
    });
    const up = (e) => {
      ptrs.delete(e.pointerId); canvas.classList.remove("drag"); if (ptrs.size < 2) pinch0 = 0;
      if (!drag || ptrs.size) return; drag = null; if (moved > 8 || S.flying) return;
      const u = pick(e.clientX, e.clientY);
      if (!u) { if (S.sel) closePreview(true); else if (!$("preview").hidden) closePreview(false); return; }
      if (u.kind === "sys") { AU.sfx("sel"); nav(u.id); } else select(u.a, u.f);
    };
    canvas.addEventListener("pointerup", up); canvas.addEventListener("pointercancel", (e) => { ptrs.delete(e.pointerId); drag = null; });
    canvas.addEventListener("wheel", (e) => { e.preventDefault(); if (S.flying) return; CS.r = clamp(CS.r * (1 + Math.sign(e.deltaY) * 0.08), lim[0], lim[1]); idleT = 0; }, { passive: false });

    /* ---------- Beschriftungen ein/aus ---------- */
    function showLabels() {
      labels.forEach((l) => { const on = !S.list && (S.view === "galaxy" ? l.kind === "sys" : l.kind === "mis" && l.sys === S.sys); l.el.classList.toggle("off", !on); l.el.tabIndex = on ? 0 : -1; l.on = on; });
    }

    /* ---------- Größe ---------- */
    function resize() { R.setSize(innerWidth, innerHeight, false); cam.aspect = innerWidth / innerHeight; cam.updateProjectionMatrix(); }
    addEventListener("resize", resize);

    /* ---------- Bildschleife ---------- */
    const clock = { t: performance.now(), getDelta() { const n = performance.now(), d = (n - this.t) / 1000; this.t = n; return d; } }, v3 = new T.Vector3(), wp = new T.Vector3();
    let time = 0, perfN = 0, perfT = 0, perfStage = 0;
    function frame() {
      requestAnimationFrame(frame);
      if (D.hidden) { clock.getDelta(); return; }
      const dt = Math.min(0.05, clock.getDelta()), mo = SET.motion;
      if (S.list && !S.flying) return; /* Liste offen: 3D ruht (spart Akku) */
      if (mo) time += dt;
      idleT += dt;
      /* Animationen */
      if (mo) {
        stars.material.uniforms.uT.value = time; disc.rotation.y += dt * 0.004;
        planetObjs.forEach((P) => { if (S.sel !== P) P.pivot.rotation.y += dt * P.speed; P.body.rotation.y += dt * 0.12; });
        FA.forEach((f) => { const s = systems[f.id]; if (s.core) s.core.rotation.y += dt * (f.art === "station" ? 0.08 : 0.03); if (s.core.userData.ring2) s.core.userData.ring2.rotation.z -= dt * 0.12; if (s.belt) s.belt.rotation.y += dt * 0.01; if (s.corona) s.corona.material.rotation += dt * 0.01;
          (s.core.userData.blink || []).forEach((b, i) => { b.material.opacity = Math.sin(time * 3 + i * 2) > 0.6 ? 1 : 0.1; }); });
        planetObjs.forEach((P) => { if (P.body.userData && P.body.userData.ring) P.body.userData.ring.rotation.z += dt * 0.4; });
        ships.forEach((o) => { const t = ((time / o.dur + o.ph) % 1); o.s.position.lerpVectors(o.a, o.b, t); o.s.lookAt(o.b); o.s.rotateY(-Math.PI / 2); });
        nebulae.forEach((n, i) => { n.material.rotation += dt * 0.004 * (i % 2 ? 1 : -1); });
        if (!S.flying && !drag && idleT > 5) CS.theta += dt * (S.view === "galaxy" && PORTRAIT ? 0.003 : 0.012);
      }
      /* Hyperraum */
      warpLines.visible = WARP.v > 0.01;
      if (warpLines.visible) {
        warpLines.material.opacity = WARP.v * 0.85; const len = 2 + WARP.v * 26, sp = 60 + WARP.v * 340;
        for (let i = 0; i < WN; i++) { const w = wdat[i]; w.z += sp * w.v * dt; if (w.z > -2) w.z -= 160; const j = i * 6; wpos[j] = w.x; wpos[j + 1] = w.y; wpos[j + 2] = w.z; wpos[j + 3] = w.x; wpos[j + 4] = w.y; wpos[j + 5] = w.z - len * w.v; }
        wgeo.attributes.position.needsUpdate = true;
      }
      applyCam();
      /* Fadenkreuz */
      const tgP = (S.hov && S.hov.kind === "mis" && S.hov.P) || S.sel;
      if (tgP && S.view === "system") { tgP.holder.getWorldPosition(wp); ret.position.copy(wp); ret.scale.setScalar(tgP.size * 4.2); ret.material.opacity = 0.9; ret.material.color.set(S.sel === tgP ? 0xf4c75a : 0x63e6ff); ret.material.rotation += dt * 0.6; }
      else if (S.hov && S.hov.kind === "sys" && S.view === "galaxy") { ret.position.copy(systems[S.hov.id].pos); ret.scale.setScalar(16); ret.material.opacity = 0.85; ret.material.color.set(0x63e6ff); ret.material.rotation += dt * 0.5; }
      else ret.material.opacity = Math.max(0, ret.material.opacity - dt * 4);
      R.render(scene, cam);
      /* Beschriftungen an die 3D-Objekte heften */
      const w = innerWidth, h = innerHeight;
      labels.forEach((l) => {
        if (!l.on) return; l.obj.getWorldPosition(v3); v3.project(cam);
        if (v3.z > 1 || Math.abs(v3.x) > 1.2 || Math.abs(v3.y) > 1.2) { l.el.style.visibility = "hidden"; return; }
        if (l.P && S.sel === l.P) { l.el.style.visibility = "hidden"; return; }
        l.el.style.visibility = ""; const sx = (v3.x * 0.5 + 0.5) * w, sy = (-v3.y * 0.5 + 0.5) * h;
        /* Rechts zu wenig Platz (Handy hochkant)? Dann Beschriftung links vom Objekt */
        const lw = l.el.offsetWidth || 160, flip = sx + 30 + lw > w - 8 && sx - 30 - lw > 8;
        l.el.classList.toggle("lf", flip);
        const ox = flip ? -(lw + (l.kind === "sys" ? 30 : 22)) : l.kind === "sys" ? 30 : 22, oy = l.kind === "sys" ? -30 : -22;
        l.el.style.transform = "translate(" + (sx + ox).toFixed(1) + "px," + (sy + oy).toFixed(1) + "px)";
      });
      /* Leistung prüfen: zu langsam → Auflösung senken */
      if (perfStage < 2 && !S.flying) { perfN++; perfT += dt; if (perfN >= 90) { if (perfT / perfN > 1 / 32) { dpr = Math.max(0.75, dpr - 0.4); R.setPixelRatio(dpr); stars.material.uniforms.uPR.value = dpr; perfStage++; } else perfStage = 2; perfN = 0; perfT = 0; } }
    }

    /* ---------- Kino-Einstieg ---------- */
    function intro(done) {
      const o = OV(); D.body.classList.add("intro-on");
      if (!SET.motion) { Object.assign(CS, o); D.body.classList.remove("intro-on"); done(); return; }
      Object.assign(CS, o, { r: o.r * 6, phi: 1.32, theta: -0.9 }); WARP.v = 1; S.flying = true;
      $("skip").hidden = false;
      const t = gs.timeline({ onComplete: end });
      t.to("#intro .t1", { opacity: 1, duration: 0.8 }, 0.3).to("#intro .t2", { opacity: 1, duration: 1 }, 0.7).to("#intro .t3", { opacity: 1, duration: 0.8 }, 1.4)
        .to(CS, { r: o.r, phi: o.phi, theta: o.theta != null ? o.theta : 0.15, duration: 4.6, ease: "power3.out" }, 0.4).to(WARP, { v: 0, duration: 3, ease: "power2.out" }, 0.6)
        .to("#intro > div", { opacity: 0, duration: 0.8 }, 3.4).add(() => D.body.classList.remove("intro-on"), 3.6);
      function end() { $("skip").hidden = true; $("intro").hidden = true; D.body.classList.remove("intro-on"); S.flying = false; WARP.v = 0; done(); }
      $("skip").onclick = () => t.progress(1);
      AU.sfx("warp");
    }

    return {
      start(cb) {
        applyCam(); frame();
        const h = location.hash.slice(1);
        let seen = false; try { seen = sessionStorage.getItem("aca3d-intro") === "1"; sessionStorage.setItem("aca3d-intro", "1"); } catch (e) {}
        if (!seen && !h) intro(cb);
        else { Object.assign(CS, OV()); $("intro").hidden = true; D.body.classList.remove("intro-on"); cb(); }
      },
      flyToSystem, flyToGalaxy, focusSystem, select, showLabels
    };
  }

  /* ================= Einführungstour (Driver.js, überspringbar) ================= */
  function tour() {
    if (!W.driver || !W.driver.js) return;
    try { localStorage.setItem("aca-tour3d", "1"); } catch (e) {}
    const vis = (sel) => { const e = D.querySelector(sel); return e && e.offsetParent !== null && !e.classList.contains("off") ? e : null; };
    const st = [{ popover: { title: "Willkommen!", description: "Das ist die Lerngalaxie Academy. Hier findest du alle Missionen. Die Tour dauert eine Minute." } }];
    st.push({ element: "#dock", popover: { title: "Fächer", description: "Tippe auf ein Fach. Dann fliegst du dorthin.", side: "top" } });
    if (G && vis(".lbl.sys")) st.push({ element: vis(".lbl.sys"), popover: { title: "Sonnensysteme", description: "Jedes Fach ist ein Sonnensystem. Tippe darauf. Jeder Planet ist eine Mission.", side: "bottom" } });
    st.push({ element: "#bSearch", popover: { title: "Suchen", description: "Hier suchst du ein Thema. Zum Beispiel: Weihnachten.", side: "bottom" } });
    if (G) st.push({ element: "#bView", popover: { title: "Liste", description: "Hier siehst du alle Missionen als Liste – mit Filter für Klasse und Sprachniveau.", side: "bottom" } });
    st.push({ element: "#prog", popover: { title: "Fortschritt", description: "Hier siehst du, wie viel du schon entdeckt hast. Das bleibt nur auf diesem Gerät.", side: "bottom" } });
    st.push({ element: "#bSfx", popover: { title: "Ton und Bewegung", description: "Hier schaltest du Ton, Musik und Bewegung an oder aus.", side: "bottom" } });
    st.push({ element: "#bTour", popover: { title: "Hilfe", description: "Hier startest du diese Tour noch einmal. Viel Spaß!", side: "bottom" } });
    W.driver.js.driver({ steps: st, showProgress: true, popoverClass: "aca-tour", overlayOpacity: 0.6, stagePadding: 6, stageRadius: 10,
      progressText: "{{current}} von {{total}}", nextBtnText: "Weiter", prevBtnText: "Zurück", doneBtnText: "Los geht’s" }).drive();
  }
  $("bTour").onclick = () => { AU.sfx("sel"); if (S.list && G) nav("galaxie"); setTimeout(tour, S.list ? 600 : 0); };

  /* ================= Start ================= */
  drawProgress(); paintDock(); drawList();
  addEventListener("pageshow", () => { drawProgress(); if (S.list) drawList(); });
  addEventListener("storage", (e) => { if (e.key === "aca-progress") { drawProgress(); if (S.list) drawList(); } });
  const afterStart = () => {
    route();
    let seen = false; try { seen = !!localStorage.getItem("aca-tour3d"); } catch (e) { seen = true; }
    if (!seen && location.hash !== "#qr") setTimeout(() => { if (!D.hidden && S.view === "galaxy" && !S.list) tour(); }, 1400);
  };
  if (G) G.start(afterStart); else afterStart();
})();
