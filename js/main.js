/* Hôtel Les Lentisques — scripts du site (aucun script dans les pages HTML) */
(function () {
  var body = document.body;
  body.classList.remove("no-js");
  body.classList.add("js");

  var calme = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (document.querySelector(".hero, .page-head.has-photo")) body.classList.add("over-photo");

  // ---------- Menu plein écran ----------
  var btn = document.querySelector(".menu-btn");
  var nav = document.getElementById("nav");
  var mot = btn ? btn.querySelector(".menu-word") : null;
  var motMenu = mot ? mot.textContent : "";
  var motFermer = ({ en: "Close", it: "Chiudi", de: "Schließen", es: "Cerrar" })[document.documentElement.lang] || "Fermer";
  function menu(ouvrir) {
    body.classList.toggle("menu-open", ouvrir);
    btn.setAttribute("aria-expanded", ouvrir ? "true" : "false");
    if (mot) mot.textContent = ouvrir ? motFermer : motMenu;
    if (ouvrir) { var l = nav.querySelector("a"); if (l) setTimeout(function () { l.focus({ preventScroll: true }); }, 400); }
  }
  if (btn && nav) {
    btn.addEventListener("click", function () { menu(!body.classList.contains("menu-open")); });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && body.classList.contains("menu-open")) { menu(false); btn.focus(); }
    });
    // L'image du menu change au survol des liens
    var imgs = nav.querySelectorAll(".nav-media img");
    nav.querySelectorAll(".nav-links a").forEach(function (a, i) {
      function voir() { imgs.forEach(function (im, j) { im.classList.toggle("on", j === i); }); }
      a.addEventListener("mouseenter", voir);
      a.addEventListener("focus", voir);
    });
  }

  // ---------- Titres : chaque mot monte à son tour ----------
  if (!calme) {
    document.querySelectorAll(".hero h1, .page-head h1").forEach(function (h) {
      if (h.children.length) return;
      var texte = h.textContent.trim();
      var mots = texte.split(/\s+/);
      h.setAttribute("aria-label", texte);
      h.textContent = "";
      mots.forEach(function (m, i) {
        var w = document.createElement("span");
        w.className = "w";
        w.setAttribute("aria-hidden", "true");
        var s = document.createElement("span");
        s.textContent = m;
        s.style.setProperty("--i", i);
        w.appendChild(s);
        h.appendChild(w);
        if (i < mots.length - 1) h.appendChild(document.createTextNode(" "));
      });
      h.classList.add("split-words");
    });
  }

  // ---------- Apparitions au défilement ----------
  var photos = Array.prototype.slice.call(document.querySelectorAll(".photo"));
  photos.forEach(function (p) {
    if (!p.classList.contains("path-bg") && !p.classList.contains("finale-bg")) p.classList.add("reveal");
  });
  var groupes = new Map();
  document.querySelectorAll(".reveal:not(.photo)").forEach(function (el) {
    var p = el.parentNode, n = groupes.get(p) || 0;
    el.style.setProperty("--d", Math.min(n, 6) * 0.1 + "s");
    groupes.set(p, n + 1);
  });
  document.querySelectorAll(".room-lines li, .exp").forEach(function (el, i, all) {
    var idx = Array.prototype.indexOf.call(el.parentNode.children, el);
    el.style.setProperty("--d", idx * 0.08 + "s");
  });

  function compter(el) {
    var fin = parseInt(el.textContent, 10), t0 = null;
    if (isNaN(fin)) return;
    function pas(t) {
      if (!t0) t0 = t;
      var k = Math.min(1, (t - t0) / 1600);
      el.textContent = Math.round(fin * (1 - Math.pow(1 - k, 3)));
      if (k < 1) requestAnimationFrame(pas);
    }
    el.textContent = "0";
    requestAnimationFrame(pas);
  }

  var cibles = document.querySelectorAll(".reveal, .facts, .room-lines, .exps-track");
  if ("IntersectionObserver" in window && !calme) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        var el = e.target;
        el.classList.add("in");
        io.unobserve(el);
        if (el.classList.contains("facts")) el.querySelectorAll(".count").forEach(compter);
      });
    }, { rootMargin: "0px 0px -12% 0px" });
    cibles.forEach(function (el) { io.observe(el); });
  } else {
    cibles.forEach(function (el) { el.classList.add("in"); });
  }

  // ---------- Défilement : en-tête, glissement des photos, chemin ----------
  var top = document.querySelector(".top");
  var stops = document.querySelector(".stops");
  var etapes = stops ? stops.querySelectorAll("li") : [];
  var attente = false;
  function maj() {
    attente = false;
    var vh = window.innerHeight, y = window.scrollY;
    if (top) top.classList.toggle("solid", y > 60);
    body.classList.toggle("scrolled", y > vh * 0.6);
    if (calme) return;
    photos.forEach(function (p) {
      var r = p.getBoundingClientRect();
      if (r.bottom < -150 || r.top > vh + 150) return;
      var ecart = (r.top + r.height / 2 - vh / 2) / vh;
      var max = r.height * 0.045;
      var v = Math.max(-max, Math.min(max, -ecart * r.height * 0.1));
      p.style.setProperty("--py", v.toFixed(1) + "px");
    });
    if (stops) {
      var s = stops.getBoundingClientRect();
      var horizontal = window.innerWidth > 860;
      var prog = horizontal ? (vh * 0.85 - s.top) / (vh * 0.4) : (vh * 0.7 - s.top) / s.height;
      prog = Math.max(0, Math.min(1, prog));
      stops.style.setProperty("--p", prog.toFixed(3));
      etapes.forEach(function (li, i) {
        li.classList.toggle("on", prog >= (horizontal ? i / etapes.length + 0.02 : (li.offsetTop) / s.height));
      });
    }
  }
  function auDefilement() { if (!attente) { attente = true; requestAnimationFrame(maj); } }
  window.addEventListener("scroll", auDefilement, { passive: true });
  window.addEventListener("resize", auDefilement);
  maj();
  if (calme) etapes.forEach(function (li) { li.classList.add("on"); });

  // ---------- Autour de Cargèse : boutons et flèches du clavier ----------
  var piste = document.querySelector(".exps-track");
  if (piste) {
    function glisser(sens) {
      var carte = piste.querySelector(".exp");
      var pasX = carte ? carte.getBoundingClientRect().width + 24 : 320;
      piste.scrollBy({ left: sens * pasX, behavior: calme ? "auto" : "smooth" });
    }
    var prev = document.querySelector(".exps .prev"), next = document.querySelector(".exps .next");
    if (prev) prev.addEventListener("click", function () { glisser(-1); });
    if (next) next.addEventListener("click", function () { glisser(1); });
    piste.addEventListener("keydown", function (e) {
      if (e.key === "ArrowRight") { e.preventDefault(); glisser(1); }
      if (e.key === "ArrowLeft") { e.preventDefault(); glisser(-1); }
    });
  }


  // ---------- Page de réservation : la flèche ramène à la page précédente du site ----------
  var retour = document.querySelector(".book-back");
  if (retour) {
    retour.addEventListener("click", function (e) {
      var ref = document.referrer;
      if (ref && ref.indexOf(location.origin) === 0 && history.length > 1) { e.preventDefault(); history.back(); }
    });
  }


  // ---------- Pages en fondu (pour les navigateurs sans fondu natif) ----------
  if (!calme && !("onpagereveal" in window)) {
    document.addEventListener("click", function (e) {
      var a = e.target.closest ? e.target.closest("a") : null;
      if (e.defaultPrevented || !a || a.target || a.hasAttribute("download") || e.ctrlKey || e.metaKey || e.shiftKey || e.button !== 0) return;
      var url = new URL(a.href, location.href);
      if (url.origin !== location.origin || url.pathname === location.pathname) return;
      e.preventDefault();
      body.classList.add("leaving");
      setTimeout(function () { location.href = a.href; }, 380);
    });
    window.addEventListener("pageshow", function () { body.classList.remove("leaving"); });
  }


  // ---------- Chambres : galeries photo ----------
  document.querySelectorAll(".rgal").forEach(function (g) {
    var piste = g.querySelector(".rgal-track");
    var slides = piste.querySelectorAll(".rgal-slide");
    var compteur = g.querySelector(".rgal-count b");
    var vignettes = g.querySelectorAll(".rgal-thumb");
    function aller(i) {
      i = (i + slides.length) % slides.length;
      piste.scrollTo({ left: i * piste.clientWidth, behavior: calme ? "auto" : "smooth" });
    }
    function actuelle() { return Math.round(piste.scrollLeft / Math.max(1, piste.clientWidth)); }
    piste.addEventListener("scroll", function () {
      var i = actuelle();
      if (compteur) compteur.textContent = i + 1;
      vignettes.forEach(function (v, j) { v.classList.toggle("on", j === i); });
    }, { passive: true });
    var p = g.querySelector(".prev"), n = g.querySelector(".next");
    if (p) p.addEventListener("click", function () { aller(actuelle() - 1); });
    if (n) n.addEventListener("click", function () { aller(actuelle() + 1); });
    vignettes.forEach(function (v, j) { v.addEventListener("click", function () { aller(j); }); });
    piste.addEventListener("keydown", function (e) {
      if (e.key === "ArrowRight") { e.preventDefault(); aller(actuelle() + 1); }
      if (e.key === "ArrowLeft") { e.preventDefault(); aller(actuelle() - 1); }
    });
  });

  // ---------- Chambres : l'onglet de la chambre visible s'allume ----------
  var onglets = document.querySelectorAll(".room-tabs a");
  if (onglets.length && "IntersectionObserver" in window) {
    var parId = {};
    onglets.forEach(function (a) { parId[a.getAttribute("href").slice(1)] = a; });
    var vu = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        onglets.forEach(function (a) { a.classList.remove("on"); });
        var a = parId[e.target.id];
        if (a) { a.classList.add("on"); a.scrollIntoView({ block: "nearest", inline: "center", behavior: calme ? "auto" : "smooth" }); }
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    document.querySelectorAll(".room[id]").forEach(function (r) { vu.observe(r); });
  }

  // ---------- Accueil : aperçu de la chambre au survol ----------
  var apercu = document.querySelector(".room-peek img");
  if (apercu) {
    document.querySelectorAll(".room-lines a[data-img]").forEach(function (a) {
      function voir() {
        var src = a.getAttribute("data-img");
        if (apercu.getAttribute("src") === src) return;
        var fig = apercu.parentNode;
        fig.classList.add("swap");
        setTimeout(function () { apercu.setAttribute("src", src); fig.classList.remove("swap"); }, 220);
      }
      a.addEventListener("mouseenter", voir);
      a.addEventListener("focus", voir);
    });
  }

  // ---------- Formulaire : la date de départ ne peut pas précéder l'arrivée ----------
  var arr = document.getElementById("arrivee");
  var dep = document.getElementById("depart");
  if (arr && dep) {
    var today = new Date().toISOString().slice(0, 10);
    arr.min = today; dep.min = today;
    arr.addEventListener("change", function () {
      dep.min = arr.value || today;
      if (dep.value && dep.value < arr.value) dep.value = "";
    });
  }
})();
