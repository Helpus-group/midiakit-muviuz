(function () {
  "use strict";
  var K = window.KIT, L = window.LUZ, doc = document, raiz = doc.documentElement;
  var $ = function (s, e) { return (e || doc).querySelector(s); }, $$ = function (s, e) { return [].slice.call((e || doc).querySelectorAll(s)); };
  var pouco = matchMedia("(prefers-reduced-motion: reduce)").matches, cel = function () { return innerWidth <= 820; }, lim = function (v, a, b) { return Math.max(a === undefined ? 0 : a, Math.min(b === undefined ? 1 : b, v)); };
  var m = { x: 0, y: 0, tx: 0, ty: 0, cx: innerWidth / 2, cy: innerHeight / 2 };
  addEventListener("pointermove", function (e) { m.foi = true; m.cx = e.clientX; m.cy = e.clientY; m.tx = e.clientX / innerWidth * 2 - 1; m.ty = e.clientY / innerHeight * 2 - 1; }, { passive: true });

  var B8 = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  function bayer(x, y) { return (B8[(y & 7) * 8 + (x & 7)] + .5) / 64; }
  function img(src) { return new Promise(function (ok) { var i = new Image(); i.onload = function () { ok(i); }; i.onerror = function () { ok(null); }; i.src = src; }); }

  /* ---------- aparecer em pixels: máscara de dithering que vai enchendo ---------- */
  var niveis = pouco ? [] : [4, 10, 18, 28, 38, 48, 57].map(function (n) {
    var c = doc.createElement("canvas"), x = c.getContext("2d"), i; c.width = c.height = 32; for (i = 0; i < 64; i++) if (B8[i] < n) x.fillRect(i % 8 * 4, (i / 8 | 0) * 4, 4, 4); return "url(" + c.toDataURL() + ")";
  });
  function mascara(e, v) { ["webkitMaskImage", "maskImage"].forEach(function (p) { e.style[p] = v; }); }
  function dissolver(e) {
    var alvo = e.classList.contains("mascara") ? e.parentElement : e, k = 0; e.style.opacity = "";
    (function f() { mascara(alvo, k < niveis.length ? niveis[k] : ""); if (k++ < niveis.length) setTimeout(f, 85); })();
  }

  /* ---------- gravura que revela a foto em pixels ---------- */
  var revs = $$(".revela").map(function (cv) {
    var o = { cv: cv, x: cv.getContext("2d"), px: -1, py: -1, vivo: false, n: 0 }, W = cv.width, H = cv.height, cel_ = W / 82;
    o.gw = Math.ceil(W / cel_); o.gh = Math.ceil(H / cel_); o.c = cel_; o.calor = new Float32Array(o.gw * o.gh); o.m = doc.createElement("canvas"); o.m.width = o.gw; o.m.height = o.gh; o.mx = o.m.getContext("2d"); o.id = o.mx.createImageData(o.gw, o.gh); o.f = doc.createElement("canvas"); o.f.width = W; o.f.height = H; o.fx = o.f.getContext("2d");
    Promise.all([img(cv.dataset.base), img(cv.dataset.foto)]).then(function (r) { o.b = r[0]; o.p = r[1]; if (o.b) o.x.drawImage(o.b, 0, 0, W, H); o.ok = o.b && o.p; });
    var al = cv.closest(".taro") || cv, pos = function (e) { var r = cv.getBoundingClientRect(), k = Math.max(r.width / W, r.height / H), ox = getComputedStyle(cv).objectFit === "cover" ? (r.width - W * k) * .62 : 0; if (ox === 0) { o.px = (e.clientX - r.left) / r.width * o.gw; o.py = (e.clientY - r.top) / r.height * o.gh; } else { o.px = (e.clientX - r.left - ox) / k / o.c; o.py = (e.clientY - r.top) / k / o.c; } o.vivo = true; };
    al.addEventListener("pointermove", pos); al.addEventListener("pointerleave", function () { o.vivo = false; }); return o;
  });
  function revelar(o, T, i) {
    if (!o.ok) return; var gw = o.gw, gh = o.gh, x, y, k, R = gw * .27, px = o.px, py = o.py, forca = o.vivo ? .16 : 0, tem = false, d = o.id.data, W = o.cv.width, H = o.cv.height;
    if (!o.vivo) { var fase = (T + i * 2.3) % 8.5; if (fase > 3 && fase < 7) { var u = (fase - 3) / 4; px = gw * (.5 + .3 * Math.sin(u * 5 + i)); py = gh * (.1 + .6 * u); forca = .085; R = gw * .3; } }
    for (y = 0; y < gh; y++) for (x = 0; x < gw; x++) {
      k = y * gw + x; var c = o.calor[k]; if (forca) { var q = 1 - ((x - px) * (x - px) + (y - py) * (y - py)) / (R * R); if (q > 0) c += forca * q * 1.5; } c = Math.min(1.15, c) - .021; if (c < 0) c = 0; o.calor[k] = c; var on = c > bayer(x, y) * .98 + .01; if (on) tem = true; d[k * 4 + 3] = on ? 255 : 0;
    }
    if (!tem && !o.sujo) return; o.sujo = tem; o.mx.putImageData(o.id, 0, 0);
    o.fx.globalCompositeOperation = "copy"; o.fx.imageSmoothingEnabled = false; o.fx.drawImage(o.m, 0, 0, gw * o.c, gh * o.c); o.fx.globalCompositeOperation = "source-in"; o.fx.drawImage(o.p, 0, 0, W, H);
    o.x.clearRect(0, 0, W, H); o.x.drawImage(o.b, 0, 0, W, H); o.x.drawImage(o.f, 0, 0);
  }

  /* ---------- bloco sem conteúdo não aparece (nem no menu) ---------- */
  function esconder(sel) { var e = $(sel); e.hidden = true; $$('.menu a[href="#' + e.id + '"]').forEach(function (a) { a.hidden = true; }); }
  ["discos", "casas", "arcanos", "cartas", "redes"].forEach(function (k) { K[k] = K[k] || []; });
  if (!K.discos.length) { $(".discos").hidden = true; if (!K.casas.length) esconder("#musica"); } if (!K.casas.length) $(".casas").hidden = true;
  K.arcanos = K.arcanos.filter(function (a) { return a.disco === undefined ? a.link : K.discos[a.disco]; }); if (!K.arcanos.length) esconder("#taro");
  if (!K.cartas.length) { esconder("#fotos"); $(".baralho").removeAttribute("data-cx"); } if (!K.redes.length) esconder("#redes");
  (function () { var v = $(".iris-video video"); if (!K.video) return esconder("#ao-vivo"); v.addEventListener("error", function () { esconder("#ao-vivo"); }); v.poster = K.capaVideo || ""; v.src = K.video; if (!K.somVideo) $(".som-bt").hidden = true; })();

  /* ---------- conteúdo ---------- */
  var ICO = {
    YouTube: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M23 7.2a3 3 0 0 0-2.1-2.1C19 4.6 12 4.6 12 4.6s-7 0-8.900.5A3 3 0 0 0 1 7.200 31 31 0 0 0 .6 12 31 31 0 0 0 1 16.800a3 3 0 0 0 2.100 2.100c1.900.5 8.900.5 8.900.5s7 0 8.900-.5a3 3 0 0 0 2.100-2.100 31 31 0 0 0 .4-4.800 31 31 0 0 0-.4-4.800zM9.700 15.200V8.800l5.900 3.200z"/></svg>',
    Spotify: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill-rule="evenodd" d="M12 .7a11.300 11.300 0 1 0 0 22.600A11.300 11.300 0 0 0 12 .7zm5.200 16.300a.7.7 0 0 1-1 .200c-2.700-1.600-6-2-10-1.100a.7.7 0 1 1-.300-1.400c4.300-1 8-.6 11 1.300.3.200.4.600.3 1zm1.400-3.100a.9.9 0 0 1-1.200.3c-3-1.900-7.700-2.400-11.300-1.300a.9.9 0 1 1-.5-1.700c4.100-1.200 9.200-.6 12.700 1.500.4.300.6.800.3 1.200zm.1-3.200C15 8.500 8.900 8.300 5.400 9.400a1.100 1.100 0 1 1-.6-2c4-1.200 10.800-1 15 1.500a1.100 1.100 0 0 1-1.100 1.800z"/></svg>',
    SoundCloud: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M.3 13.600h1v3.300h-1zM2.200 12h1v5.600h-1zM4.100 12.300h1v5.400h-1zM6 10h1v7.700H6zM7.900 8.500h1v9.200h-1zM9.800 7.400h1v10.300h-1zM11.700 6.700c.8-.4 1.700-.6 2.500-.6 2.900 0 5.200 2.200 5.500 5a3.300 3.300 0 1 1 1 6.600h-9z"/></svg>'
  };
  ICO.Instagram = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill-rule="evenodd" d="M7 1.500h10A5.500 5.500 0 0 1 22.500 7v10a5.500 5.500 0 0 1-5.500 5.500H7A5.500 5.500 0 0 1 1.500 17V7A5.500 5.500 0 0 1 7 1.500zm0 2.100A3.400 3.400 0 0 0 3.600 7v10A3.400 3.400 0 0 0 7 20.400h10a3.400 3.400 0 0 0 3.400-3.400V7A3.400 3.400 0 0 0 17 3.600zm5 3a5.400 5.400 0 1 1 0 10.800 5.400 5.400 0 0 1 0-10.800zm0 2.100a3.300 3.300 0 1 0 0 6.600 3.300 3.300 0 0 0 0-6.600zm5.700-3.700a1.300 1.300 0 1 1 0 2.600 1.300 1.300 0 0 1 0-2.600z"/></svg>';
  ICO.TikTok = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M16.600 1.500h-3.900v14.300a2.900 2.900 0 1 1-2.900-2.900c.3 0 .6 0 .9.100V9a7 7 0 1 0 5.900 6.900V8.500a8.700 8.700 0 0 0 5 1.600V6.200a5 5 0 0 1-5-4.700z"/></svg>';
  ICO.Komi = '<svg viewBox="0 0 24 24" aria-hidden="true" style="fill:none;stroke:currentColor;stroke-width:2.300;stroke-linecap:round"><path d="M10 14a4.600 4.600 0 0 0 6.900.5l3-3a4.600 4.600 0 0 0-6.500-6.500l-1.700 1.700M14 10a4.600 4.600 0 0 0-6.900-.5l-3 3a4.600 4.600 0 0 0 6.500 6.500l1.700-1.700"/></svg>';
  var discos = K.discos.map(function (d) {
    var el = doc.createElement("article"); el.className = "disco";
    el.innerHTML = '<div class="capa"><button type="button" class="cd" aria-label="Tocar ' + d.titulo + '"><canvas></canvas></button><img src="assets/fotos/' + d.capa + '.webp" alt="" loading="lazy" width="720" height="720"></div><h3>' + d.titulo + "<small>" + d.info + '</small></h3><div class="acoes"><button type="button">Ouvir aqui</button><a href="' + d.link + '" target="_blank" rel="noopener">Abrir no ' + d.onde + ICO[d.onde] + "</a></div>";
    $(".discos").appendChild(el); var o = { d: d, el: el, cv: $("canvas", el), a: 0, v: .35, x: 0, y: 0, hx: 0, hy: 0 };
    $$("button", el).forEach(function (b) { b.addEventListener("click", function () { tocar(o); }); }); $(".capa", el).addEventListener("click", function (e) { if (e.target.tagName === "IMG") tocar(o); });
    return o;
  }), toc = doc.createElement("div"); toc.className = "tocador"; toc.hidden = true; toc.innerHTML = '<button type="button" aria-label="Fechar player">Fechar</button><div></div>';
  K.casas.forEach(function (c) { $(".casas").insertAdjacentHTML("beforeend", '<a href="' + c.url + '" target="_blank" rel="noopener">' + c.nome + ICO[c.nome] + "<span>" + c.user + "</span></a>"); });
  function fechar() { toc.hidden = true; $("div", toc).innerHTML = ""; discos.forEach(function (x) { x.el.classList.remove("toca"); }); }
  function tocar(o) {
    if (o.el.classList.contains("toca")) return fechar();
    fechar(); o.el.classList.add("toca"); toc.hidden = false; toc.classList.toggle("sp", o.d.onde === "Spotify");
    $("div", toc).innerHTML = '<iframe src="' + o.d.player + '" title="' + o.d.titulo + '" allow="autoplay; encrypted-media; fullscreen; picture-in-picture" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>';
    o.el.appendChild(toc);
    toc.scrollIntoView({ behavior: pouco ? "auto" : "smooth", block: "center" });
  }
  $("button", toc).addEventListener("click", fechar);


  /* tarô: as três cartas viram e cada uma indica o que ouvir */
  K.arcanos.forEach(function (a, i) {
    var e = doc.createElement("article"); e.className = "arcano"; e.style.setProperty("--n", i - (K.arcanos.length - 1) / 2);
    e.innerHTML = '<button type="button" class="arc-carta" aria-pressed="false" aria-label="Virar a carta ' + (i + 1) + '"><span class="arc-gira"><img class="arc-verso" src="assets/fotos/c10.webp" width="700" height="1120" alt="" loading="lazy"><img class="arc-frente" src="assets/arte/arcano-' + a.arte + '.webp" width="800" height="1280" alt="" loading="lazy"></span></button><div class="arc-texto" inert><p class="micro">' + a.numero + " · " + a.nome + "</p><h3>" + a.titulo + "</h3><p>" + a.frase + "</p>" + (a.disco === undefined ? '<a href="' + a.link + '">' + a.botao + "</a>" : '<button type="button">' + a.botao + "</button>") + "</div>";
    $(".mesa").appendChild(e); var c = $(".arc-carta", e), t = $(".arc-texto", e), b = $("button", t);
    c.addEventListener("click", function () { var v = e.classList.toggle("virada"); t.inert = !v; if (v) $$("p,h3", t).forEach(function (x) { surge(x); }); c.setAttribute("aria-pressed", v); c.setAttribute("aria-label", v ? "Desvirar a carta " + a.nome : "Virar a carta " + (i + 1)); });
    if (b) b.addEventListener("click", function () { var o = discos[a.disco]; if (!o.el.classList.contains("toca")) tocar(o); else toc.scrollIntoView({ behavior: pouco ? "auto" : "smooth", block: "center" }); });
  });

  /* TVs: os olhos dele, cada tela numa cor, trocando de canal com borrão */
  K.redes.forEach(function (r, i) { $(".tvs").insertAdjacentHTML("beforeend", '<a class="tv" href="' + r.url + '" target="_blank" rel="noopener" aria-label="' + r.nome + ": " + r.user + '"><canvas width="116" height="122"></canvas><img src="assets/arte/tv' + i % 3 + '.webp" alt=""><span>' + ICO[r.nome] + r.nome + "</span></a>"); });
  var folha = null; img("assets/arte/olhos.png").then(function (i) { if (!i) return; var c = doc.createElement("canvas"); c.width = i.width; c.height = i.height; var x = c.getContext("2d", { willReadFrequently: true }); x.drawImage(i, 0, 0); folha = { d: x.getImageData(0, 0, i.width, i.height).data, w: i.width }; });
  var tvs = $$(".tv").map(function (t, i) { var o = { x: $("canvas", t).getContext("2d"), canal: i, ruido: .5, troca: 3 + i * 1.3 }; o.id = o.x.createImageData(116, 122); t.addEventListener("pointerenter", function () { o.troca = 0; }); return o; });
  var TC = [[225, 20, 55], [104, 34, 214], [29, 78, 226], [29, 78, 226], [225, 20, 55], [124, 50, 232]];
  function tv(o, T, i) {
    if (!folha) return; if (T > o.troca) { o.canal = (o.canal + 1 + (i % 2)) % 7; o.ruido = 1; o.troca = T + 3.4 + (i * 1.7) % 3; } o.ruido *= .8; var d = o.id.data, x, y, r = o.ruido, rolo = r > .1 ? Math.random() * 40 * r | 0 : 0, pisca = Math.sin(T * 1.1 + i * 2) > .985 ? .12 : 1;
    for (y = 0; y < 122; y++) {
      var des = (r > .06 && Math.random() < r ? (Math.random() - .5) * 12 * r : 0) | 0, sy = 60 + (((y + rolo) % 122) - 61) / pisca * .98 | 0;
      for (x = 0; x < 116; x++) { var v = 0, n = r > .05 ? 6 : 1, e; for (e = 0; e < n; e++) { var sx = Math.max(0, Math.min(159, x + 22 + des + (e - n / 2) * 13 * r | 0)); v += sy < 0 || sy > 119 ? .1 : folha.d[(sy * folha.w + o.canal * 160 + sx) * 4] / 255; } v = v / n * (y % 3 ? 1 : .8) + (Math.random() - .5) * .04; v = Math.max(0, Math.min(1, (v - .12) * 1.25)); var k = (y * 116 + x) * 4, a = Math.min(1, v * 1.7), b = Math.max(0, v * 1.7 - 1) * 1.15, c = TC[i % 6], z; for (z = 0; z < 3; z++) d[k + z] = 11 + (c[z] - 11) * a + (248 - c[z]) * b; d[k + 3] = 255; }
    }
    o.x.putImageData(o.id, 0, 0);
  }

  $(".baralho").innerHTML = K.cartas.map(function (c) { return '<img data-item src="assets/fotos/' + c[0] + '.webp" alt="' + c[1] + '">'; }).join("");
  function versos() { $$(".cx-fan-card").forEach(function (c, i) { var n = K.cartas.length, d = i > n / 2 ? n - i : i; c.style.setProperty("--o", d + 1); c.insertAdjacentHTML("beforeend", '<img class="verso" src="assets/fotos/c10.webp" alt="" aria-hidden="true">'); }); }

  /* ---------- inscrição dos fãs, trancada num cadeado: a digital abre e revela o formulário. Vai para a planilha dele pelo endereço em KIT.inscricao
     (fonte/inscricao). Sem endereço, o bloco só aparece no computador da Lili ---------- */
  (function () {
    var sc = $("#inscricao"), local = /^(127\.0\.0\.1|localhost)$/.test(location.hostname); if (!K.inscricao && !K.inscricaoPrevia && !local) return esconder("#inscricao");
    var f = $(".lista", sc), chave = $(".cad-chave", sc), resp = $(".li-r", f), bt = $("button", f), ini = 0;
    function abrir() { if (ini) return; ini = Date.now(); chave.setAttribute("aria-expanded", "true"); chave.disabled = true; sc.classList.add("lendo"); setTimeout(function () { sc.classList.add("aberto"); setTimeout(function () { surge($("h3", f)); }, 500); }, pouco ? 0 : 850); setTimeout(function () { f.inert = false; if (!cel()) f.elements.nome.focus({ preventScroll: true }); }, pouco ? 0 : 2100); }
    chave.addEventListener("click", abrir);
    if (location.hash === "#inscricao") setTimeout(abrir, 1600); // link da bio: já abre sozinho
    function diz(t, e) { resp.textContent = t; f.classList.toggle("erro", !!e); }
    f.addEventListener("submit", function (e) {
      e.preventDefault(); var d = f.elements, ruim = !d.nome.value.trim() ? [d.nome, "Escreva seu nome."] : !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(d.email.value.trim()) ? [d.email, "Confira o e-mail."] : d.whatsapp.value.trim() && d.whatsapp.value.replace(/\D/g, "").length < 10 ? [d.whatsapp, "Confira o WhatsApp, com DDD."] : null;
      $$("input", f).forEach(function (i) { i.removeAttribute("aria-invalid"); }); if (ruim) { ruim[0].setAttribute("aria-invalid", "true"); ruim[0].focus(); return diz(ruim[1], 1); }
      if (!K.inscricao) return diz("As inscrições abrem em breve. Seus dados não foram enviados."); bt.disabled = true; diz("Enviando...");
      /* texto simples de propósito: o Google não aceita a consulta prévia que o navegador faria com JSON */
      fetch(K.inscricao, { method: "POST", body: JSON.stringify({ nome: d.nome.value.trim(), email: d.email.value.trim(), whatsapp: d.whatsapp.value.trim(), site: d.site.value, ms: Date.now() - ini }) }).then(function (r) { return r.json(); }).then(function (r) { if (!r.ok) throw 0; f.classList.add("foi"); diz("Pronto, você está na lista."); }).catch(function () { diz("Não deu para enviar agora. Tente de novo em instantes.", 1); }).then(function () { bt.disabled = false; });
    });
  })();

  /* ---------- botões ---------- */
  var aviso = $(".aviso"), ta;
  function avisar(t) { aviso.textContent = t; aviso.classList.add("on"); clearTimeout(ta); ta = setTimeout(function () { aviso.classList.remove("on"); }, 2200); }
  $$("[data-copiar]").forEach(function (b) {
    b.addEventListener("click", function () {
      var rel = b.dataset.copiar === "release", t = rel ? K.release : K.email;
      (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(function () { avisar(rel ? "Release copiado" : "E-mail copiado"); }).catch(function () { prompt("Copie o texto:", t); });
    });
  });
  $(".ver-mais").addEventListener("click", function () { var a = $("#texto-release").classList.toggle("aberto"); this.textContent = a ? "Ver menos" : "Ver mais"; this.setAttribute("aria-expanded", a); });
  var bm = $(".abre-menu"), menu = $(".menu");
  function abreMenu(a) { menu.classList.toggle("aberto", a); menu.inert = !a; bm.setAttribute("aria-expanded", a); bm.setAttribute("aria-label", a ? "Fechar menu" : "Abrir menu"); }
  bm.addEventListener("click", function () { abreMenu(!menu.classList.contains("aberto")); }); menu.addEventListener("click", function (e) { if (e.target.closest("a")) abreMenu(false); });
  addEventListener("keydown", function (e) { if (e.key === "Escape") { abreMenu(false); if (!toc.hidden) fechar(); } });
  var vid = $(".iris-video video"), bs = $(".som-bt");
  bs.addEventListener("click", function () { vid.muted = !vid.muted; if (!vid.muted) vid.play(); bs.textContent = vid.muted ? "Ligar o som" : "Desligar o som"; bs.setAttribute("aria-pressed", !vid.muted); });

  /* ---------- quem está na tela ---------- */
  var ve = new Map(), ob = new IntersectionObserver(function (es) { es.forEach(function (e) { ve.set(e.target, e.isIntersecting); if (e.target === vivo) { if (e.isIntersecting) vid.play().catch(function () { }); else { vid.pause(); if (!vid.muted) bs.click(); } } }); }, { rootMargin: "80px" });
  var vivo = $(".vivo"), rit = $(".ritual"), hero = $(".hero"), red = $(".redes"), mus = $(".musica"), rel = $(".release"), rod = $(".rodape"), pre = $(".premio"), nvs = $$(".nv").map(function (e) { return { e: e, s: e.closest("section") }; }), lgH = $(".hero h1"), btH = $(".hero-topo"), peH = $(".hero-pe"), tiV = $(".vivo .titulo"), qual = 1, lento = 0;
  $$("section,footer").forEach(function (s) { ob.observe(s); });
  if (!pouco) { var od = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { od.unobserve(e.target); dissolver(e.target); } }); }, { threshold: .3 }); $$("[data-dis]").forEach(function (e) { e.style.opacity = 0; od.observe(e); }); }
  /* ---------- o efeito de texto do site, um só: o texto surge (estilo.css, "surge"); nos títulos, letra por letra ---------- */
  function surge(el) { el.classList.remove("cif", "surge"); if (pouco) return; void el.offsetWidth; el.classList.add("surge"); }
  function surgeTitulo(t) { t.classList.add("v"); setTimeout(function () { t.classList.add("lido"); }, pouco ? 0 : 700 + $$(".l", t).length * 70); }
  /* olhos dentro de alguns "O" dos títulos: bloco, qual título do bloco, quais letras.
     Olho-sol em uma cor só (ref Misticismo 58, redesenhado): agulhas, chamas e pupila cheia. A pupila segue o cursor e o olho pisca; no celular olha em volta */
  function desenhaOlho(W, H, f, fundo) {
    var g = doc.createElementNS(NS, "g"), sx = W * .90 / 700, sy = H * .84 / 1000, t = ""; g.setAttribute("class", "olhinho");
    var chamas = "M-222 -352C-160 -345 -112 -300 -108 -246C-106 -214 -92 -194 -62 -172L-128 -134C-172 -168 -186 -214 -170 -254C-158 -290 -178 -326 -222 -352ZM-302 -166C-246 -180 -212 -160 -196 -134C-186 -120 -172 -116 -152 -116L-202 -60C-236 -84 -240 -110 -250 -132C-260 -152 -278 -164 -302 -166Z";
    [[1, 1], [-1, 1], [1, -1], [-1, -1]].forEach(function (e) { t += '<path transform="scale(' + e + ')" d="' + chamas + '"/>'; });
    g.innerHTML = '<ellipse fill="' + fundo + '" rx="' + W * .27 + '" ry="' + H * .36 + '"/><g fill="' + f + '" transform="scale(' + sx + " " + sy + ')">' + t +
      '<path d="M0 -500L50 -180Q0 -192 -50 -180ZM0 500L58 118H-58Z"/><g class="ol-p"><path fill-rule="evenodd" d="M-350 0L-190 -52C-120 -132 -64 -166 0 -166C64 -166 120 -132 190 -52L350 0L190 52C120 132 64 166 0 166C-64 166 -120 132 -190 52ZM-206 0C-130 72 -64 104 0 104C64 104 130 72 206 0C130 -72 64 -104 0 -104C-64 -104 -130 -72 -206 0Z"/><g class="ol-i"><circle r="82"/></g></g>' +
      '<path fill="' + fundo + '" d="M-14 -400Q-8 -310 -20 -214Q-24 -310 -14 -400ZM16 -330Q26 -270 24 -206Q14 -270 16 -330ZM8 420Q0 330 12 236Q18 330 8 420ZM-22 300Q-32 236 -30 180Q-20 240 -22 300ZM-270 -8Q-226 -22 -196 -20Q-226 -10 -270 -8ZM280 6Q236 20 204 16Q236 6 280 6ZM60 -146Q104 -128 134 -96Q96 -118 60 -146ZM-60 146Q-104 128 -134 96Q-96 118 -60 146Z"/></g>';
    return g;
  }
  var NS = "http://www.w3.org/2000/svg", olhinhos = []; [[".som", 0, [1]], [".premio", 0, [1]], [".segredo", 0, [4]], [".booking", 0, [1, 2]]].forEach(function (c) {
    var s = $$(c[0] + " .titulo .tit")[c[1]], se = s.closest("section"), ls = $$(".l", s), pr = se.classList.contains("preta");
    c[2].forEach(function (i) {
      var l = ls[Math.abs(i)], b = l.getBBox(), g, W = b.width, H = b.height; if (!W) return; g = pr ? desenhaOlho(W, H, "#0B0B0C", "#F2F1EE") : desenhaOlho(W, H, "#F2F1EE", "#0B0B0C");
      g.setAttribute("transform", "translate(" + (b.x + W / 2) + " " + (b.y + H / 2) + ")");
      s.appendChild(g); olhinhos.push({ g: g, s: se, i: $(".ol-i", g), l: $(".ol-p", g), x: 0, y: 0, p: 0, f: Math.abs(c[2][0]) * .7 });
    });
  });
  function olhar(T) {
    olhinhos.forEach(function (o) {
      if (!ve.get(o.s)) return; var r = o.g.getBoundingClientRect(), vh = innerHeight; if (r.bottom < 0 || r.top > vh) return; var dx, dy, t = (T + o.f) % 4.2, p = t < .30 ? Math.sin(t / .30 * Math.PI) : 0;
      if (cel() || !m.foi) { dx = Math.sin(T * .9 + o.f); dy = .5 * Math.sin(T * .6); } else { dx = (m.cx - r.left - r.width / 2) / 260; dy = (m.cy - r.top - r.height / 2) / 260; var d = Math.max(1, Math.hypot(dx, dy)); dx /= d; dy /= d; }
      dx = o.x + (dx - o.x) * .16; dy = o.y + (dy - o.y) * .16; if (Math.abs(dx - o.x) + Math.abs(dy - o.y) > .004) { o.x = dx; o.y = dy; o.i.setAttribute("transform", "translate(" + (dx * 58).toFixed(1) + " " + (dy * 16).toFixed(1) + ")"); }
      if (Math.abs(p - o.p) > .01) { o.p = p; o.l.setAttribute("transform", "scale(1 " + (1 - p * .92).toFixed(3) + ")"); }
    });
  }
  raiz.classList.toggle("anima", !pouco); var ot = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { ot.unobserve(e.target); surgeTitulo(e.target); } }); }, { threshold: .25 }); $$(".titulo").forEach(function (t) { ot.observe(t); });
  var oe = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { oe.unobserve(e.target); surge(e.target); } }); }, { threshold: .35, rootMargin: "0px 0px -6% 0px" });
  if (!pouco) $$("#texto-release p,.sub>span,.tracos li,.dica,.disco h3,.casas a,.vem,.se-dica,.bk-pe>p,.rodape .micro p").forEach(function (e) { e.classList.add("cif"); oe.observe(e); });
  var oc = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { es[0].target.classList.add("virou"); oc.disconnect(); } }, { threshold: .45 }); if (K.cartas.length) oc.observe($(".baralho"));

  /* se a placa de vídeo reiniciar, o canvas some em vez de piscar branco, e volta redesenhado */
  $$("canvas").forEach(function (c) { c.addEventListener("contextlost", function () { c.style.visibility = "hidden"; }); c.addEventListener("contextrestored", function () { c.style.visibility = ""; revs.forEach(function (o) { if (o.cv === c && o.b) o.x.drawImage(o.b, 0, 0, c.width, c.height); }); }); });

  /* ---------- medidas ---------- */
  var cvC = $(".cv-calda"), cvB = $(".cv-buraco"), txt = null, dpr = 1, larg = 0, nev = $$(".nevoa").map(function (c) { return { c: c, k: +c.dataset.nevoa, s: c.closest("section") }; });
  var N = function (t) { return t.split(",").map(Number); };
  var vds = $$(".vidro canvas").map(function (c) { var o = { c: c, s: c.closest("section"), f: N(c.dataset.foco), S: N(cel() && c.dataset.cel || c.dataset.estrela), F: N(cel() && c.dataset.celLuz || c.dataset.luz), g: [0, 0, 0], x: .5, y: .5, ax: null, ay: null }; if (o.S[2]) { o.F[0] = o.S[0]; o.F[1] = o.S[1]; } img(c.dataset.foto).then(function (i) { o.img = i; if (larg) medir(1); });
    c.parentElement.addEventListener("pointermove", function (e) { var r = c.getBoundingClientRect(); o.ax = (e.clientX - r.left) / r.width; o.ay = (e.clientY - r.top) / r.height; }); c.parentElement.addEventListener("pointerleave", function () { o.ax = null; }); return o; });
  function medir(forca) {
    if (innerWidth === larg && forca !== 1 && (txt || !L)) return; var mudou = innerWidth !== larg || !txt; larg = innerWidth; // ignora a barra do navegador no celular
    medirVilao(); medirAscii(); dpr = Math.min(devicePixelRatio || 1, cel() ? 1.6 : 1.35); if (!L) return semGl();
    nev.forEach(function (n) { var e = 1; n.c.width = n.c.clientWidth / e | 0; n.c.height = n.c.clientHeight / e | 0; n.feito = false; });
    vds.forEach(function (o) { if (!o.img) return; var w = o.c.clientWidth, h = o.c.clientHeight, a = w / h, b = o.img.width / o.img.height, qw = Math.min(1, a / b), qh = Math.min(1, b / a), d = Math.min(dpr, 1500 / w); o.c.width = w * d | 0; o.c.height = h * d | 0; o.Q = [(1 - qw) * o.f[0], (1 - qh) * o.f[1], qw, qh]; o.feito = false; });
    medirBuraco(); medirFormas(); pads.forEach(medirPad);
    discos.forEach(function (o) { var w = Math.min(620, o.cv.clientWidth * dpr | 0); o.cv.width = o.cv.height = w; });
    if (!mudou) return; var dc = Math.min(dpr, 1920 / cvC.clientWidth); var lw = cvC.clientWidth * dc | 0, lh = cvC.clientHeight * dc | 0, kc = cel() ? .8 : .66; cvC.width = lw * kc; cvC.height = lh * kc; // as letras ficam em camada propria, em resolucao cheia
    if (txt) L.soltarTexto(txt); var ps = $(".partes"); ps.textContent = ""; txt = new L.Texto($(cel() ? ".fr-m svg" : ".fr-d svg"), lw, lh, cel() ? .92 : .80, cel() ? .54 : .58); txt.partes.forEach(function (c) { ps.appendChild(c); });
  }
  /* os chifres cabem inteiros em cima e o queixo fica logo acima da logo, em qualquer tela */
  function medirVilao() {
    var v = $(".vilao"), t = lgH.offsetTop, h = lgH.offsetHeight, q = t + h * (cel() ? .10 : .165), topo = cel() ? 96 : 40, k = Math.min((q - topo) / 1010, innerWidth * (cel() ? .80 : 1.06) / 1086); v.style.setProperty("--k", k.toFixed(4)); v.style.top = (q - 966 * k).toFixed(1) + "px";
  }
  /* o buraco negro roda em resolução cheia; só baixa se o aparelho não acompanhar */
  function medirBuraco() { var w = cvB.clientWidth, k = Math.min(dpr, (cel() ? 620 : 1920) / w) * qual; cvB.width = w * k | 0; cvB.height = cvB.clientHeight * k | 0; }
  /* sem placa de vídeo: as fotos entram paradas */
  function semGl() { vds.forEach(function (o) { if (!o.img) return; var c = o.c, w = c.width = c.clientWidth, h = c.height = c.clientHeight, k = Math.max(w / o.img.width, h / o.img.height); c.getContext("2d").drawImage(o.img, (w - o.img.width * k) * o.f[0], (h - o.img.height * k) * o.f[1], o.img.width * k, o.img.height * k); }); }

  /* ---------- ASCII ---------- */
  var LOGO = "MUVIUZ+*#/\\|x", al = $(".ascii-logo"), alx = al.getContext("2d", { willReadFrequently: true }), atl = {}, gl_ = {}, logoI = null;
  function atlas(s, cw, ch, cor, fundo) { var c = doc.createElement("canvas"), x = c.getContext("2d", { willReadFrequently: true }); c.width = cw * s.length; c.height = ch; if (fundo) { x.fillStyle = fundo; x.fillRect(0, 0, c.width, ch); } x.fillStyle = cor; x.font = "700 " + ch * (s === LOGO ? .86 : .96) + "px Consolas,Menlo,monospace"; x.textAlign = "center"; x.textBaseline = "middle"; s.split("").forEach(function (l, i) { x.fillText(l, (i + .5) * cw, ch * .52); }); return c; }
  function medirAscii() {
    var d = Math.min(2, devicePixelRatio || 1), W = al.clientWidth, H = al.clientHeight; if (!logoI || !W) return; var k = Math.min(W / logoI.width, H / logoI.height), lw = logoI.width * k, lh = logoI.height * k, cw = cel() ? 3 : 8, ch = cel() ? 3 : 10; al.width = W * d; al.height = H * d;
    var c = doc.createElement("canvas"), C = Math.floor(lw / cw), Ln = Math.floor(lh / ch), x; c.width = C; c.height = Ln; x = c.getContext("2d", { willReadFrequently: true }); x.imageSmoothingQuality = "high"; x.drawImage(logoI, 0, 0, C, Ln); var a = x.getImageData(0, 0, C, Ln).data, i, p = []; for (i = 0; i < C * Ln; i++) if (a[i * 4 + 3] > 60) p.push([i % C, i / C | 0, Math.random() * LOGO.length | 0, Math.random()]);
    gl_ = { p: p, cw: cw * d, ch: ch * d, ox: (W * d - C * cw * d) / 2, oy: (H * d - Ln * ch * d) / 2, d: d, a: atlas(LOGO, Math.ceil(cw * d), Math.ceil(ch * d), "#F2F1EE", "#0B0B0C"), v: ["#D3122B", "#8A1FA8", "#6822D6", "#1D4EE2"].map(function (z) { return atlas(LOGO, Math.ceil(cw * d), Math.ceil(ch * d), "#F2F1EE", z); }), C: C };
  }
  /* o vídeo borrado em movimento, no fundo do "Ao vivo" */
  var fv = $(".fundo-vivo"), fvx = fv.getContext("2d");
  function fundoVivo() { if (vid.readyState < 2) return; fvx.globalAlpha = .22; fvx.drawImage(vid, 0, 0, fv.width, fv.height); }
  function asciiLogo(T) {
    if (!gl_.p) return; var r = al.getBoundingClientRect(), mx = (m.cx - r.left) * gl_.d, my = (m.cy - r.top) * gl_.d, vem = pouco ? 1 : lim((innerHeight * .96 - r.top) / (innerHeight * (cel() ? .24 : .55))), R = 130 * gl_.d, w = gl_.a.width / LOGO.length, h = gl_.a.height; if (cel()) { mx = al.width * (.5 + .5 * Math.sin(T * .7)); my = al.height * .5; R = 60 * gl_.d; }
    alx.clearRect(0, 0, al.width, al.height); gl_.p.forEach(function (q) {
      if (q[3] > vem * 1.15) return; var X = gl_.ox + q[0] * gl_.cw, Y = gl_.oy + q[1] * gl_.ch, dx = X - mx, dy = Y - my, ds = Math.hypot(dx, dy), perto = ds < R; if (Math.random() < (perto ? .5 : .025)) q[2] = Math.random() * LOGO.length | 0; if (perto) { var f = (1 - ds / R) * (cel() ? 5 : 26) * gl_.d / (ds || 1); X += dx * f; Y += dy * f; }
      var faixa = Math.abs((q[0] + q[1] * .5) / gl_.C - ((T * .16) % 1.7 - .2)) < .13 + q[3] * .05, tom = Math.min(3, q[0] / gl_.C * 4 | 0); alx.drawImage(perto || faixa ? gl_.v[tom] : gl_.a, q[2] * w, 0, w, h, X, Y, w, h);
    });
  }
  img("assets/logo/muviuz-branca.webp").then(function (i) { if (!i) return; var c = doc.createElement("canvas"); c.width = i.width - 8; c.height = i.height - 8; c.getContext("2d", { willReadFrequently: true }).drawImage(i, -4, -4); logoI = c; if (larg) medirAscii(); });

  /* ---------- padrões dos fundos brancos ---------- */
  var pads = $$(".padrao").map(function (c) { var o = { c: c, s: c.closest("section,footer"), N: +c.dataset.nuvem, C: [[0, 0, 0], [0, 0, 0]], n: 0, m: [-9, -9], Z: [], J: [0, 0, 0, 0] };
    o.s.addEventListener("pointerdown", function (e) { var r = c.getBoundingClientRect(); o.C[o.n++ % 2] = [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.width, o.T || .01]; });
    new ResizeObserver(function () { if (larg) medirPad(o); }).observe(c); return o; });
  function medirPad(o) {
    var c = o.c, w = c.clientWidth, h = c.clientHeight, d = Math.min(devicePixelRatio || 1, cel() ? 1.6 : 1.35), r = c.getBoundingClientRect(), v = cel() ? "m" : "d"; if (!w) return;
    if (c.width !== (w * d | 0) || c.height !== (h * d | 0)) { c.width = w * d; c.height = h * d; } o.S = Math.max(2, Math.round((cel() ? c.dataset.figura ? 1.9 : 2.4 : 3) * d)); o.E = cel() ? 2.6 : 1; o.feito = false;
    var j = c.dataset.janela.split("|"); j = j[cel() ? 1 : 0]; o.J = j ? N(j) : [0, 0, 0, 0]; o.liv = c.dataset.livre ? $$(c.dataset.livre) : []; o.Z = o.liv.map(function (e) { var q = e.getBoundingClientRect(); return [(q.left - r.left) / w, (q.top - r.top) / w, q.width / w, q.height / w]; });
    if (c.dataset.figura) { var fi = v === "m" && c.dataset.cel || c.dataset.figura; o.F = c.dataset.escuro ? 2 : 1; if (o.v !== fi) { o.v = fi; img("assets/arte/fig-" + fi + ".webp").then(function (i) { o.img = i; o.gl = null; o.feito = false; }); } }
    else if (c.dataset.nome && o.v !== v) { o.v = v; img("assets/arte/pad-" + c.dataset.nome + "-" + v + ".webp").then(function (i) { o.img = i; o.gl = null; o.feito = false; }); }
  }

  /* ---------- partículas: uma forma vira a outra com a rolagem (formas.js) ---------- */
  var fo = $(".formas"), lgF = $(".fo-logo"), pt = L && { cv: $(".cv-formas"), n: cel() ? 55000 : 130000, x: 0, formas: [], lento: 0 };
  if (!pt) fo.hidden = true;
  else (function () {
    var N0 = pt.n, i; pt.sorte = new Uint8Array(N0 * 4); for (i = 0; i < N0 * 4; i++) pt.sorte[i] = Math.random() * 256;
    /* só calcula quando a página chega perto */
    var op = new IntersectionObserver(function (es) {
      if (!es[0].isIntersecting) return; op.disconnect(); var w = new Worker("formas.js"); w.onerror = function () { fo.hidden = true; };
      w.onmessage = function (e) { var d = e.data; if (d.erro) fo.hidden = true; else if (d.cenas) pt.cenas = d.cenas; else { pt.formas[d.i] = d.v; if (d.i === pt.cenas.length - 1) w.terminate(); } }; w.postMessage(N0);
    }, { rootMargin: "300% 0px" }); op.observe(fo);
  })();
  function medirFormas() { if (!pt) return; var c = pt.cv; c.width = c.clientWidth * dpr | 0; c.height = c.clientHeight * dpr | 0; }
  function mist(a, b, e) { return a.map(function (v, i) { return v + (b[i] - v) * e; }); }
  function particulas(T, dt) {
    if (!pt || !ve.get(fo)) return; var r = fo.getBoundingClientRect(), vh = innerHeight; lgF.classList.toggle("on", r.top < vh * .45); if (!pt.cenas) return; var ch = pt.cv.clientHeight, n = pt.cenas.length, al = r.top > 0 ? lim(1 - r.top / vh) : 1 + lim(-r.top / Math.max(1, r.height - vh)) * (n - 2); if (r.bottom < 0 || r.top > vh) return;
    pt.x += (al - pt.x) * (pouco || Math.abs(al - pt.x) > 2 ? 1 : .11); var i = Math.min(n - 2, Math.floor(pt.x)), A = pt.cenas[i], B = pt.cenas[i + 1], k = cel() ? 1 : 0, Z = k ? 1 : .80, e = lim((pt.x - i - .22) / .62), s = e * e * (3 - 2 * e); if (!pt.formas[i] || !pt.formas[i + 1]) return;
    function g(c) { return [c.g[0] + m.y * .13, c.g[1] + m.x * .24 + (c.bal ? Math.sin(T * .35) * c.v[1] * 2.4 : c.v[1] * T), c.g[2] + c.v[2] * T]; }
    pt.i = i; pt.j = i + 1; pt.e = e; pt.T = T; pt.ga = g(A); pt.gb = g(B); pt.ka = [A.k[k] * Z, A.som || 0, A.resp || 0, 0]; pt.kb = [B.k[k] * Z, B.som || 0, B.resp || 0, 0];
    pt.luz = mist(A.l, B.l, s).concat(0); Z *= A.k[k] + (B.k[k] - A.k[k]) * s; pt.luz[0] *= Z; pt.luz[1] *= Z; pt.luz[2] *= (k ? .6 : 1) * (1 - .55 * Math.sin(e * Math.PI)); pt.cor = mist(A.c, B.c, s); pt.cruz = mist(A.x, B.x, s); pt.cruz[0] *= 1 - .8 * Math.sin(e * Math.PI);
    pt.px = 1.9 * dpr * (cel() ? .92 : Math.max(.8, ch / 760)); pt.bri = (cel() ? .64 : .56) * Math.pow((cel() ? 55000 : 130000) / pt.n, .5); L.particulas(pt.cv, pt);
    if (dt > 34 && dt < 300) pt.lento++; else if (pt.lento > 0) pt.lento -= .5; if (pt.lento > 24 && pt.n > 45000) { pt.n = pt.n * .75 | 0; pt.lento = 0; }
  }

  /* ---------- laço ---------- */
  function prog(s) { var r = s.getBoundingClientRect(); return lim(-r.top / Math.max(1, r.height - innerHeight)); }
  var mus = $(".musica"), rast = $$(".rastro").map(function (e) { return { e: e, s: e.closest("section") }; }), vel = 0, ys = scrollY, iv = $(".iris-video"), soltas = $$("[data-p]"), taros = $$(".taro").map(function (e) { return { e: e, s: e.closest("section") }; }), sB = 0, sR = 0, sP = 0, sC = 0, olho = $(".olho"), pis = 0, ant = 0, t0 = performance.now(), q = 0;
  function laco(agora) {
    requestAnimationFrame(laco); if (doc.hidden) return; q++;
    var T = pouco ? 4 : (agora - t0) / 1000, vh = innerHeight, r, a; m.x += (m.tx - m.x) * .07; m.y += (m.ty - m.y) * .07;
    if (scrollY < vh * 1.1) { rel.style.setProperty("--cob", (lim(scrollY / 240) * .3).toFixed(3)); // a logo sobe à frente do bloco que cobre a abertura
      var sy = pouco ? 0 : scrollY; lgH.style.transform = "translate(" + (cel() ? "0" : "-50%") + "," + (-sy * .94).toFixed(1) + "px)"; a = lim(1 - scrollY / (vh * .28)); btH.style.opacity = a; peH.style.opacity = a; btH.style.visibility = a ? "" : "hidden";
    }
    if (ve.get(pre)) { a = pouco ? 1 : lim((prog(pre) - .05) / .45); sP += (a - sP) * (pouco ? 1 : .16); a = sP * sP * (3 - 2 * sP); pre.style.setProperty("--a", a.toFixed(4)); pre.style.setProperty("--b", lim(a * 2.5 - 1.5).toFixed(3)); a = pouco ? 1 : lim((prog(pre) - .46) / .34); sC += (a - sC) * (pouco ? 1 : .16); a = 1 - Math.pow(1 - sC, 3); pre.style.setProperty("--c", a.toFixed(4)); }
    bm.classList.toggle("fica", scrollY > vh * .5 || cel() && scrollY > 80);
    if (!pouco) {
      if (q % 2 === 0) nvs.forEach(function (o, i) { if (!ve.get(o.s) || o.s === hero && scrollY > vh) return; var c = o.s === hero ? scrollY / vh : (o.s.getBoundingClientRect().top + o.s.offsetHeight / 2 - vh / 2) / vh, d = i % 2 ? -1 : 1; o.e.style.transform = "translate3d(" + (d * (Math.sin(T * .09 + i * 1.9) * 2.6 + (o.s === hero ? c * 16 : c * 5)) + m.x * (i % 3 + 1) * -.5).toFixed(3) + "%," + (Math.sin(T * .13 + i) * 1.2 + m.y * -.6).toFixed(3) + "%,0)" + (o.e.dataset.esp ? " scaleX(-1)" : ""); });
      if (q % 2) olhar(T);
      vel += (lim(Math.abs(scrollY - ys) / 60) - vel) * .12; ys = scrollY; rast.forEach(function (o) { if (ve.get(o.s)) { o.e.style.setProperty("--v0", vel.toFixed(3)); } });
      soltas.forEach(function (s) { if (!ve.get(s.parentElement)) return; var r = s.parentElement.getBoundingClientRect(), c = (r.top + r.height / 2 - vh / 2) / vh, p = +s.dataset.p; s.style.transform = "translate(" + (m.x * p * -.35).toFixed(1) + "px," + (c * p * 1.6 + m.y * p * -.25).toFixed(1) + "px) rotate(" + (c * p * .12).toFixed(1) + "deg)"; });
      taros.forEach(function (o) { if (ve.get(o.s)) { o.e.style.setProperty("--ry", (m.x * 13).toFixed(1) + "deg"); o.e.style.setProperty("--rx", (-m.y * 9).toFixed(1) + "deg"); } });
      revs.forEach(function (o, i) { if (q % 2) return; r = o.cv.getBoundingClientRect(); if (r.bottom > 0 && r.top < vh) revelar(o, T, i); });
    }
    if (ve.get(mus)) { a = lim(-mus.getBoundingClientRect().top / (vh * .7)); mus.style.setProperty("--oc", (1 - .62 * a).toFixed(3)); }
    if (ve.get(red) && (q % 5 === 0 && !pouco || q < 3 || pouco && q % 60 === 0)) tvs.forEach(function (o, i) { tv(o, T, i); });
    if (ve.get(rod) && (q % 3 === 0 && !pouco || pouco && q % 60 === 0)) asciiLogo(T);
    var DB = 11.5, e = 0;
    if (ve.get(vivo)) {
      var pv = prog(vivo); sB += (pv - sB) * (pouco ? 1 : .14); e = lim((sB - .12) / .55); e = e * e * (3 - 2 * e); DB = 11.5 - 8.3 * lim(e * 1.35); var r0 = innerHeight * .5 * 1.6 * 2.6 / Math.sqrt(DB * DB - 6.75) * .9, dg = Math.hypot(iv.clientWidth, iv.clientHeight) / 2 + 4;
      iv.style.setProperty("--r", (r0 + (dg - r0) * lim(e * 1.6 - .6)).toFixed(1) + "px"); iv.style.setProperty("--ro", lim(e * 4 - 1).toFixed(3)); cvB.style.opacity = (1 - lim(e * 2.4 - 1.4)).toFixed(3); fv.style.opacity = (.8 * lim(e * 2 - 1)).toFixed(2);
      if (q % 4 === 0 && e > .3) fundoVivo(); a = lim(e * 2.6); tiV.style.opacity = 1 - a; tiV.style.transform = "translate(-50%,-50%) scale(" + (1 - .55 * a * a).toFixed(3) + ")"; bs.classList.toggle("on", e > .55);
      if (e < .5 && agora - ant > 42 && agora - ant < 400) lento++; else if (lento > 0) lento -= .5; if (lento > 25 && qual > .5) { qual *= .8; lento = 0; medirBuraco(); }
    }
    var dt = agora - ant; ant = agora; L = window.LUZ; if (!L || !txt) return; particulas(T, dt);
    vds.forEach(function (o, i) {
      if (!o.img || !o.Q || !ve.get(o.s) || o.feito && (pouco || q % 2 !== i % 2)) return; r = o.c.getBoundingClientRect(); if (r.bottom < 0 || r.top > vh) return; o.feito = true;
      var c = (r.top + r.height / 2 - vh / 2) / vh, on = o.ax !== null; o.x += ((on ? o.ax : .5) - o.x) * .07; o.y += ((on ? o.ay : .5) - o.y) * .07;
      o.g = [(o.y - .5) * .9 + c * .5 + .16 * Math.sin(T * .37), (o.x - .5) * 1.3 + .38 * Math.sin(T * .31 + i), .10 + .06 * Math.sin(T * .23) + c * .25]; o.T = T; L.vidro(o.c, o);
    });
    nev.forEach(function (n, i) { if (!ve.get(n.s) || n.feito && (pouco || q % 2 !== i % 2)) return; n.feito = true; L.nevoa(n.c, n.k, T, [.5 + m.x * .5, .5 + m.y * .5]); });
pads.forEach(function (o, i) {
      if (!ve.get(o.s) || !o.S || o.feito && (pouco || q % 4 !== i % 4)) return; r = o.c.getBoundingClientRect(); if (r.bottom < 0 || r.top > vh) return; o.feito = true; o.T = T + .01; e = o.c.height / r.height; o.y0 = Math.max(0, Math.floor((-r.top - 140) * e)); o.h = Math.min(o.c.height, Math.ceil((vh - r.top + 140) * e)) - o.y0; if (o.h < 1) return; if (o.s === pre) o.Z = sP > .5 ? o.liv.map(function (x) { var y = x.getBoundingClientRect(); return [(y.left - r.left) / r.width, (y.top - r.top) / r.width, y.width / r.width, y.height / r.width]; }) : [];
      o.m = cel() ? [.5 + .4 * Math.sin(T * .5), (vh * (.5 + .3 * Math.sin(T * .37)) - r.top) / r.width] : [(m.cx - r.left) / r.width, (m.cy - r.top) / r.width]; L.padrao(o.c, o);
    });
    if (ve.get(rit) && (q % 2 === 0 || pouco)) {
      a = pouco ? 1 : lim((prog(rit) - .04) / .74); sR += (a - sR) * .22; e = lim((sR - .04) / .56); e = e * e * (3 - 2 * e); // as linhas se afastam e o olho abre
      a = [cel() ? 0 : .075 * e, (cel() ? .165 : .17) * e]; L.calda(cvC, txt, sR, T, [.5 + m.x * .5, .5 + m.y * .5], a); txt.partes.forEach(function (c, i) { var s = i ? 100 : -100; c.style.transform = "translate(" + (a[0] * s).toFixed(3) + "%," + (a[1] * s).toFixed(3) + "%)"; });
      var ps = T % 4.6; pis = Math.max(1 - lim(e * 1.5 - .4), ps < .26 ? Math.sin(ps / .26 * Math.PI) : 0); olho.style.setProperty("--o", lim(e * 1.15 - .1).toFixed(3)); olho.style.setProperty("--p", pis.toFixed(3));
      olho.style.setProperty("--ix", (cel() ? Math.sin(T * .8) : m.x).toFixed(3)); olho.style.setProperty("--iy", (cel() ? .5 * Math.sin(T * .53) : m.y).toFixed(3));
    }
    if (ve.get(vivo) && cvB.style.opacity !== "0.000" && q % 2 === 0) L.buraco(cvB, { T: T, D: DB, G: 1, m: [m.x + .25 * Math.sin(T * .23), m.y * .8 + .35 * Math.sin(T * .31)] });
    if (ve.get(mus)) discos.forEach(function (o, i) {
      if (i % 2 !== q % 2 && !pouco) return; var r = o.cv.getBoundingClientRect(); if (r.bottom < -40 || r.top > vh + 40) return;
      var ch = pouco ? 1 : lim((vh * 1.05 - r.top) / (vh * .62)); ch = 1 - Math.pow(1 - ch, 3); o.v += ((o.el.classList.contains("toca") ? 3.2 : .4) - o.v) * .04; o.a -= pouco ? 0 : o.v * .035;
      o.x += (o.hy * .42 - o.x) * .12; o.y += (o.hx * .5 - o.y) * .12; var pos = (r.top + r.height / 2 - vh / 2) / vh;
      L.disco(o.cv, o.d.cd, T, [-.12 + o.x + pos * .2, (1 - ch) * 1.2 + o.y, o.a], [m.x * .6 + pos * 1.2 + T * .06, m.y * .5 + pos]);
    });
  }

  /* ---------- entrada: a ilusão trinca com o carregamento e se quebra ---------- */
  $$(".hero h1 path").forEach(function (p, i) { p.style.setProperty("--i", i); });
  function pronto() { doc.body.classList.add("pronto"); }
  (function () {
    var e = $(".entrada"); if (pouco || location.hash.length > 1 || scrollY > innerHeight * .5) { e.remove(); return pronto(); }
    doc.body.classList.add("preso-entrada"); var il = window.ILUSAO({ onQuebra: function () { doc.body.classList.remove("preso-entrada"); setTimeout(pronto, 550); }, onFim: function () { } });
    var lista = ["assets/fotos/anjo.webp", "assets/fotos/vilao-diabo.webp", "assets/arte/diabo-chifres.webp", "assets/arte/diabo-asa-e.webp", "assets/arte/diabo-asa-d.webp"], n = 0;
    lista.forEach(function (u) { img(u).then(function () { n++; il.carga(n / lista.length); }); }); setTimeout(function () { il.carga(1); }, 9000);
  })();
  function comeca() { medir(); versos(); requestAnimationFrame(laco); }
  if (doc.readyState === "complete") comeca(); else addEventListener("load", comeca);
  addEventListener("luz-nova", function () { L = window.LUZ; txt = null; larg = 0; medir(); });
  var tr; addEventListener("resize", function () { clearTimeout(tr); tr = setTimeout(medir, 160); });
})();
