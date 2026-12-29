/* Müviuz · efeitos em WebGL feitos para este site: calda de cor no texto, halo espectral, estrela de vidro, buraco negro e CDs.
   Um único contexto WebGL desenha tudo e copia para cada <canvas> (leve no celular). */
(function () {
  "use strict";
  var pouco = matchMedia("(prefers-reduced-motion: reduce)").matches;
  function criar() {
  var off = document.createElement("canvas"), gl = off.getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: true, depth: true });
  if (!gl) { window.LUZ = null; document.documentElement.classList.add("sem-gl"); return; }
  off.addEventListener("webglcontextlost", function () { window.LUZ = null; setTimeout(function () { criar(); dispatchEvent(new Event("luz-nova")); }, 400); }, { once: true });
  gl.getExtension("OES_standard_derivatives");
  function sh(t, s) { var x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) console.error("luz: " + gl.getShaderInfoLog(x)); return x; }
  function programa(v, f) {
    var p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, v)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, f)); gl.linkProgram(p);
    var c = {}; return { p: p, u: function (n) { return c[n] !== undefined ? c[n] : (c[n] = gl.getUniformLocation(p, n)); } };
  }
  var quad = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, quad); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  function tela(pr) { gl.useProgram(pr.p); gl.bindBuffer(gl.ARRAY_BUFFER, quad); var l = gl.getAttribLocation(pr.p, "p"); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 2, gl.FLOAT, false, 0, 0); }
  var V = "attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}";
  var BASE = "precision highp float;uniform vec2 R;uniform float T;" +
    "float sq(float x){return x*x;}float h1(float n){return fract(sin(n*127.1)*43758.5453);}float h2(vec2 p){vec3 q=fract(p.xyx*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}" +
    "float b2(vec2 a){a=floor(a);return fract(a.x*.5+a.y*a.y*.75);}float by(vec2 a){return b2(a*.25)*.0625+b2(a*.5)*.25+b2(a);}" +
    "float n1(float x){float i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(h1(i),h1(i+1.),f);}" +
    "float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1.,0.)),f.x),mix(h2(i+vec2(0.,1.)),h2(i+vec2(1.,1.)),f.x),f.y);}" +
    "const vec3 PRETO=vec3(.043,.043,.047),ROXO=vec3(.46,.16,.93),SAFIRA=vec3(.10,.27,.98),CEU=vec3(.22,.74,.97),VERM=vec3(.95,.10,.28),VERDE=vec3(.13,.83,.40),LAV=vec3(.77,.71,.99),GELO=vec3(.973,.98,.988);" +
    /* arco-íris feito só com a paleta dele */
    "vec3 paleta(float t){t=fract(t)*6.;vec3 a,b;if(t<1.){a=VERM;b=ROXO;}else if(t<2.){a=ROXO;b=SAFIRA;}else if(t<3.){a=SAFIRA;b=CEU;}else if(t<4.){a=CEU;b=VERDE;}else if(t<5.){a=VERDE;b=LAV;}else{a=LAV;b=VERM;}return mix(a,b,smoothstep(0.,1.,fract(t)));}";

  /* ===== calda: a cor nasce das próprias letras e escorre para cima e para baixo, em curva, até se dissipar.
     Cada pixel soma o que as letras "sopraram" na direção dele, por isso não existe linha de emenda. ===== */
  var calda = programa(V, BASE + "uniform sampler2D A,B;uniform float P;uniform vec2 M,O;" +
    /* as linhas de cima (vermelho) e as de baixo (verde) se afastam (O) */
    "float am(sampler2D t,vec2 u){vec2 a=u+O,b=u-O;return texture2D(t,a).r*step(0.,a.x)*step(a.x,1.)*step(0.,a.y)+texture2D(t,b).g*step(0.,b.x)*step(b.x,1.)*step(b.y,1.);}" +
    "vec3 tinta(float x){float t=clamp(n1(x*4.3+1.7)*1.05-.08,0.,1.);vec3 c=mix(SAFIRA,ROXO,smoothstep(.12,.4,t));c=mix(c,VERM,smoothstep(.42,.72,t));return mix(c,vec3(1.,.42,.56),smoothstep(.84,1.,t));}" +
    "float curva(float d,float x){return (R.x>R.y?.95:.75)*pow(d,1.9)+(sin(d*7.+T*.4+x*3.)*.030+sin(d*15.-T*.55+x*8.)*.010)*smoothstep(0.,.25,d)+(M.x-.5)*.06*d;}" +
    "void main(){vec2 uv=gl_FragCoord.xy/R;uv.y=1.-uv.y;float ru=h2(gl_FragCoord.xy+floor(T*10.));vec3 cor=vec3(0.);float som=0.;" +
    "for(int i=0;i<24;i++){float k=(float(i)+ru)/24.,d=k*k*.80;float fr=smoothstep(0.,.22,P*1.05-d);if(fr<=0.)break;float w=k*exp(-d*3.1)*fr;float c=curva(d,uv.x)+(fract(ru*7.31+float(i)*.618)-.5)*d*.16;" +
    /* desce para a direita, sobe para a esquerda */
    "vec2 a=vec2(uv.x-c,uv.y-d),b=vec2(uv.x+c,uv.y+d);float ma=am(B,a),mb=am(B,b);" +
    "ma*=.45+.95*n1(a.x*44.);mb*=.45+.95*n1(b.x*44.+9.);cor+=tinta(a.x+d*.12)*ma*w+tinta(b.x+.31-d*.12)*mb*w;som+=(ma+mb)*w;}" +
    "float I=som*.425;vec3 c=PRETO+cor*.50;c+=vec3(1.,.86,.95)*pow(clamp(I-.42,0.,1.),1.6)*.9;c=c/(1.+max(c-.75,0.)*.7);" +
    "c+=(ru-.5)*(.05+.20*clamp(I,0.,.8));gl_FragColor=vec4(c,1.);}");
  function textura(src, un, linear) {
    var t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + un); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    if (src.data) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, src.w, src.h, 0, gl.RGBA, gl.UNSIGNED_BYTE, src.data); else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src);
    [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T].forEach(function (w) { gl.texParameteri(gl.TEXTURE_2D, w, gl.CLAMP_TO_EDGE); });
    [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER].forEach(function (w) { gl.texParameteri(gl.TEXTURE_2D, w, linear === false ? gl.NEAREST : gl.LINEAR); }); return t;
  }
  /* desenha a frase a partir do vetor que já está na página */
  function Texto(svg, W, H, lw, lh) {
    var v = svg.getAttribute("viewBox").split(" ").map(Number), k = Math.min(W * lw / v[2], H * lh / v[3]), c = document.createElement("canvas"), x = c.getContext("2d"); c.width = W; c.height = H;
    /* linhas de cima em vermelho, de baixo em verde: cada parte anda sozinha; "partes" são as letras por cima do olho */
    var mei = v[1] + v[3] / 2, ps = [[], []]; [].forEach.call(svg.querySelectorAll("path"), function (p) { var z = p.getBBox(); ps[z.y + z.height / 2 > mei ? 1 : 0].push(new Path2D(p.getAttribute("d"))); });
    function risca(y, cor, l) { y.save(); y.fillStyle = cor; y.translate((W - v[2] * k) / 2 - v[0] * k, (H - v[3] * k) / 2 - v[1] * k); y.scale(k, k); l.forEach(function (p) { y.fill(p, "evenodd"); }); y.restore(); }
    x.fillStyle = "#000"; x.fillRect(0, 0, W, H); x.globalCompositeOperation = "lighter"; risca(x, "#f00", ps[0]); risca(x, "#0f0", ps[1]);
    this.partes = ps.map(function (l) { var d = document.createElement("canvas"); d.width = W; d.height = H; d.className = "fr-cv"; risca(d.getContext("2d"), "#F2F1EE", l); return d; });
    var b = document.createElement("canvas"), q = 3; b.width = W / q; b.height = H / q; var z = b.getContext("2d"); z.filter = "blur(" + Math.max(1, W * .0016 / q) + "px)"; z.drawImage(c, 0, 0, b.width, b.height);
    this.a = c; this.b = b;
  }

  function giro(x, y, z) {
    var a = Math.cos(x), b = Math.sin(x), c = Math.cos(y), d = Math.sin(y), e = Math.cos(z), f = Math.sin(z);
    return new Float32Array([c * e, a * f + b * d * e, b * f - a * d * e, -c * f, a * e - b * d * f, b * e + a * d * f, d, -b * c, a * c]);
  }

  /* ===== CDs: teia, cristais e galáxia ===== */
  var disco = programa(V, BASE + "uniform mat3 G;uniform float K,A;uniform vec2 L;" +
    "vec3 teia(float r,float a){float n=26.,s=6.28318/n,i=floor(a/s),f=mod(a,s)-s*.5;float j=h1(i),rp=r*cos(f)/cos(s*.5);float seda=.5+.5*sin(rp*(150.+j*24.)+j*9.);float fio=smoothstep(.55,1.,seda);vec3 c=paleta(j*.55+r*.9+i*.07+L.x*.5+L.y*.3)*(.25+.75*n2(vec2(i*3.1,r*9.)));c*=.35+1.05*fio;c+=GELO*smoothstep(s*.045/r*.3,0.,abs(abs(f)-s*.5))*.55;float q=n2(vec2(a*3.,r*14.));c*=mix(.25,1.,smoothstep(.2,.42,q));float br=pow(abs(sin(a*2.+L.x*3.)),24.);return c+GELO*br*fio*.6;}" +
    "vec3 cristal(float r,float a){vec3 c=vec3(.01,.008,.02);for(int k=0;k<2;k++){float n=k==0?19.:13.,s=6.28318/n,b=a+float(k)*.13,i=floor(b/s),f=mod(b,s)-s*.5;float j=h1(i+float(k)*37.),r0=.36+j*.16,r1=.66+h1(i*1.7+float(k))*.32,x=f*r,w=.026+.03*h1(i+9.+float(k)*5.);float d=max(abs(x)-w,max(r0-r,r-r1));float dentro=smoothstep(.004,-.002,d),b1=smoothstep(.009,.001,abs(d));float u=x/w;vec3 m=mix(vec3(.05,.06,.11),paleta(u*.35+r*1.8+j+L.y*.6),smoothstep(.35,.95,abs(u))*.95+.25*smoothstep(.75,1.,fract(r*2.3+j+L.x*.4)));c=mix(c,m,dentro);c+=GELO*b1*(.55+.5*sin(b*3.+L.x*4.));}return c;}" +
    "vec3 galaxia(float r,float a,vec2 q){float e=a+log(r+.02)*2.7-T*.12;float br=pow(.5+.5*cos(e*2.),2.4)*smoothstep(1.02,.45,r);float nv=n2(q*7.+vec2(T*.05,0.))*.6+n2(q*19.)*.4;vec3 c=paleta(r*.8+nv*.35+L.x*.3)*br*nv*1.5;float g=h2(floor(q*95.));c+=GELO*smoothstep(1.-.09*br-.006,1.,g)*(1.2);c+=GELO*pow(br*nv,3.)*1.9;return c+vec3(.008,.006,.018);}" +
    "void main(){vec2 uv=(gl_FragCoord.xy/R*2.-1.)*1.12;vec3 ro=vec3(0.,0.,4.),rd=normalize(vec3(uv,-4.));vec3 N=G*vec3(0.,0.,1.);float t=-dot(ro,N)/dot(rd,N);vec3 p=ro+rd*t;vec2 q=vec2(dot(p,G*vec3(1.,0.,0.)),dot(p,G*vec3(0.,1.,0.)));float r=length(q),px=3./R.x;float al=smoothstep(1.,1.-px*1.6,r)*smoothstep(.115,.115+px*1.6,r);if(al<=0.){gl_FragColor=vec4(0.);return;}" +
    "float a=atan(q.y,q.x)+3.14159;vec3 c=K<.5?teia(r,a):K<1.5?cristal(r,a):galaxia(r,a,q);" +
    /* reflexo de CD, parado em relação à luz */
    "vec3 X=normalize(vec3(L,1.2));vec2 s=normalize(p.xy);float an=atan(s.y,s.x);float f=pow(abs(cos(an-1.0-L.x)),26.)+.7*pow(abs(cos(an+.75-L.y)),44.);vec3 ar=paleta(r*2.1+L.x*.4+an*.2);c+=ar*f*.75+GELO*pow(f,2.)*.22;c+=GELO*.05*sin(r*420.);" +
    "float cub=smoothstep(.335,.33,r);c=mix(c,vec3(.10,.09,.16)+ar*.22*(f+.25)+GELO*smoothstep(.012,0.,abs(r-.235))*.5,cub);c+=GELO*(smoothstep(.008,0.,abs(r-.335))+smoothstep(.014,0.,abs(r-.985))*.9+smoothstep(.01,0.,abs(r-.122)))*.6;" +
    "gl_FragColor=vec4(clamp(c,0.,1.)*al,al);}");

  /* fundo da música: a cor corre em dobras, com grão (parte do "grain-gradient" da biblioteca, nas cores dele) */
  var nevoa = programa(V, BASE + "uniform vec2 M;uniform float K;" +
    "void main(){vec2 uv=gl_FragCoord.xy/R;float asp=R.x/R.y;vec2 p=(uv-.5)*vec2(min(asp,1.9),1.)*(asp<.8?1.5:1.)+(M-.5)*.12;float t=T*.24;vec2 q=p;" +
    "q+=.34*sin(q.yx*2.3+vec2(t,-t*.8)+K);q+=.22*sin(q.yx*3.9+vec2(-t*1.1,t*.7));q+=.10*sin(q.yx*7.3+vec2(t*.9,t*1.3));" +
    "float a=.5+.5*sin(q.x*2.6+q.y*1.5-t*1.2),b=.5+.5*sin(q.y*3.1-q.x*1.4+t*.9+2.);float dob=pow(a,2.6)*(.35+.65*b);float g=h2(gl_FragCoord.xy+floor(T*12.)*7.)-.5;" +
    "float f=dob+g*.30*smoothstep(0.,.35,dob);vec3 c=mix(PRETO,vec3(.07,.10,.42),smoothstep(.02,.26,f));c=mix(c,mix(SAFIRA,ROXO,smoothstep(.25,.75,b))*.80,smoothstep(.22,.56,f));c=mix(c,mix(ROXO,VERM,smoothstep(.45,.9,a*b+.15))*.92,smoothstep(.52,.82,f));c=mix(c,vec3(.80,.52,.92),smoothstep(.84,1.08,f)*.55);" +
    "gl_FragColor=vec4(c+g*.05,1.);}");

  /* padrões dos fundos brancos: contorno fino + miolo em dithering de Bayer com bolinhas (ref BayerDithering do Framer),
     janela com o desenho cheio (ref 16), nuvens de pontos, onda no clique, cor que troca. I = distâncias geradas por padroes.py */
  var padrao = programa(V, BASE + "uniform sampler2D I;uniform float S,A,N,E,Y0,H0,F,K;uniform vec4 J,Z1,Z2;uniform vec3 C1,C2;uniform vec2 M;" +
    "vec3 tom(float t){t=fract(t)*4.;vec3 a=vec3(.827,.071,.169),b=vec3(.541,.122,.659),c=vec3(.408,.133,.839),d=vec3(.114,.306,.886);float f=smoothstep(.15,.85,fract(t));return t<1.?mix(a,b,f):t<2.?mix(b,c,f):t<3.?mix(c,d,f):mix(d,a,f);}" +
    "vec3 dist(vec2 u){float y=u.y/A;return y>1.?vec3(-1.):texture2D(I,vec2(u.x,y)).rgb*2.-1.;}" +
    "float livre(vec2 u,vec4 z){if(z.z<=0.)return 1.;vec2 d=abs(u-z.xy-z.zw*.5)-z.zw*.5;return smoothstep(.0,.045*E,length(max(d,0.)));}" +
    "float dentro(vec2 u,vec4 j){vec2 d=abs(u-j.xy-j.zw*.5)-j.zw*.5;return max(d.x,d.y);}" +
    "float anel(vec2 u,vec3 c){float t=T-c.z;if(c.z<=0.||t>5.)return 0.;float r=distance(u,c.xy)/E;return exp(-sq((r-.16*t)/.022))*exp(-t*.7)*1.1;}" +
    "void main(){vec2 px=vec2(gl_FragCoord.x,Y0+H0-gl_FragCoord.y),u=px/R.x,ce=floor(px/S),cu=(ce+.5)*S/R.x,f=fract(px/S)-.5;vec3 t=dist(cu),l=dist(u);" +
    "float nz=n2(cu*vec2(5.,5.)/E+vec2(T*.10,-T*.07))*.6+n2(cu*11./E-T*.09)*.4;float z=livre(cu,Z1)*livre(cu,Z2);float jan=J.z>0.?dentro(cu,J):1.;" +
    "float m=.5*exp(-sq(distance(cu,M)/(.09*E)));float d=smoothstep(-.75,.55,t.r)*(.34+.75*smoothstep(.28,.72,nz)+m);d=max(d,smoothstep(-.6,.6,t.b)*(.04+.5*smoothstep(.42,.78,nz)+m));" +
    "float nu=n2(cu*3.2/E+vec2(-T*.05,T*.04))*.55+n2(cu*7.5/E+T*.06)*.45;d=max(d,(nu-.60)*2.3*N+m*.25*N);d=max(d,max(anel(cu,C1),anel(cu,C2)));" +
    "if(jan<0.)d=smoothstep(-.35,.35,t.g)*(.72+.5*nz);else d*=z;" +
    /* figuras (fonte/figuras.py): R = tom, G = distancia da linha, B = forca da linha */
    "vec3 fg=l*.5+.5;if(F>.5){float to=t.r*.5+.5;d=to*(.84+.34*nz)+m*.45*step(.05,to);}" +
    "float on=step(by(ce)+.012,d),pt=on*(1.-smoothstep(.40,.52,length(f)));" +
    "float w=.010*R.x*(E>1.?1.2:1.),zf=livre(u,Z1)*livre(u,Z2),ja=J.z>0.?dentro(u,J):1.;float li=max(smoothstep(1.5,.5,abs(l.r)*w)*.85,smoothstep(1.3,.4,abs(l.b)*w)*.55)*zf*step(0.,ja);" +
    "li=max(li,smoothstep(1.6,.6,abs(ja)*R.x));if(F>.5)li=smoothstep(1.7,.5,(1.-fg.g)*K)*fg.b*.88;float al=max(pt,li)*.92;vec3 c=tom(u.x*.55/E+u.y*.32/E-T*.055+nz*.10);if(F>1.5)c=min(mix(c,vec3(1.),.16)*1.12,vec3(1.));gl_FragColor=vec4(c*al,al);}");

  /* espectro de verdade, do vermelho ao violeta */
  var ESP = "vec3 esp(float t){vec3 c=vec3(1.,.10,.12)*exp(-sq((t-.06)/.15))+vec3(1.,.52,.10)*exp(-sq((t-.24)/.11))+vec3(.85,.95,.25)*exp(-sq((t-.38)/.09))*.7+vec3(.10,.95,.50)*exp(-sq((t-.51)/.11))*.8+vec3(.10,.55,1.)*exp(-sq((t-.68)/.13))+vec3(.36,.16,1.)*exp(-sq((t-.88)/.15));return c;}";

  /* fotos com prisma: a estrela da logo em vidro, em 3D, refrata a foto e projeta o espectro */
  var vidro = programa(V, BASE + "uniform sampler2D I;uniform vec4 Q;uniform vec3 S,F;uniform float H;uniform mat3 G;" + ESP +
    "vec3 im(vec2 u){return texture2D(I,Q.xy+clamp(u,0.,1.)*Q.zw).rgb;}" +
    /* f devolve a forma e, de graça, o gradiente (conta exata, sem amostrar de novo) */
    "vec4 f(vec3 p){vec3 k=vec3(1.35,1.,2.2),s=sqrt(p*p+.0005),a=s*k,b=pow(a,vec3(.54));float S=b.x+b.y+b.z,F=pow(S,1.85185);return vec4(F-1.,F/S*b/a*k*p/s);}" +
    /* estúdio em volta do vidro: luzes compridas que viram os reflexos */
    "float est(vec3 d){float s=smoothstep(.10,.0,abs(d.x*.8+d.y*.35-.42))+smoothstep(.05,.0,abs(d.x-d.y*.4+.55))*.9+smoothstep(.16,.0,abs(d.y-.72))*.8+smoothstep(.04,0.,abs(d.y+.35-d.x*.3))*.6;return s;}" +
    /* leque de luz: filamentos ao longo do facho, cor através dele */
    "vec3 leque(vec2 p,float an,float ab){vec2 d=vec2(cos(an),sin(an));float l=dot(p,d),w=dot(p,vec2(-d.y,d.x));if(l<=0.)return vec3(0.);w+=l*l*.16;float t=w/(.012+l*ab)+.5;if(t<-.2||t>1.2)return vec3(0.);float fi=.45+.75*n2(vec2(t*13.+T*.10,l*1.3-T*.16))*n1(t*31.+l*2.)*1.5;return esp(t)*smoothstep(-.12,.22,t)*smoothstep(1.12,.78,t)*fi*exp(-l*1.05)*smoothstep(0.,.16,l);}" +
    "vec4 estrela(vec2 u,vec2 uv,float asp){vec3 ro=vec3(u,2.)*G,rd=vec3(0.,0.,-1.)*G;float t=.9,ok=0.;vec3 q;vec4 v;for(int i=0;i<44;i++){q=ro+rd*t;v=f(q);if(v.x<.006){ok=1.;break;}t+=clamp(v.x/max(length(v.yzw),.6)*.7,.006,.16);if(t>3.1)break;}if(ok<.5)return vec4(0.);" +
    "vec3 n=normalize(v.yzw),r1=refract(rd,n,1./1.42),x=q+r1*.03;for(int i=0;i<14;i++){v=f(x);if(v.x>-.004)break;x+=r1*max(-v.x/max(length(v.yzw),.8)*.9,.010);}vec3 n2_=-normalize(v.yzw),a=vec3(0.),z=vec3(0.);" +
    "for(int i=0;i<7;i++){float k=(float(i)+.5)/7.;vec3 e=esp(k),o=refract(r1,n2_,1.34+.22*k);if(dot(o,o)<.01)o=reflect(r1,n2_);vec3 w=G*o;a+=e*(im(uv+vec2(w.x,-w.y)*vec2(1./asp,1.)*.34)*1.2+est(w)*.9);z+=e;}a/=z;" +
    "float fr=.05+.95*pow(1.-abs(dot(n,rd)),4.);vec3 cor=a+est(G*reflect(rd,n))*vec3(.95,.97,1.)*(.35+fr)+fr*vec3(.55,.66,1.)*.5;return vec4(min(cor,vec3(1.5)),1.);}" +
    "void main(){vec2 uv=gl_FragCoord.xy/R;uv.y=1.-uv.y;float asp=R.x/R.y;vec2 as=vec2(asp,1.);vec3 c=im(uv);vec2 p=(uv-F.xy)*as;float an=F.z+(H-.5)*.10+.05*sin(T*.3);" +
    "vec3 lz=leque(p,an,.42);if(S.z>0.)lz+=leque(p,an+3.02,.34)*.8;c+=(1.-c*.6)*lz*.82;" +
    "if(S.z>0.){vec2 u=(uv-S.xy)*as/S.z;u.y=-u.y;float d0=length(u);c+=vec3(.5,.6,1.)*exp(-d0*3.2)*.22;" +
    "if(abs(u.x)<1.05&&abs(u.y)<1.1&&abs(u.x*u.y)<.16){float h=.25/(R.y*S.z);vec4 e=estrela(u+vec2(h,h*.4),uv,asp)+estrela(u+vec2(-h*.4,h),uv,asp)+estrela(u+vec2(-h,-h*.4),uv,asp)+estrela(u+vec2(h*.4,-h),uv,asp);e*=.25;c=c*(1.-e.a)+e.rgb;}" +
    /* brilho no centro */
    "float br=.75+.25*sin(T*.9);c+=GELO*br*(.010/(abs(u.x)*9.+abs(u.y)*.7+.03)+.010/(abs(u.y)*9.+abs(u.x)*.7+.03))*smoothstep(1.1,.0,d0);}" +
    "c+=(h2(gl_FragCoord.xy+floor(T*10.))-.5)*.05;gl_FragColor=vec4(c,1.);}");

  /* buraco negro: cada raio de luz é curvado pela gravidade, então o disco de trás aparece por cima */
  var buraco = programa(V, BASE + "uniform vec2 M;uniform float D,G;" +
    "vec4 disco(vec3 q){float r=length(q.xz);if(r<2.5||r>8.6)return vec4(0.);float a=atan(q.z,q.x)+2.2*log(r)-T*.55;vec2 k=vec2(cos(a),sin(a));float n=n2(vec2(r*5.5+k.x*1.7,r*.8+k.y*1.7))*.62+n2(vec2(r*17.+k.x*3.,k.y*3.))*.38;" +
    "float u=(r-2.5)/6.1;float d=smoothstep(.22,.78,n)*smoothstep(0.,.05,u)*pow(1.-u,1.15);vec3 c=mix(GELO,vec3(1.,.45,.55),smoothstep(0.,.10,u));c=mix(c,VERM,smoothstep(.08,.24,u));c=mix(c,ROXO*1.15,smoothstep(.26,.48,u));c=mix(c,SAFIRA*1.2,smoothstep(.48,.72,u));c=mix(c,CEU,smoothstep(.78,1.,u));" +
    "float dp=1.+.62*dot(normalize(vec2(-q.z,q.x)),vec2(1.,0.));return vec4(c*d*dp*(2.3-u*1.2),clamp(d*.95,0.,1.));}" +
    "void main(){vec2 uv=(gl_FragCoord.xy*2.-R)/R.y;float in_=.17+M.y*.16,az=M.x*.5,ro_=-.16+M.x*.05;uv=mat2(cos(ro_),sin(ro_),-sin(ro_),cos(ro_))*uv;vec3 p=D*vec3(sin(az)*cos(in_),sin(in_),cos(az)*cos(in_));vec3 f=normalize(-p),x=normalize(cross(f,vec3(0.,1.,0.))),y=cross(x,f);vec3 v=normalize(uv.x*x+uv.y*y+1.6*f);" +
    "vec3 cr=cross(p,v);float hh=dot(cr,cr);vec3 c=vec3(0.);float tr=1.,vz=0.,caiu=0.,mn=99.;p+=v*(h2(gl_FragCoord.xy)*.12);" +
    "for(int i=0;i<110;i++){float r2=dot(p,p),r=sqrt(r2);mn=min(mn,r);if(r<1.02){caiu=1.;break;}if(r>D+6.)break;float h=clamp(r*.11,.045,.9);v+=-1.5*hh*p/(r2*r2*r)*h;vec3 q=p+v*h;if(p.y*q.y<0.){vec4 k=disco(mix(p,q,p.y/(p.y-q.y)));vz+=1.;c+=tr*k.rgb*(vz>2.5?.12:1.);tr*=1.-k.a*.8;}p=q;}" +
    "if(caiu<.5){vec3 w=normalize(v);vec2 a=vec2(atan(w.z,w.x)*22.,w.y*34.);vec2 i=floor(a),g=fract(a)-.5;float s=h2(i);c+=tr*GELO*step(.93,s)*smoothstep(.16,0.,length(g-(vec2(h1(s*91.),h1(s*37.))-.5)*.6))*(.4+.6*h1(s*7.));c+=tr*mix(SAFIRA,ROXO,.5+.5*uv.x*.6)*.05/(.35+dot(uv,uv));}" +
    "c=c/(1.+c*.35);c+=(h2(gl_FragCoord.xy+floor(T*12.))-.5)*.045;gl_FragColor=vec4(PRETO*(1.-caiu*.6)+max(c,-PRETO)*G,1.);}");
  /* partículas: cada ponto sai de uma forma e chega na próxima. a/b = x,y,z + (cor*8000 + brilho*7000), em int16 */
  var pontos = programa("precision highp float;attribute vec4 a,b,s;uniform float E,T,X,Z,B;uniform vec2 R;uniform mat3 GA,GB;uniform vec4 KA,KB;varying vec3 c;" +
    "vec3 cor(float i){return i<.5?vec3(.95,.95,1.):i<1.5?vec3(.20,.42,1.):i<2.5?vec3(1.,.13,.27):vec3(.56,.27,1.);}" +
    /* K: escala, som (a forma pulsa como onda), respira, sobe */
    "vec3 lugar(vec4 q,mat3 G,vec4 K){vec3 p=q.xyz*2.04794;if(K.y>0.){float v=.62+.30*sin(p.x*3.1-T*2.6)+.22*sin(p.x*7.7+T*3.7)+.12*sin(p.x*19.-T*6.);p.y*=mix(1.,v*1.25,K.y);}if(K.z>0.)p*=1.+K.z*.035*sin(T*1.4-length(p.xy)*4.);p=G*p;p.y+=K.w;return p*K.x;}" +
    "void main(){float e=clamp(E*1.7-s.x*.7,0.,1.);e=e*e*(3.-2.*e);float m=0.;vec3 p;if(E<=0.)p=lugar(a,GA,KA);else if(E>=1.)p=lugar(b,GB,KB);else{m=sin(e*3.14159);p=mix(lugar(a,GA,KA),lugar(b,GB,KB),e);" +
    "float g=m*(.35+1.1*s.y),cg=cos(g),sg=sin(g);p.xy=mat2(cg,sg,-sg,cg)*p.xy;p+=m*(.06+.42*s.z*s.z)*vec3(sin(p.y*2.7+T*.6+s.y*6.3),sin(p.x*2.3-T*.5+s.w*6.3),sin(p.x*3.1+T*.7+s.z*6.3)*1.4);}p+=sin(T*vec3(.7,.6,.5)+s.yzw*6.283)*.0045;" +
    "float k=3.4/max(.5,3.4-p.z);vec2 q=p.xy*k*vec2(R.y/R.x,1.)*.90;gl_Position=vec4(q,0.,1.);" +
    "float gr=step(.994,s.w);gl_PointSize=X*(.75+.75*s.y+gr*1.8)*k;float wa=a.w*4.09587,wb=b.w*4.09587;vec3 co=mix(cor(floor(wa))*fract(wa),cor(floor(wb))*fract(wb),e)*1.143;" +
    "c=co*B*(1.+gr*1.5+m*.25)*(.82+.18*sin(T*2.+s.z*40.))*clamp(k*k,.35,1.7);}",
    "precision mediump float;varying vec3 c;void main(){vec2 d=gl_PointCoord-.5;gl_FragColor=vec4(c*smoothstep(.5,.18,length(d)),1.);}");
  /* o clarão atrás das partículas: miolo e raios em cruz */
  var clarao = programa(V, BASE + "uniform vec4 C;uniform vec3 D;uniform vec3 H;void main(){vec2 u=(gl_FragCoord.xy*2.-R)/R.y/.90-C.xy;float r=length(u);vec3 c=H*C.z*(.030/(r*r+.030)*.55+.10*exp(-r*1.7));" +
    "float br=.85+.15*sin(T*1.3);c+=mix(GELO,H,.45)*D.x*br*(.0035/(abs(u.y)+.0035)*exp(-abs(u.x)*D.y)+.0035/(abs(u.x)+.0035)*exp(-abs(u.y)*D.z));c+=(h2(gl_FragCoord.xy+floor(T*12.))-.5)*.028;gl_FragColor=vec4(PRETO+max(c,-PRETO),1.);}");

  function copiar(cv) { var x = cv.getContext("2d"); x.clearRect(0, 0, cv.width, cv.height); x.drawImage(off, 0, off.height - cv.height, cv.width, cv.height, 0, 0, cv.width, cv.height); }
  function abrir(cv) { if (off.width < cv.width) off.width = cv.width; if (off.height < cv.height) off.height = cv.height; gl.viewport(0, 0, cv.width, cv.height); gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); }

  function foto(o, pr) { if (o.gl !== gl) { o.gl = gl; o.t = textura(o.img, 3); } gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, o.t); gl.uniform1i(pr.u("I"), 3); }
  window.LUZ = {
    Texto: Texto,
    calda: function (cv, tx, P, T, m, o) {
      abrir(cv); if (!tx.t) tx.t = [textura(tx.a, 0), textura(tx.b, 1)];
      tela(calda); tx.t.forEach(function (t, i) { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); });
      var u = calda.u; gl.uniform1i(u("A"), 0); gl.uniform1i(u("B"), 1); gl.uniform2f(u("R"), cv.width, cv.height); gl.uniform1f(u("T"), T); gl.uniform1f(u("P"), P); gl.uniform2f(u("O"), o[0], o[1]); gl.uniform2f(u("M"), m[0], m[1]);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); copiar(cv);
    },
    nevoa: function (cv, k, T, m) { abrir(cv); tela(nevoa); var u = nevoa.u; gl.uniform2f(u("R"), cv.width, cv.height); gl.uniform1f(u("T"), T); gl.uniform1f(u("K"), k); gl.uniform2f(u("M"), m[0], m[1]); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); copiar(cv); },
    padrao: function (cv, o) {
      /* so a faixa visivel (o.y0, o.h) e desenhada */
      abrir({ width: cv.width, height: o.h }); tela(padrao); var u = padrao.u; if (o.gl !== gl) { o.gl = gl; o.t = textura(o.img || { data: new Uint8Array([0, 0, 0, 255]), w: 1, h: 1 }, 3); } gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, o.t); gl.uniform1i(u("I"), 3);
      gl.uniform2f(u("R"), cv.width, cv.height); gl.uniform1f(u("T"), o.T); gl.uniform1f(u("S"), o.S); gl.uniform1f(u("A"), o.img ? o.img.height / o.img.width : 1); gl.uniform1f(u("N"), o.N); gl.uniform1f(u("F"), o.F || 0); gl.uniform1f(u("K"), o.img ? 8 * cv.width / o.img.width : 1); gl.uniform1f(u("E"), o.E); gl.uniform2f(u("M"), o.m[0], o.m[1]);
      gl.uniform4fv(u("J"), o.J); gl.uniform4fv(u("Z1"), o.Z[0] || [0, 0, 0, 0]); gl.uniform4fv(u("Z2"), o.Z[1] || [0, 0, 0, 0]); gl.uniform3fv(u("C1"), o.C[0]); gl.uniform3fv(u("C2"), o.C[1]); gl.uniform1f(u("Y0"), o.y0); gl.uniform1f(u("H0"), o.h); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      var x = cv.getContext("2d"); x.clearRect(0, o.y0, cv.width, o.h); x.drawImage(off, 0, off.height - o.h, cv.width, o.h, 0, o.y0, cv.width, o.h);
    },
    vidro: function (cv, o) { abrir(cv); tela(vidro); foto(o, vidro); var u = vidro.u; gl.uniform2f(u("R"), cv.width, cv.height); gl.uniform1f(u("T"), o.T); gl.uniform1f(u("H"), o.x); gl.uniform3f(u("S"), o.S[0], o.S[1], o.S[2]); gl.uniform3f(u("F"), o.F[0], o.F[1], o.F[2]); gl.uniformMatrix3fv(u("G"), false, giro(o.g[0], o.g[1], o.g[2])); gl.uniform4f(u("Q"), o.Q[0], o.Q[1], o.Q[2], o.Q[3]); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); copiar(cv); },
    buraco: function (cv, o) { abrir(cv); tela(buraco); var u = buraco.u; gl.uniform2f(u("R"), cv.width, cv.height); gl.uniform1f(u("T"), o.T); gl.uniform1f(u("D"), o.D); gl.uniform1f(u("G"), o.G); gl.uniform2f(u("M"), o.m[0], o.m[1]); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); copiar(cv); },
    particulas: function (cv, o) {
      if (o.gl !== gl) { o.gl = gl; o.bf = []; o.bs = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, o.bs); gl.bufferData(gl.ARRAY_BUFFER, o.sorte, gl.STATIC_DRAW); }
      function bf(i) { if (!o.bf[i]) { o.bf[i] = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, o.bf[i]); gl.bufferData(gl.ARRAY_BUFFER, o.formas[i], gl.STATIC_DRAW); } return o.bf[i]; }
      abrir(cv); tela(clarao); var u = clarao.u; gl.uniform2f(u("R"), cv.width, cv.height); gl.uniform1f(u("T"), o.T); gl.uniform4fv(u("C"), o.luz); gl.uniform3fv(u("D"), o.cruz); gl.uniform3fv(u("H"), o.cor); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      var p = pontos, ls = [["a", bf(o.i)], ["b", bf(o.j)], ["s", o.bs]].map(function (x, k) { var l = gl.getAttribLocation(p.p, x[0]); gl.bindBuffer(gl.ARRAY_BUFFER, x[1]); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 4, k < 2 ? gl.SHORT : gl.UNSIGNED_BYTE, true, 0, 0); return l; });
      gl.useProgram(p.p); u = p.u; gl.enable(gl.BLEND); gl.blendFuncSeparate(gl.ONE, gl.ONE, gl.ZERO, gl.ONE);
      gl.uniform1f(u("E"), o.e); gl.uniform1f(u("T"), o.T); gl.uniform1f(u("X"), o.px); gl.uniform1f(u("B"), o.bri); gl.uniform2f(u("R"), cv.width, cv.height);
      gl.uniformMatrix3fv(u("GA"), false, giro(o.ga[0], o.ga[1], o.ga[2])); gl.uniformMatrix3fv(u("GB"), false, giro(o.gb[0], o.gb[1], o.gb[2])); gl.uniform4fv(u("KA"), o.ka); gl.uniform4fv(u("KB"), o.kb);
      gl.drawArrays(gl.POINTS, 0, o.n); gl.disable(gl.BLEND); ls.forEach(function (l) { gl.disableVertexAttribArray(l); }); copiar(cv);
    },
    soltarTexto: function (tx) { if (tx && tx.t) tx.t.forEach(function (t) { gl.deleteTexture(t); }); },
    disco: function (cv, tipo, T, g, luz) {
      abrir(cv); tela(disco); var u = disco.u; gl.uniform2f(u("R"), cv.width, cv.height); gl.uniform1f(u("T"), T); gl.uniform1f(u("K"), tipo); gl.uniform2f(u("L"), luz[0], luz[1]); gl.uniformMatrix3fv(u("G"), false, giro(g[0], g[1], g[2])); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); copiar(cv);
    }
  };
  }
  criar();
})();
