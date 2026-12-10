/* Fond de la portada : une surface de latex noir qui ondule, avec reflets blancs
   et un reflet de la couleur d'accent. WebGL pur, rendu à basse résolution. */
(() => {
  'use strict';
  const canvas = document.getElementById('latex');
  if (!canvas) return;
  const gl = canvas.getContext('webgl', { antialias: false, alpha: false, depth: false, powerPreference: 'low-power' });
  if (!gl) { canvas.classList.add('sans-gl'); return; }

  const reduit = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fin = matchMedia('(hover: hover) and (pointer: fine)').matches;

  const vs = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
  const fs = `
precision mediump float;
uniform vec2 uRes;
uniform float uT;
uniform vec3 uAcc;
uniform vec3 uFond;
uniform vec2 uM;
float h(vec2 p){
  float t = uT;
  vec2 q = mat2(.88, -.47, .47, .88) * p;
  q.x += .55*sin(q.y*.55 + t*.21) + .25*sin(q.y*1.3 - t*.17);
  float v = sin(q.x*1.55 + .8*sin(q.y*.8 + t*.27)) * .6;
  v += sin(q.x*2.9 - q.y*.35 + t*.31 + 1.3*sin(q.y*.5 - t*.12)) * .22;
  v += sin(q.x*5.3 + q.y*.6 - t*.4) * .04;
  return v;
}
void main(){
  vec2 uv = gl_FragCoord.xy / uRes;
  vec2 p = (gl_FragCoord.xy - .5*uRes) / uRes.y * 4.2;
  float e = .01;
  float hx = (h(p+vec2(e,0.)) - h(p-vec2(e,0.))) / (2.*e);
  float hy = (h(p+vec2(0.,e)) - h(p-vec2(0.,e))) / (2.*e);
  vec3 n = normalize(vec3(-hx*.5, -hy*.5, 1.));
  vec3 v = vec3(0.,0.,1.);
  vec3 l1 = normalize(vec3(-.3 + uM.x*.45, .55 + uM.y*.35, .8));
  vec3 l2 = normalize(vec3(.65, -.4, .7));
  vec3 h1 = normalize(l1+v);
  vec3 h2 = normalize(l2+v);
  float s1 = pow(max(dot(n,h1),0.), 70.);
  float s1b = pow(max(dot(n,h1),0.), 12.);
  float s2 = pow(max(dot(n,h2),0.), 38.);
  float fr = pow(1. - max(n.z,0.), 2.);
  vec3 c = uFond;
  c += vec3(1.,.97,.94) * s1 * .95;
  c += vec3(1.) * s1b * .085;
  c += uAcc * s2 * .75;
  c += uAcc * fr * .1;
  float vig = smoothstep(1.25, .25, length((uv - vec2(.55,.5)) * vec2(1.,1.1)));
  c *= mix(.6, 1., vig);
  gl_FragColor = vec4(c, 1.);
}`;

  const compiler = (type, src) => {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { console.warn(gl.getShaderInfoLog(s)); return null; }
    return s;
  };
  const v = compiler(gl.VERTEX_SHADER, vs);
  const f = compiler(gl.FRAGMENT_SHADER, fs);
  if (!v || !f) { canvas.classList.add('sans-gl'); return; }
  const prog = gl.createProgram();
  gl.attachShader(prog, v); gl.attachShader(prog, f); gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { canvas.classList.add('sans-gl'); return; }
  gl.useProgram(prog);

  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, 'p');
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

  const U = {};
  ['uRes', 'uT', 'uAcc', 'uFond', 'uM'].forEach(n => { U[n] = gl.getUniformLocation(prog, n); });

  const hex = (s) => {
    s = s.trim().replace('#', '');
    if (s.length === 3) s = s.split('').map(c => c + c).join('');
    const n = parseInt(s, 16);
    return [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255];
  };
  const couleurs = () => {
    const cs = getComputedStyle(document.documentElement);
    gl.uniform3fv(U.uAcc, hex(cs.getPropertyValue('--accent') || '#ff6a1f'));
    const fond = hex(cs.getPropertyValue('--bg') || '#0b0908');
    gl.uniform3fv(U.uFond, fond.map(x => x * .9));
  };
  couleurs();

  const ECHELLE = .55;
  const taille = () => {
    const r = canvas.getBoundingClientRect();
    const w = Math.max(1, Math.round(r.width * ECHELLE));
    const hgt = Math.max(1, Math.round(r.height * ECHELLE));
    if (canvas.width !== w || canvas.height !== hgt) {
      canvas.width = w; canvas.height = hgt;
      gl.viewport(0, 0, w, hgt);
      gl.uniform2f(U.uRes, w, hgt);
    }
  };

  const souris = { x: 0, y: 0, tx: 0, ty: 0 };
  if (fin) {
    window.addEventListener('pointermove', e => {
      souris.tx = e.clientX / window.innerWidth * 2 - 1;
      souris.ty = -(e.clientY / window.innerHeight * 2 - 1);
    }, { passive: true });
  }

  let t = 6, dernier = performance.now(), actif = true, raf = 0;
  const dessiner = () => {
    taille();
    souris.x += (souris.tx - souris.x) * .04;
    souris.y += (souris.ty - souris.y) * .04;
    gl.uniform1f(U.uT, t);
    gl.uniform2f(U.uM, souris.x, souris.y);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  const boucle = (now) => {
    const dt = Math.min(.05, (now - dernier) / 1000);
    dernier = now;
    t += dt;
    dessiner();
    raf = actif ? requestAnimationFrame(boucle) : 0;
  };
  const lancer = () => {
    if (reduit) { dessiner(); return; }
    if (!raf && actif && !document.hidden) { dernier = performance.now(); raf = requestAnimationFrame(boucle); }
  };

  new IntersectionObserver(([en]) => { actif = en.isIntersecting; lancer(); }).observe(canvas);
  document.addEventListener('visibilitychange', lancer);
  window.addEventListener('resize', () => { if (reduit || !raf) dessiner(); });
  document.addEventListener('teinte', () => { couleurs(); dessiner(); });
  lancer();
})();
