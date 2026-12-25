// TEXTURAS de natureza (v1.12), sem emenda e com sorteio próprio: não gastam o E.rnd das fases, então os mapas sorteados continuam os mesmos.
//   sebe(g, w, h) folhas miúdas · casca(g, w, h) tronco com sulcos, nós e musgo · terra(g, w, h, tons) chão batido com pedrinhas e folhas
const dado = s => () => (s = s * 16807 % 2147483647) / 2147483647;
// repete o desenho nas bordas: o que sai de um lado entra no outro
const volta = (g, w, h, x, y, r, f) => { for (const dx of x < r ? [0, w] : x > w - r ? [0, -w] : [0]) for (const dy of y < r ? [0, h] : y > h - r ? [0, -h] : [0]) { g.save(); g.translate(x + dx, y + dy); f(); g.restore(); } };
export function sebe(g, w, h, tons = ['#10261a', '#17351f', '#1f4627', '#2a5a30', '#3a7238', '#4f8a42']) {
  const R = dado(71); g.fillStyle = '#0b1a11'; g.fillRect(0, 0, w, h); const n = w * h / 13;
  for (let i = 0; i < n; i++) { const k = i / n, x = R() * w, y = R() * h, a = R() * 6.283, l = 3 + R() * 3.4, c = tons[Math.min(tons.length - 1, (k * tons.length * .85 + R() * 1.2) | 0)];
    volta(g, w, h, x, y, 8, () => { g.rotate(a); g.fillStyle = 'rgba(3,10,6,.4)'; g.beginPath(); g.ellipse(.7, 1, l, l * .5, 0, 0, 7); g.fill(); g.fillStyle = c; g.beginPath(); g.moveTo(-l, 0); g.quadraticCurveTo(0, -l * .75, l, 0); g.quadraticCurveTo(0, l * .75, -l, 0); g.fill(); g.fillStyle = 'rgba(210,255,170,.13)'; g.beginPath(); g.moveTo(-l, 0); g.quadraticCurveTo(0, -l * .75, l, 0); g.fill(); }); }
}
export function casca(g, w, h, tons = ['#150c06', '#20130a', '#2e1c10', '#3e2817', '#50361f']) {
  const R = dado(113); g.fillStyle = tons[1]; g.fillRect(0, 0, w, h); const onda = (x, y, f) => x + Math.sin(y / h * 6.283 + f) * 1.6 + Math.sin(y / h * 12.566 + f * 2) * .9;
  for (let i = 0; i < w * .95; i++) { const x = R() * w, f = R() * 6, l = .6 + R() * 2.2, c = tons[(R() * tons.length) | 0]; for (const dx of [0, w, -w]) { g.strokeStyle = c; g.lineWidth = l; g.beginPath(); for (let y = 0; y <= h; y += 4) g.lineTo(onda(x, y, f) + dx, y); g.stroke(); } }
  for (let i = 0; i < w * .3; i++) { const x = R() * w, y = R() * h, k = 4 + R() * 14; volta(g, w, h, x, y, 20, () => { g.fillStyle = 'rgba(4,2,1,.8)'; g.beginPath(); g.ellipse(0, 0, .9, k / 2, 0, 0, 7); g.fill(); g.fillStyle = 'rgba(190,130,80,.16)'; g.fillRect(1, -k / 2, 1, k); }); }
  for (let i = 0; i < 2; i++) { const x = w * (.27 + i * .5), y = h * (.3 + i * .42); volta(g, w, h, x, y, 12, () => { for (let r = 9; r > 1; r -= 2) { g.strokeStyle = r % 4 > 2 ? tons[0] : tons[4]; g.lineWidth = 1.3; g.beginPath(); g.ellipse(0, 0, r * .7, r, 0, 0, 7); g.stroke(); } g.fillStyle = '#080402'; g.beginPath(); g.ellipse(0, 0, 2, 3.4, 0, 0, 7); g.fill(); }); }
  for (let i = 0; i < w * .55; i++) { const x = R() * w, y = R() * h; volta(g, w, h, x, y, 4, () => { g.fillStyle = ['rgba(62,84,38,.5)', 'rgba(84,104,48,.35)', 'rgba(40,58,28,.55)'][i % 3]; g.beginPath(); g.ellipse(0, 0, 1 + R() * 2.4, .8 + R() * 1.6, R() * 3, 0, 7); g.fill(); }); }
}
export function terra(g, w, h, { base = '#35532a', manchas = ['#2c4623', '#456a33', '#3d5e2c', '#4a3a22'], folhas = ['#5a7a30', '#6a4a26', '#7a6a2e'], pedra = '#5a5a4a' } = {}) {
  const R = dado(211); g.fillStyle = base; g.fillRect(0, 0, w, h);
  for (let i = 0; i < w * h / 60; i++) { const x = R() * w, y = R() * h, r = 1.5 + R() * 4.5; volta(g, w, h, x, y, 7, () => { g.globalAlpha = .4; g.fillStyle = manchas[(R() * manchas.length) | 0]; g.beginPath(); g.ellipse(0, 0, r, r * (.5 + R() * .4), R() * 3, 0, 7); g.fill(); g.globalAlpha = 1; }); }
  for (let i = 0; i < w * h / 34; i++) { g.fillStyle = manchas[(R() * manchas.length) | 0]; g.fillRect(R() * w | 0, R() * h | 0, 1, 1 + R() * 2 | 0); }
  for (let i = 0; i < w * h / 420; i++) { const x = R() * w, y = R() * h; volta(g, w, h, x, y, 5, () => { g.rotate(R() * 6.283); const l = 1.6 + R() * 1.8; g.fillStyle = 'rgba(0,0,0,.3)'; g.beginPath(); g.ellipse(.5, .7, l, l * .5, 0, 0, 7); g.fill(); g.fillStyle = i % 5 === 0 ? pedra : folhas[i % folhas.length]; g.beginPath(); g.ellipse(0, 0, l, l * (i % 5 === 0 ? .8 : .45), 0, 0, 7); g.fill(); }); }
}
// asfalto com brita, remendo e trinca · tabuas(g, w, h, n, tons) convés ou assoalho com veio, prego e nó
export function asfalto(g, w, h, tons = ['#3a3a40', '#2f2f35', '#46464c', '#525258', '#28282d'], trinca = '#1c1c20') {
  const R = dado(307); g.fillStyle = tons[0]; g.fillRect(0, 0, w, h); for (let i = 0; i < w * h / 300; i++) { const x = R() * w, y = R() * h, r = 5 + R() * 11; volta(g, w, h, x, y, 17, () => { g.globalAlpha = .22; g.fillStyle = tons[1 + (R() * 2 | 0)]; g.beginPath(); g.ellipse(0, 0, r, r * .6, R() * 3, 0, 7); g.fill(); g.globalAlpha = 1; }); }
  for (let i = 0; i < w * h / 6; i++) { g.fillStyle = tons[1 + (R() * 4 | 0)]; g.globalAlpha = .35 + R() * .5; g.fillRect(R() * w | 0, R() * h | 0, 1, 1); } g.globalAlpha = 1;
  for (let i = 0; i < 3; i++) { let x = w * (.2 + R() * .6), y = h * (.2 + R() * .6), a = R() * 6.283; g.strokeStyle = trinca; g.lineWidth = 1; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 9; k++) { a += (R() - .5) * 1.5; x = Math.max(2, Math.min(w - 2, x + Math.cos(a) * w * .045)); y = Math.max(2, Math.min(h - 2, y + Math.sin(a) * h * .045)); g.lineTo(x, y); } g.stroke(); }
}
export function tabuas(g, w, h, n, tons, deitada) {
  const R = dado(401), L = (deitada ? h : w) / n, C = deitada ? w : h; g.save(); if (deitada) { g.translate(0, h); g.rotate(-Math.PI / 2); }
  for (let i = 0; i < n; i++) { const x = i * L, e = (R() * C) | 0; g.fillStyle = tons[(R() * tons.length) | 0]; g.fillRect(x, 0, L, C); for (let k = 0; k < L * .9; k++) { const vx = x + 1 + R() * (L - 2), f = R() * 6; g.strokeStyle = R() < .6 ? 'rgba(20,8,2,.2)' : 'rgba(255,220,170,.1)'; g.lineWidth = .8; g.beginPath(); for (let y = 0; y <= C; y += 6) g.lineTo(Math.min(x + L - 1, Math.max(x + 1, vx + Math.sin(y / C * 6.283 + f) * 1.1)), y); g.stroke(); }
    if (R() < .5) { const ny = R() * C; g.strokeStyle = 'rgba(20,8,2,.45)'; for (let r = 1; r < 3.6; r++) { g.beginPath(); g.ellipse(x + L * .5, ny, r * .7, r * 1.3, 0, 0, 7); g.stroke(); } }
    g.fillStyle = 'rgba(8,3,1,.75)'; g.fillRect(x, 0, 1, C); g.fillRect(x, e, L, 1); g.fillStyle = 'rgba(255,225,180,.14)'; g.fillRect(x + 1, 0, 1, C); g.fillStyle = 'rgba(10,6,4,.8)'; for (const q of [-4, 4]) for (const s of [.25, .75]) g.fillRect(x + L * s | 0, (e + q + C) % C, 1, 1); } g.restore();
}
// papel(g, w, h, { base, faixa, flor, claro }) papel de parede antigo, listrado, com ramalhetes · persa(g, w, h, cores) tapete com barra e medalhão
export function papel(g, w, h, { base, faixa, flor, claro, n = 4, mancha = 'rgba(60,40,15,.1)' }) {
  const R = dado(503), L = w / n; g.fillStyle = base; g.fillRect(0, 0, w, h);
  for (let i = 0; i < n; i++) { g.fillStyle = faixa; g.fillRect(i * L, 0, L * .42, h); g.fillStyle = claro; g.fillRect(i * L + L * .42, 0, 1, h); g.fillRect(i * L - 1, 0, 1, h); }
  const ramo = (x, y, e) => volta(g, w, h, x, y, 14 * e, () => { g.scale(e, e); g.strokeStyle = flor; g.lineWidth = 1; g.beginPath(); g.moveTo(0, 9); g.quadraticCurveTo(-1, 3, 0, 0); g.stroke(); g.fillStyle = flor; for (const s of [-1, 1]) for (const [a, b] of [[4, 5], [3.4, 1]]) { g.beginPath(); g.ellipse(s * a, b, 3, 1.3, s * -.6, 0, 7); g.fill(); } for (let k = 0; k < 5; k++) { const a = k * 1.2566 - 1.57; g.beginPath(); g.arc(Math.cos(a) * 2.4, -4 + Math.sin(a) * 2.4, 1.7, 0, 7); g.fill(); } g.fillStyle = claro; g.beginPath(); g.arc(0, -4, 1.3, 0, 7); g.fill(); });
  for (let i = 0; i < n; i++) for (let k = 0; k < 4; k++) ramo((i + .71) * L, (k + (i % 2 ? .5 : 0) + .25) * h / 4, L / 34);
  for (let i = 0; i < w * h / 26; i++) { g.fillStyle = i % 2 ? 'rgba(0,0,0,.035)' : 'rgba(255,255,255,.04)'; g.fillRect(R() * w, R() * h, 1, 1 + R() * 2); } for (let i = 0; i < 5; i++) { const x = R() * w, y = R() * h, r = 8 + R() * 14; volta(g, w, h, x, y, 24, () => { const q = g.createRadialGradient(0, 0, 0, 0, 0, r); q.addColorStop(0, mancha); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.fillRect(-r, -r, r * 2, r * 2); }); }
}
export function persa(g, w, h, [fundo, barra, ouro, azul], passo = 12) {
  const R = dado(601); g.fillStyle = barra; g.fillRect(0, 0, w, h); g.fillStyle = fundo; g.fillRect(passo, passo, w - passo * 2, h - passo * 2); g.strokeStyle = ouro; g.lineWidth = 1.5; for (const d of [3, passo - 2, passo + 3]) g.strokeRect(d, d, w - d * 2, h - d * 2);
  const los = (x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.moveTo(x, y - r); g.lineTo(x + r, y); g.lineTo(x, y + r); g.lineTo(x - r, y); g.fill(); }; for (let x = passo; x <= w - passo + 1; x += passo) for (const y of [passo / 2 + .5, h - passo / 2 - .5]) los(x, y, 2.6, ouro); for (let y = passo; y <= h - passo + 1; y += passo) for (const x of [passo / 2 + .5, w - passo / 2 - .5]) los(x, y, 2.6, ouro);
  const m = Math.min(w, h) * .3; for (let cy = h > w * 1.6 ? w / 2 : h / 2; cy < h; cy += w) { for (const [k, c] of [[1, azul], [.84, ouro], [.76, fundo], [.5, azul], [.3, ouro], [.18, fundo]]) los(w / 2, cy, m * k, c); for (const sx of [-1, 1]) for (const sy of [-1, 1]) { los(w / 2 + sx * m * .86, cy + sy * m * .86, m * .2, azul); los(w / 2 + sx * m * .86, cy + sy * m * .86, m * .1, ouro); } if (h <= w * 1.6) break; }
  for (let i = 0; i < w * h / 3; i++) { g.fillStyle = i % 2 ? 'rgba(0,0,0,.07)' : 'rgba(255,230,190,.05)'; g.fillRect(R() * w | 0, R() * h | 0, 1, 1); } g.fillStyle = 'rgba(0,0,0,.06)'; for (let y = 0; y < h; y += 2) g.fillRect(0, y, w, 1);
}
