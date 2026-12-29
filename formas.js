/* Müviuz · as formas do bloco de partículas. Cada uma devolve posições (x, y, z), cor (clarão; os pontos são todos brancos), e brilho.
   Corpo e mão vêm de assets/formas (modelos próprios, fonte/formas.py); o resto é conta. */
/* Roda num Worker: a página não trava enquanto as formas são calculadas. */
function FORMAS(N, arq) {
  "use strict";
  var PI = Math.PI, sem = 9, R = function () { sem = sem + 0x6D2B79F5 | 0; var t = Math.imul(sem ^ sem >>> 15, 1 | sem); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  var Ga = function () { return Math.sqrt(-2 * Math.log(R() + 1e-9)) * Math.cos(6.2832 * R()); };
  /* f recebe a sorte de cada ponto e escreve em o; a poeira só existe na abertura e nas trocas, a forma pronta fica limpa */
  function forma(f, po) {
    var v = new Int16Array(N * 4), o = [0, 0, 0, 0, 1], i, k, pas = 7919, lim = function (x) { return Math.max(-2, Math.min(2, x)) * 16000; };
    for (i = 0; i < N; i++) {
      k = ((i * pas) % N) * 4; o[2] = 0; o[3] = 0; o[4] = 1;
      if (po) poeira(o); else f(o, R());
      v[k] = lim(o[0]); v[k + 1] = lim(o[1]); v[k + 2] = lim(o[2]); v[k + 3] = 0 + Math.max(0, Math.min(1, o[4])) * 7000;
    } return v;
  }
  function poeira(o) { o[0] = (R() - .5) * 4; o[1] = (R() - .5) * 2.7; o[2] = (R() - .5) * 2.6; o[3] = R() < .16 ? 1 : R() < .12 ? 3 : 0; o[4] = .15 + .55 * R() * R(); }
  function linha(o, x0, y0, x1, y1, esp) { var t = R(); o[0] = x0 + (x1 - x0) * t + Ga() * esp; o[1] = y0 + (y1 - y0) * t + Ga() * esp; return t; }
  function roda(o, cx, cy, r, esp) { var a = R() * 2 * PI, q = r + Ga() * esp; o[0] = cx + Math.cos(a) * q; o[1] = cy + Math.sin(a) * q; return a; }
  /* olho amendoado: pálpebras, íris de fibras, anéis do olho grego e pupila vazia */
  function olho(o, cx, cy, l, cor) {
    var h = l * .52, u = R(), x, y, a, r, ab = function (x) { return h * Math.pow(Math.max(0, 1 - x * x), .8); };
    if (u < .40) { x = Math.cos(R() * PI); y = ab(x) * (R() < .5 ? 1 : -1); r = 1 + (R() < .3 ? .13 : 0) + Ga() * .008; o[0] = cx + x * l * r; o[1] = cy + y * r + Ga() * .002; o[4] = .95; return; }
    do { a = R() * 2 * PI; r = u < .55 ? .47 + Ga() * .008 : u < .66 ? .185 + Ga() * .008 : .20 + .27 * R(); if (u >= .66) a = (Math.round(a * 14) + Ga() * .22) / 14; x = Math.cos(a) * r; y = Math.sin(a) * r * l; } while (Math.abs(y) > ab(x));
    o[0] = cx + x * l; o[1] = cy + y; o[4] = u < .66 ? 1 : .22 + .5 * R();
  }
  var arcos = null;
  var F = {
    poeira: function () { return forma(poeira, 1); },
    galaxia: function () { return forma(function (o, u) {
      if (u < .10) { var a = roda(o, 0, 0, .115, .006); o[4] = 1; return a; }
      var r = .13 + Math.pow(R(), 1.5) * 1.75, b = (R() < .5 ? 0 : PI) + (R() < .25 ? PI / 2 : 0), an = Math.log(r + .05) * 2.5 + b + Ga() * (.10 + .20 * r); o[0] = Math.cos(an) * r; o[1] = Math.sin(an) * r; o[2] = Ga() * .035 * (1.5 - r * .5);
      o[3] = r > .5 && R() < .38 ? (R() < .55 ? 1 : 3) : 0; o[4] = .95 - r * .36;
    }); },
    /* buraco de minhoca: duas malhas ligadas por uma garganta */
    minhoca: function () { return forma(function (o, u) {
      var t = u < .52 ? Math.round(R() * 26) / 26 : R(), a = u < .52 ? R() * 2 * PI : Math.round(R() * 32) / 32 * 2 * PI, x, r, s; if (u > .93) { t = R(); a = R() * 2 * PI; }
      if (t < .3) { x = t / .3 * .42; r = .17 + .015 * t; } else { s = (t - .3) / .7; x = .42 + .40 * (1 - Math.exp(-s * 4.2)); r = .175 + Math.pow(s, 1.45) * .98; }
      var d = R() < .5 ? -1 : 1; o[0] = x * d + Ga() * .0025; o[1] = Math.sin(a) * r + Ga() * .0025; o[2] = Math.cos(a) * r; o[3] = t < .34 ? (R() < .5 ? 3 : 1) : R() < .13 ? 1 : 0; o[4] = t < .34 ? 1 : .92 - .5 * (t - .3);
    }); },
    olho: function () { return forma(function (o, u) {
      if (u < .34) return olho(o, 0, 0, .60, 1);
      var k = R() * 120 | 0, a = k / 120 * 2 * PI, h = Math.abs(Math.sin(k * 91.7)) % 1, c = Math.cos(a), s = Math.sin(a), b = 1 / Math.sqrt(c * c / .53 + s * s / .155), t = Math.pow(R(), 1.35), r = b + .05 + t * (.45 + .90 * h);
      if (Math.sin(r * 34 + k * 5) > .82 && r > .9) r += .05; a += Math.sin(r * 21 + k * 2.4) * .010 / r; o[0] = Math.cos(a) * r; o[1] = Math.sin(a) * r; o[2] = -t * .5; o[3] = t > .45 && R() < .5 ? 1 : t > .7 && R() < .3 ? 3 : 0; o[4] = 1 - t * .5;
    }); },
    maos: function () { var d = arq.mao, n = d.length / 4; return forma(function (o, u) {
      var e = R() < .5 ? -1 : 1;
      if (u < .70) { var i = (R() * n | 0) * 4, k = .98 / 16000; o[0] = e * (.66 - d[i] * k) + Ga() * .0015; o[1] = d[i + 1] * k - .27 + Ga() * .0015; o[2] = d[i + 2] * k; o[4] = Math.pow(d[i + 3] / 16000, 1.25); if (o[1] < -.62) o[4] *= lim01((o[1] + .87) * 4); if (R() < .10) o[3] = 1; return; }
      if (u < .83) { olho(o, e * .652, -.262, .128, 1); o[2] = .07; return; }
      if (u < .90) { var r = Math.sqrt(R()) * .15; if (R() < .5) r = .15 + Ga() * .003; var b = R() * 2 * PI; o[0] = Math.cos(b) * r; o[1] = .60 + Math.sin(b) * r; o[4] = r > .14 ? 1 : .35; return; }
      var q = R() * 40 | 0, a = q / 40 * 2 * PI, t = Math.pow(R(), 1.2), L = q % 2 ? .20 : .40; a += (R() - .5) * .07 * (1 - t); o[0] = Math.cos(a) * (.185 + t * L); o[1] = .60 + Math.sin(a) * (.185 + t * L); o[4] = 1 - t * .6;
    }); },
    /* corpo suspenso dentro do próprio campo magnético */
    corpo: function () { var d = arq.corpo, n = d.length / 4; return forma(function (o, u) {
      if (u < .42) { var i = (R() * n | 0) * 4, k = .80 / 16000; o[0] = d[i] * k + Ga() * .0012; o[1] = d[i + 1] * k + Ga() * .0012; o[2] = d[i + 2] * k; o[4] = Math.pow(d[i + 3] / 16000, .9) * 1.1; return; }
      if (u < .54) { var a = R() * 2 * PI, r = .15 + Ga() * .004; o[0] = Math.cos(a) * r; o[1] = .88 + Math.sin(a) * r * .22; o[2] = Math.sin(a) * r; o[4] = 1; return; }
      if (u < .60) { a = R() * 2 * PI; r = [.12, .24, .40, .60][R() * 4 | 0] + Ga() * .006; o[0] = Math.cos(a) * r; o[2] = Math.sin(a) * r; o[1] = -.93; o[3] = 1; o[4] = .9 - r; return; }
      var j = Math.pow(R(), .85) * 6 | 0, L = [.42, .68, .98, 1.32, 1.70, 2.10][j], f = (R() * 14 | 0) / 14 * 2 * PI + j * .22, th = R() * PI, s = Math.sin(th), q = L * s * s * (1 + Math.sin(th * 23 + f * 9) * .006); o[0] = q * s * Math.cos(f); o[1] = q * Math.cos(th) * 1.18; o[2] = q * s * Math.sin(f) * .8; o[3] = R() < .20 + j * .07 ? (j % 2 ? 1 : 3) : 0; o[4] = 1 - j * .08;
    }); },
    /* meditando dentro das duas metades da esfera */
    medita: function () { var d = arq.medita, n = d.length / 4; return forma(function (o, u) {
      if (u < .52) { var i = (R() * n | 0) * 4, k = .90 / 16000; o[0] = d[i] * k + Ga() * .0012; o[1] = d[i + 1] * k - .46 + Ga() * .0012; o[2] = d[i + 2] * k - .08; o[4] = Math.pow(d[i + 3] / 16000, .9) * 1.15; return; }
      var c = R() < .5 ? -1 : 1, a, t, r, y; if (u < .60) { a = (R() * 18 | 0) / 18 * 2 * PI; t = R(); y = .98 - t * .42; r = .035 + .15 * Math.pow(1 - t, 2.2); if (R() < .4) { a = R() * 2 * PI; y = .98 - Math.round(t * 7) / 7 * .42; r = .035 + .15 * Math.pow(1 - Math.round(t * 7) / 7, 2.2); } o[4] = .7; }
      else { if (R() < .56) { a = (R() * 30 | 0) / 30 * 2 * PI; t = .19 + R() * 1.33; } else { a = R() * 2 * PI; t = .19 + (R() * 11 | 0) / 10 * 1.33; } r = Math.sin(t); y = Math.cos(t); o[4] = .58; }
      o[0] = Math.cos(a) * r; o[1] = c * y; o[2] = Math.sin(a) * r;
    }); },
    /* a luz que sai do olho, de perfil */
    perfil: function () { var d = arq.perfil, n = d.length / 4; return forma(function (o, u) {
      var X = -.42, Y = .10, ex = X + .335, ey = Y + .045, a, t;
      if (u < .44) { var i = (R() * n | 0) * 4, k = 1 / 16000; o[0] = d[i] * k + X; o[1] = d[i + 1] * k + Y; o[2] = d[i + 2] * k; o[4] = Math.pow(d[i + 3] / 16000, 1.1) * 1.1 * lim01((d[i + 1] * k + .84) * 3); return; }
      if (u < .50) { t = R(); t = linha(o, -2, ey, ex, ey, .0022); o[4] = .15 + .75 * t; return; }
      if (u < .55) { a = R() * 2 * PI; t = Math.abs(Ga()) * .045; o[0] = ex + Math.cos(a) * t; o[1] = ey + Math.sin(a) * t; return; }
      if (u < .63) { a = PI * (.42 + R() * .85); t = 1.07 + (R() * 9 | 0) * .042; o[0] = X - .07 + Math.cos(a) * .395 * t; o[1] = Y + .20 + Math.sin(a) * .345 * t; o[4] = 1.5 - t; return; }
      var q = R() * 46 | 0, h = Math.abs(Math.sin(q * 57.3)); a = -1.06 + q / 45 * 2.16; t = .05 + Math.pow(R(), 1.1) * (1.5 + .7 * h); if (Math.sin(t * 23 + q * 3) > .93 && t > .8) t -= .06; a += Math.sin(t * 19 + q * 2.1) * .007 / (t + .2); o[0] = ex + Math.cos(a) * t; o[1] = ey + Math.sin(a) * t; o[2] = (h - .5) * t * .5; o[4] = 1 - t * .30;
    }); },
    /* o primeiro toque */
    toque: function () { var d = arq.toque, n = d.length / 4, p = 0, i, k = 1.22 / 16000; for (i = 0; i < n; i++) if (d[i * 4] > d[p * 4]) p = i; var px = d[p * 4] * k, py = d[p * 4 + 1] * k, cy = .16; return forma(function (o, u) {
      if (u < .74) { var i = (R() * n | 0) * 4; if (d[i] * k - px < -.95) i = (R() * n | 0) * 4; var e = R() < .5 ? -1 : 1, x = d[i] * k - px; o[0] = e * (x - .035) ; o[1] = d[i + 1] * k - py + cy - (e > 0 ? 0 : .012); o[2] = d[i + 2] * k; o[4] = Math.pow(d[i + 3] / 16000, .85) * 1.25 * lim01((x + 1.95) * 2); return; }
      if (u < .79) { o[0] = Ga() * .0035; var t = Ga() * .42; o[1] = cy + t; o[4] = 1 - Math.abs(t) * .7; return; }
      var q = R() * 84 | 0, a = q < 58 ? -.12 + q / 57 * (PI + .24) : PI * 1.5 + ((q - 58) / 25 - .5) * 1.0, h = Math.abs(Math.sin(q * 33.7)), t2 = Math.pow(R(), 1.15); a += Ga() * .003; t = .055 + t2 * (.26 + .42 * h); if (Math.sin(t * 60 + q) > .75) t += .012; o[0] = Math.cos(a) * t; o[1] = cy + Math.sin(a) * t; o[2] = -.12; o[4] = 1 - t2 * .6;
    }); },
    /* triângulo de luz: ondas que saem da base, facho, olho e anel vermelho em cima */
    triangulo: function () { var y0 = -.50; return forma(function (o, u) {
      if (u < .13) { var l = R() * 3 | 0; if (l === 0) linha(o, 0, .60, -.86, -.80, .003); else if (l === 1) linha(o, 0, .60, .86, -.80, .003); else linha(o, -.86, -.80, .86, -.80, .003); return; }
      if (u < .19) { var t = linha(o, 0, .60, 0, y0, .005); o[4] = 1; return t; }
      if (u < .27) { t = Math.abs(Ga()) * .55; o[0] = t * (R() < .5 ? -1 : 1); o[1] = y0 + Ga() * .008 / (1 + t); o[3] = t > .5 && R() < .6 ? 1 : 0; o[4] = 1 - t * .45; return; }
      if (u < .33) { olho(o, 0, .77, .095, 1); return; }
      if (u < .36) { roda(o, 0, .97, .045, .003); o[4] = .8; return; }
      if (u < .50) { t = Math.pow(R(), .6); y = .60 - t * .55; o[0] = (R() - .5) * 2 * (.60 - y) * .612; o[1] = y; o[4] = .75 * (1 - t); return; }
      var x, y, r, a, z = 0; do { r = (1 + (R() * 30 | 0)) * .037; a = R() * 2 * PI; x = Math.cos(a) * r; y = y0 + Math.sin(a) * r + Math.sin(a * 60) * .0018; } while ((y < -.80 || Math.abs(x) > (.60 - y) * .612) && z++ < 40); if (z > 39) { x = 0; y = y0; }
      o[0] = x + Ga() * .0018; o[1] = y + Ga() * .0018; o[2] = -r * .25; o[3] = R() < .42 ? 1 : 0; o[4] = .92 - r * .42;
    }); },
    /* espiral áurea, com os quadrados de Fibonacci */
    espiral: function () {
      if (!arcos) { arcos = []; var x = -1.17, y = -.7231, w = 2.34, h = 1.4462, i, s; for (i = 0; i < 11; i++) { s = Math.min(w, h); if (i % 4 === 0) { arcos.push([x, y, s, x + s, y, PI, PI / 2]); x += s; w -= s; } else if (i % 4 === 1) { arcos.push([x, y + h - s, s, x, y + h - s, PI / 2, 0]); h -= s; } else if (i % 4 === 2) { arcos.push([x + w - s, y, s, x + w - s, y + h, 0, -PI / 2]); w -= s; } else { arcos.push([x, y, s, x + w, y + s, -PI / 2, -PI]); y += s; h -= s; } } arcos.p = [x + w / 2, y + h / 2]; }
      return forma(function (o, u) {
        var i, q, t, a, r, dx = 0, dy = .02;
        if (u < .52) { i = Math.min(10, Math.floor(-Math.log(1 - R() * .985) / .55)); q = arcos[i]; t = R(); a = q[5] + (q[6] - q[5]) * t; r = q[2] * (1 + Ga() * .010 + (R() < .35 ? Ga() * .035 : 0)); o[0] = q[3] + Math.cos(a) * r + dx; o[1] = q[4] + Math.sin(a) * r + dy; o[2] = .12; o[4] = 1; if (R() < .2) o[3] = 3; return; }
        if (u < .72) { i = Math.min(8, Math.floor(-Math.log(1 - R() * .985) / .5)); q = arcos[i]; var l = R() * 4 | 0, X = q[0] + dx, Y = q[1] + dy, S = q[2]; if (l === 0) linha(o, X, Y, X + S, Y, .0012); else if (l === 1) linha(o, X, Y + S, X + S, Y + S, .0012); else if (l === 2) linha(o, X, Y, X, Y + S, .0012); else linha(o, X + S, Y, X + S, Y + S, .0012); o[2] = .12; o[4] = .5; return; }
        /* ecos da espiral, como a água que a baleia deixa */
        i = Math.min(7, Math.floor(-Math.log(1 - R() * .985) / .55)); q = arcos[i]; t = R(); a = q[5] + (q[6] - q[5]) * t; var ec = 1 + (R() * 5 | 0); r = q[2] * (1 - ec * .055); o[0] = q[3] + Math.cos(a) * r + dx; o[1] = q[4] + Math.sin(a) * r + dy; o[2] = .12 - ec * .05; o[4] = .62 - ec * .09;
      });
    },
    /* flor da vida dentro da esfera */
    geometria: function () { var c = [], i, j, r = .29; for (i = -2; i <= 2; i++) for (j = -2; j <= 2; j++) if (Math.abs(i + j) <= 2) c.push([(i + j / 2) * r, j * r * .8660254]); return forma(function (o, u) {
      if (u < .50) { var q = c[R() * 19 | 0]; roda(o, q[0], q[1], r, .0018); o[4] = .95; return; }
      if (u < .60) { roda(o, 0, 0, R() < .5 ? .885 : .925, .002); return; }
      if (u < .70) { q = c[R() * 19 | 0]; var p = c[R() * 19 | 0]; linha(o, q[0], q[1], p[0], p[1], .001); o[3] = R() < .5 ? 1 : 3; o[4] = .55; return; }
      if (u < .74) { q = c[R() * 19 | 0]; roda(o, q[0], q[1], .022 * Math.sqrt(R()), .001); return; }
      var a, b; if (R() < .5) { a = (R() * 12 | 0) / 12 * PI; b = R() * 2 * PI; o[0] = Math.sin(b) * Math.cos(a); o[1] = Math.cos(b); o[2] = Math.sin(b) * Math.sin(a); } else { a = ((R() * 9 | 0) + 1) / 10 * PI; b = R() * 2 * PI; o[0] = Math.sin(a) * Math.cos(b); o[1] = Math.cos(a); o[2] = Math.sin(a) * Math.sin(b); }
      o[0] *= 1.06; o[1] *= 1.06; o[2] *= 1.06; o[3] = R() < .5 ? 1 : 0; o[4] = .5;
    }); },
    /* onda de som que vira sinal digital à direita */
    onda: function () { return forma(function (o, u) {
      var x = (R() - .5) * 4, dig, q, A; if (u < .06) { o[0] = x; o[1] = Ga() * .003; o[4] = .9; return; }
      dig = lim01((x - .25) / 1.1); q = R() < dig ? .055 : .018; x = Math.round(x / q) * q; A = .08 + .54 * Math.pow(Math.abs(Math.sin(x * 1.9 + .6) * Math.cos(x * .8)), 1.25) + .16 * Math.abs(Math.sin(x * 23.7) * Math.sin(x * 61.3)); A *= Math.exp(-x * x * .10);
      var y = Ga() * .46 * A; if (R() < .22) y *= 1.7; if (q > .05) { var g = Math.round(y / .055); if ((Math.sin(g * 127.1 + x * 311.7) * 43758.5) % 1 > .45) g = 0; y = g * .055 + (R() - .5) * .036; x += (R() - .5) * .036; }
      o[0] = x; o[1] = y; o[2] = Ga() * .05; o[4] = .95 - Math.abs(y) * .5;
    }); }
  };
  function lim01(v) { return Math.max(0, Math.min(1, v)); }
  /* giro parado, quanto o giro acompanha o tempo, escala no computador e no celular, som, respira, sobe, clarão (x, y, força, cor), raios */
  F.cena = [
    { f: "poeira", g: [0, 0, 0], v: [0, 0, 0], k: [1, .6], l: [0, 0, 0], c: [.42, .42, .48], x: [0, 1, 1] },
    { f: "galaxia", g: [-1.12, 0, .22], v: [0, 0, -.16], k: [1, .62], l: [0, 0, .40], c: [.42, .42, .48], x: [.25, .8, 9] },
    { f: "minhoca", g: [.16, .72, 0], v: [0, 0, 0], k: [.76, .56], l: [0, 0, .22], c: [.42, .42, .48], x: [0, 1, 1] },
    { f: "olho", g: [0, 0, 0], v: [0, 0, 0], k: [1, .62], resp: 1, l: [0, 0, .25], c: [.42, .42, .48], x: [.30, .9, 3.5] },
    { f: "maos", g: [0, 0, 0], v: [0, 0, 0], k: [1, .50], l: [0, .60, .60], c: [.42, .42, .48], x: [.5, 1.6, 2] },
    { f: "perfil", g: [0, 0, 0], v: [0, 0, 0], k: [1, .50], l: [-.085, .145, .55], c: [.42, .42, .48], x: [.5, .7, 5] },
    { f: "medita", g: [0, 0, 0], v: [0, .12, 0], k: [.96, .50], bal: 1, l: [0, .30, .28], c: [.42, .42, .48], x: [.18, 3, 1.4] },
    { f: "triangulo", g: [0, 0, 0], v: [0, 0, 0], k: [1, .56], l: [0, -.50, .60], c: [.42, .42, .48], x: [.8, .9, 2.2] },
    { f: "corpo", g: [0, 0, 0], v: [0, .10, 0], k: [1, .72], bal: 1, l: [0, .30, .30], c: [.42, .42, .48], x: [.35, 2.4, 1.3] },
    { f: "espiral", g: [0, 0, 0], v: [0, 0, 0], k: [1, .33], resp: 1, l: [.675, -.02, .16], c: [.42, .42, .48], x: [0, 1, 1] },
    { f: "geometria", g: [.10, 0, 0], v: [0, .22, 0], k: [.94, .50], bal: 1, l: [0, 0, .16], c: [.42, .42, .48], x: [0, 1, 1] },
    { f: "toque", g: [0, 0, 0], v: [0, 0, 0], k: [1.06, .46], l: [0, .16, .62], c: [.42, .42, .48], x: [.55, 3, .9] },
    { f: "onda", g: [0, 0, 0], v: [0, 0, 0], k: [1.27, .66], som: 1, l: [0, 0, .20], c: [.42, .42, .48], x: [.55, .45, 6] }
  ];
  return F;
}
onmessage = function (e) {
  function bin(n) { return fetch("assets/formas/" + n + ".bin").then(function (r) { if (!r.ok) throw 0; return r.arrayBuffer(); }).then(function (b) { return new Int16Array(b); }); }
  Promise.all(["corpo", "mao", "medita", "perfil", "toque"].map(bin)).then(function (a) {
    var F = FORMAS(e.data, { corpo: a[0], mao: a[1], medita: a[2], perfil: a[3], toque: a[4] }); postMessage({ cenas: F.cena });
    F.cena.forEach(function (c, i) { var v = F[c.f](); postMessage({ i: i, v: v }, [v.buffer]); });
  }).catch(function () { postMessage({ erro: 1 }); });
};
