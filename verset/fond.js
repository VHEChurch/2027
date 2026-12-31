// Lumiere de la Traversee (WebGL leger) et poussiere d'or (canvas 2D).
const calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
export function fond(cv) {
  const gl = cv.getContext('webgl', { alpha: false, antialias: false, powerPreference: 'low-power' }); if (!gl) { cv.remove(); return; }
  const V = 'attribute vec2 p;varying vec2 v;void main(){v=p;gl_Position=vec4(p,0,1);}', F = `precision highp float;varying vec2 v;uniform float t,A;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float b(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*n(p);p=mat2(1.6,1.2,-1.2,1.6)*p+3.1;a*=.5;}return s;}
void main(){vec2 q=v*vec2(max(A,.62),1.);vec3 T=vec3(.753,.361,.2),C=vec3(.902,.812,.639);
 vec3 c=mix(vec3(.33,.115,.052),vec3(.105,.034,.020),smoothstep(.0,1.7,length((q-vec2(0.,.15))*vec2(.8,1.))));
 float f=b(q*1.1+vec2(t*.03,-t*.02)+b(q*.9-t*.025)*1.5);c*=mix(.66,1.4,smoothstep(.22,.78,f));
 vec2 e=q-vec2(.1*sin(t*.2),1.55);float d=length(e),a=atan(e.x,-e.y);
 float r=n(vec2(a*9.+t*.07,t*.05))*.5+n(vec2(a*19.-t*.09,9.+t*.06))*.25+n(vec2(a*4.+t*.04,17.))*.25;r=pow(smoothstep(.28,.92,r),1.6);
 c+=mix(T,C,.5)*r*exp(-d*.68)*.85;c+=T*.42*exp(-length((q-vec2(0.,1.25))*vec2(.55,1.))*1.7);
 for(int i=0;i<3;i++){float k=float(i);float y=-.62-.13*k+.13*sin(q.x*(1.2+.3*k)+t*(.22+.05*k)+k*2.)+.05*sin(q.x*2.7-t*.3+k);float w=q.y-y;c+=mix(T,C,.3+.3*k)*(exp(-abs(w)*150.)*.34+exp(w*7.)*step(w,0.)*.085);}
 c*=1.-.45*smoothstep(.7,1.9,length(v));float m=max(c.r,max(c.g,c.b));c*=m>.7?(.7+.2*tanh_((m-.7)/.2))/m:1.;gl_FragColor=vec4(c+(h(gl_FragCoord.xy+fract(t))-.5)/170.,1.);}`.replace('void main(){vec2 q', 'float tanh_(float x){float e=exp(2.*x);return (e-1.)/(e+1.);}\nvoid main(){vec2 q');
  const P = gl.createProgram(); for (const [k, s] of [[gl.VERTEX_SHADER, V], [gl.FRAGMENT_SHADER, F]]) { const o = gl.createShader(k); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) { console.warn(gl.getShaderInfoLog(o)); cv.remove(); return; } gl.attachShader(P, o); }
  gl.linkProgram(P); gl.useProgram(P); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.bindAttribLocation(P, 0, 'p'); const l = gl.getAttribLocation(P, 'p'); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 2, gl.FLOAT, false, 0, 0);
  const uT = gl.getUniformLocation(P, 't'), uA = gl.getUniformLocation(P, 'A'); let w = 0, hh = 0, ech = .5, der = 0, lent = 0;
  const taille = () => { w = innerWidth; hh = cv.clientHeight || innerHeight; cv.width = Math.max(2, w * ech | 0); cv.height = Math.max(2, hh * ech | 0); gl.viewport(0, 0, cv.width, cv.height); gl.uniform1f(uA, w / hh); };
  addEventListener('resize', () => { if (innerWidth !== w || Math.abs(innerHeight - hh) > 120) taille(); }); taille();
  const dessine = ms => { gl.uniform1f(uT, 20 + ms / 1000); gl.drawArrays(gl.TRIANGLES, 0, 3); }; dessine(0); if (calme) return;
  (function tour(ms) { requestAnimationFrame(tour); if (document.hidden || ms - der < 30) return; if (der && ms - der > 75 && ++lent > 25 && ech > .25) { ech *= .7; lent = 0; taille(); } der = ms; dessine(ms); })(0);
}
export function poussiere(cv) {
  const x = cv.getContext('2d'); let w, h, k; const L = [], T = ['#fff3cf', '#f3cf86', '#e2a24c', '#d9713d', '#e6cfa3'];
  const taille = () => { k = Math.min(devicePixelRatio || 1, 2); w = innerWidth; h = cv.clientHeight || innerHeight; cv.width = w * k; cv.height = h * k; }; addEventListener('resize', taille); taille();
  const flot = [...Array(calme ? 0 : 34)].map(() => ({ x: Math.random(), y: Math.random(), r: .5 + Math.random() * 1.4, v: .006 + Math.random() * .014, p: Math.random() * 7 })); let der = performance.now();
  (function tour(ms) { requestAnimationFrame(tour); const dt = Math.min(.05, (ms - der) / 1000); der = ms; if (document.hidden || dt <= 0) return; x.setTransform(k, 0, 0, k, 0, 0); x.clearRect(0, 0, w, h);
    for (const f of flot) { f.y -= f.v * dt; if (f.y < -.02) f.y = 1.02; x.globalAlpha = .12 + .5 * Math.max(0, Math.sin(ms / 900 + f.p)) ** 2; x.fillStyle = '#ffe3a8'; x.beginPath(); x.arc((f.x + .012 * Math.sin(ms / 2600 + f.p)) * w, f.y * h, f.r, 0, 7); x.fill(); }
    for (let i = L.length; i--;) { const p = L[i]; p.a += dt; if (p.a > p.d) { L.splice(i, 1); continue; } const f = Math.exp(-2.1 * dt); p.vx *= f; p.vy = p.vy * f + p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; const u = p.a / p.d; x.globalAlpha = (1 - u) ** 1.2 * (p.c ? .35 + .65 * Math.abs(Math.cos(p.a * p.w)) : .6 + .4 * Math.sin(p.a * 30 + p.w)); x.fillStyle = p.k; if (p.c) { x.save(); x.translate(p.x, p.y); x.rotate(p.a * p.w * .4); x.scale(1, Math.max(.12, Math.abs(Math.cos(p.a * p.w)))); x.fillRect(-p.r * 1.7, -p.r, p.r * 3.4, p.r * 2); x.restore(); } else { x.beginPath(); x.arc(p.x, p.y, p.r * (1 - u * .5), 0, 7); x.fill(); } }
    x.globalAlpha = 1; })(der);
  return { eclat(cx, cy, n = 160, f = 1) { if (calme) n = 24; for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, v = (90 + 900 * Math.random() ** 1.6) * f, c = Math.random() < .42; L.push({ x: cx, y: cy, vx: Math.cos(a) * v, vy: Math.sin(a) * v * .85 - 90 * f, g: c ? 150 : 70, a: 0, d: 1 + Math.random() * 2.1, r: c ? 2.2 + Math.random() * 2.6 : .8 + Math.random() * 1.9, c, w: 4 + Math.random() * 9, k: T[Math.random() * T.length | 0] }); } } };
}
export const mouvementReduit = calme;
