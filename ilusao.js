/* Müviuz · abertura: o anjo em dithering é a ilusão. O vidro trinca conforme a página carrega, os cacos caem e o vilão aparece.
   Uso: ILUSAO({ onQuebra, onFim }) devolve { carga(0..1) }. Tem o próprio WebGL e se desfaz no fim. */
window.ILUSAO = function (op) {
  "use strict";
  var cx = document.querySelector(".entrada"), cv = cx.querySelector("canvas"), num = cx.querySelector(".conta"), gl = cv.getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: true, depth: true });
  var alvo = 0, p = 0, t0 = 0, tq = 0, morto = false, pronta = false, mx = .5, my = .5, W, H, dpr, N = 0;
  function fim() { if (morto) return; morto = true; if (gl) { var x = gl.getExtension("WEBGL_lose_context"); if (x) x.loseContext(); } cx.remove(); op.onFim(); }
  if (!gl) { op.onQuebra(); fim(); return { carga: function () { } }; }
  gl.getExtension("OES_standard_derivatives");
  var im = new Image(), vs = "attribute vec2 a,c;attribute vec4 s;attribute float b;uniform vec2 R;uniform float Q;uniform float P;varying vec2 v,u;varying float d,l,z,k;varying vec4 q;" +
    "mat3 gira(vec3 e,float g){e=normalize(e);float n=sin(g),o=cos(g),i=1.-o;return mat3(i*e.x*e.x+o,i*e.x*e.y-e.z*n,i*e.z*e.x+e.y*n,i*e.x*e.y+e.z*n,i*e.y*e.y+o,i*e.y*e.z-e.x*n,i*e.z*e.x-e.y*n,i*e.y*e.z+e.x*n,i*e.z*e.z+o);}" +
    // s: x,y,z sorteios; w: distância do impacto (0..1)
    "void main(){v=a;q=s;d=b;float t=max(0.,Q-s.w*.62-s.x*.42);vec2 fora=normalize(c-I+.001);float m=min(R.x,R.y);vec3 o=vec3(a-c,0.);float solto=smoothstep(0.,.10,Q-s.w*.25)*(1.-step(.0001,t));" +
    "o=gira(vec3(s.y-.5,s.z-.5,(s.x-.5)*.7),t*(2.2+s.z*4.2)+solto*.05*(s.y-.5))*o;vec3 g=vec3(c+fora*t*m*(.10+.30*s.y)*exp(-s.w),t*m*(.55*s.z-.05));g.y+=t*t*m*(1.15+.7*s.y)-t*m*.22*s.x;o+=g;vec3 n=gira(vec3(s.y-.5,s.z-.5,(s.x-.5)*.7),t*(2.2+s.z*4.2))*vec3(0.,0.,1.);l=n.x*.5-n.y*.6;k=n.z;z=t;" +
    "float pe=1.9*m,w=(pe-o.z)/pe;vec2 r=(o.xy-R*.5)/R*2.;gl_Position=vec4(r.x,-r.y,-(o.z/m)*.12*w,w);u=a/R;}";
  var fs = "#extension GL_OES_standard_derivatives:enable\nprecision highp float;uniform sampler2D T;uniform vec2 R,M;uniform vec4 F;uniform float D,Q,P,E,S;varying vec2 v,u;varying float d,l,z,k;varying vec4 q;" +
    "float h2(vec2 p){vec3 a=fract(p.xyx*.1031);a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1.,0.)),f.x),mix(h2(i+vec2(0.,1.)),h2(i+1.),f.x),f.y);}" +
    "float b2(vec2 a){a=floor(a);return fract(a.x*.5+a.y*a.y*.75);}float by(vec2 a){return b2(a*.25)*.0625+b2(a*.5)*.25+b2(a);}" +
    // dithering colorido: a cor da imagem embaixo e uma grade de pontos claros por cima, que ondula
    "vec3 dt(vec2 px){vec2 ce=floor(px/S),w=(ce+.5)*S/R;vec2 uv=F.xy+w*F.zw;vec3 c=texture2D(T,uv).rgb;float y=dot(c,vec3(.3,.55,.15));vec2 g=w*vec2(R.x/R.y,1.);" +
    "float on=sin(g.x*5.+g.y*7.-D*1.7+n2(g*3.+D*.25)*5.)*.5+.5;float pt=1.-smoothstep(0.,.34,length((w-M)*vec2(R.x/R.y,1.)));y=(y-.5)*1.25+.47+(on-.5)*.30+pt*.22;float a=step(by(ce)+.008,y);" +
    "vec3 esc=c*c*.48+c*.42,cl=mix(c*1.18,vec3(1.,.955,.90),.52);return mix(esc,cl,a);}" +
    "void main(){float ra=P*1.18-q.w;float tr=smoothstep(0.,.05,ra);vec2 de=(vec2(q.x,q.y)-.5)*S*(9.*tr+ 5.*smoothstep(.5,1.,P)*tr);" + // cada caco espelha a imagem um pouco fora do lugar
    "vec3 c=dt(v+de);float aa=1./dpr_;float e=d;vec2 gr=normalize(vec2(dFdx(d),dFdy(d))+1e-5);float bi=smoothstep(7.*dpr_,0.,e);float br=dot(gr,normalize(vec2(-.6,.8)));" +
    "c*=1.+(q.z-.5)*.34*tr;c=mix(c,c*.35+vec3(.86,.92,1.)*max(0.,br)*.95,bi*tr*.72);float fi=smoothstep(1.35*dpr_*(.6+q.x),0.,e-.3);c=mix(c,vec3(.97,.98,1.),fi*tr);c=mix(c,vec3(.03),smoothstep(2.6*dpr_,1.4*dpr_,e)*(1.-fi)*tr*.55*step(br,0.));" +
    // farelo de vidro junto das trincas
    "float fa=step(.93,h2(floor(v/(1.6*dpr_))))*smoothstep(16.*dpr_,0.,e)*smoothstep(.6,.0,q.w);c+=fa*tr*.5;" +
    "if(z>0.){float br2=pow(max(0.,1.-abs(l-.18)*3.2),3.);c=c*(.72+.5*k)+vec3(.95,.97,1.)*br2*.75;if(!gl_FrontFacing)c=mix(c,vec3(.72,.74,.78)*(.5+l),.72);}" +
    "gl_FragColor=vec4(c,1.);}";
  function sh(t, s) { var x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) console.error("ilusao: " + gl.getShaderInfoLog(x)); return x; }
  var pr, U = {}, IX = .5, IY = .4;
  function montar() {
    dpr = Math.min(devicePixelRatio || 1, innerWidth < 821 ? 2 : 1.5); W = cv.width = Math.round(innerWidth * dpr); H = cv.height = Math.round(innerHeight * dpr);
    var ar = W / H, ai = im.width / im.height, qw = Math.min(1, ar / ai), qh = Math.min(1, ai / ar), F = [(qw < 1 ? Math.max(0, Math.min(1 - qw, .535 - qw / 2)) : 0), (1 - qh) * .02, qw, qh];
    IX = (.505 - F[0]) / F[2] * W; IY = (.37 - F[1]) / F[3] * H; // a pancada é entre os olhos
    pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, vs.replace("I+.001", "vec2(" + IX.toFixed(1) + "," + IY.toFixed(1) + ")+.001"))); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, fs.replace(/dpr_/g, dpr.toFixed(3)))); gl.linkProgram(pr); gl.useProgram(pr); ["R", "M", "F", "D", "Q", "P", "E", "S", "T"].forEach(function (n) { U[n] = gl.getUniformLocation(pr, n); });
    var tx = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tx); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, im); [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]].forEach(function (x) { gl.texParameteri(gl.TEXTURE_2D, x[0], x[1]); });
    gl.uniform2f(U.R, W, H); gl.uniform4f(U.F, F[0], F[1], F[2], F[3]); gl.uniform1f(U.S, Math.round((innerWidth < 821 ? 2.5 : 3) * dpr)); gl.enable(gl.DEPTH_TEST); gl.clearColor(0, 0, 0, 0);
    // cacos: teia radial irregular a partir da pancada
    var sem = 7, rn = function () { sem = (sem * 16807) % 2147483647; return sem / 2147483647; }, i, j, max = Math.hypot(Math.max(IX, W - IX), Math.max(IY, H - IY)) * 1.12, S = 19, A = [], r = [0, .045, .10, .19, .31, .47, .70, 1], T = [];
    for (i = 0; i < S; i++) A.push((i + (rn() - .5) * .78) / S * Math.PI * 2);
    var pt = r.map(function (q, k) { return A.map(function (a, i) { var f = k === 0 ? 0 : k === r.length - 1 ? 1 : q * (1 + (rn() - .5) * .52), da = (k ? (rn() - .5) * .10 : 0); return [IX + Math.cos(a + da) * f * max, IY + Math.sin(a + da) * f * max]; }); });
    // quebra cada aresta num traço levemente torto, igual para os dois cacos vizinhos
    var mem = {}; function meio(a, b) { var id = a[0] < b[0] || a[0] === b[0] && a[1] < b[1], x = id ? a : b, y = id ? b : a, ch = x + "|" + y; if (!mem[ch]) { var L = Math.hypot(y[0] - x[0], y[1] - x[1]), o = (rn() - .5) * .10 * L, t = .35 + rn() * .3; mem[ch] = [x[0] + (y[0] - x[0]) * t - (y[1] - x[1]) / (L || 1) * o, x[1] + (y[1] - x[1]) * t + (y[0] - x[0]) / (L || 1) * o]; } return mem[ch]; }
    var cacos = []; for (i = 0; i < S; i++) for (j = 0; j < r.length - 1; j++) { var n = (i + 1) % S, k = j; while (j < r.length - 2 && j > 0 && rn() < .30) j++; var pol = [pt[k][i]]; for (var g = k + 1; g <= j + 1; g++) pol.push(pt[g][i]); for (g = j + 1; g >= k; g--) if (g > 0 || k > 0) pol.push(pt[g][n]); 
      if (j - k === 0 && k > 1 && rn() < .45) { cacos.push([pol[0], pol[1], pol[2]]); cacos.push([pol[0], pol[2], pol[3]]); } else cacos.push(pol); }
    var V = []; function poe(P, solto) {
      var B = []; P.forEach(function (a, i) { var b = P[(i + 1) % P.length]; B.push(a); if (!solto && Math.hypot(b[0] - a[0], b[1] - a[1]) > 20) B.push(meio(a, b)); });
      var x = 0, y = 0; B.forEach(function (b) { x += b[0]; y += b[1]; }); x /= B.length; y /= B.length; var s = [rn(), rn(), rn(), Math.min(1, Math.hypot(x - IX, y - IY) / max)];
      B.forEach(function (a, i) { var b = B[(i + 1) % B.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, al = Math.abs((b[0] - a[0]) * (y - a[1]) - (b[1] - a[1]) * (x - a[0])) / L; [[a, 0], [b, 0], [[x, y], al]].forEach(function (q) { V.push(q[0][0], q[0][1], x, y, s[0], s[1], s[2], s[3], q[1]); }); });
    }
    cacos.forEach(function (c) { poe(c); }); N = V.length / 9;
    var bf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, bf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(V), gl.STATIC_DRAW); [["a", 2, 0], ["c", 2, 2], ["s", 4, 4], ["b", 1, 8]].forEach(function (x) { var l = gl.getAttribLocation(pr, x[0]); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, x[1], gl.FLOAT, false, 36, x[2] * 4); });
  }
  /* a trinca avança aos trancos, como vidro de verdade */
  function trinca(x) { var d = [[.36, .14], [.52, .32], [.68, .56], [.83, .82], [.95, 1]], v = 0; d.forEach(function (q, i) { var a = i ? d[i - 1][1] : 0, k = Math.max(0, Math.min(1, (x - q[0]) / .035)); v += (q[1] - a) * (1 - Math.pow(1 - k, 3)); }); return v; }
  var ult = 0, MIN = 4500;
  function quadro(n) {
    if (morto) return; requestAnimationFrame(quadro); if (!t0) { t0 = n; ult = n; } var dt = Math.min(50, n - ult); ult = n; var T = (n - t0) / 1000;
    if (!tq) { p = Math.min(1, Math.min(alvo, p + dt / MIN)); num.textContent = Math.round(p * 100); if (p >= 1) quebrar(n); }
    var Q = tq ? (n - tq) / 1000 : 0, tr = tq ? 1 : trinca(p); mx += (cx._x - mx) * .08 || 0; my += (cx._y - my) * .08 || 0;
    // tremida a cada pancada
    var tre = 0; [.36, .52, .68, .83, .95].forEach(function (d) { var k = (p - d) / .05; if (!tq && k > 0 && k < 1) tre = (1 - k) * 5; }); if (tq && Q < .25) tre = 9 * (1 - Q / .25); cv.style.transform = tre ? "translate(" + ((Math.random() - .5) * tre).toFixed(1) + "px," + ((Math.random() - .5) * tre).toFixed(1) + "px) scale(1.012)" : "";
    gl.viewport(0, 0, W, H); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.uniform1f(U.D, T); gl.uniform1f(U.Q, Q); gl.uniform1f(U.P, tr); gl.uniform2f(U.M, mx, my); gl.drawArrays(gl.TRIANGLES, 0, N);
    if (tq && Q > 2.5) fim();
  }
  function quebrar(n) { if (tq || morto) return; tq = n || performance.now(); cx.classList.add("quebrou"); op.onQuebra(); }
  cx._x = cx._y = .5; cx.addEventListener("pointermove", function (e) { cx._x = e.clientX / innerWidth; cx._y = e.clientY / innerHeight; });
  cx.addEventListener("click", function () { if (pronta) quebrar(); }); addEventListener("keydown", function (e) { if (pronta && (e.key === "Escape" || e.key === "Enter")) quebrar(); });
  cv.addEventListener("webglcontextlost", function () { if (!morto) { if (!tq) op.onQuebra(); fim(); } });
  im.onload = function () { montar(); pronta = true; cx.classList.add("vai"); requestAnimationFrame(quadro); }; im.onerror = function () { op.onQuebra(); fim(); }; im.src = cv.dataset.foto;
  return { carga: function (x) { alvo = Math.max(alvo, x); } };
};
