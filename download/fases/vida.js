// VIDA NAS VILAS (v1.9.0): moradores que andam, param, sentam, reagem a você e conversam entre si em balões. Serve a Vila do Precipício (vilarejo.js) e a vila dos Acerolitos (vila.js).
// Nasceu do Pingo: ele continua com a volta dele na praça (tipo 'proprio'), aqui só entra nas conversas. As falas moram em vida-falas.js.
//   const V = criaVida(E, L, { x0, x1, z0, z1, pode: () => true });
//   V.npc('id', { g, hit, col, alt, cor, tipo, vel, pontos: [[x, z, 'olha' | 'senta' | 'mexe', altura]...], falas, reage, livre: () => true })
//     tipo 'anda' (rotas entre os pontos) · 'balcao' (vai e volta em linha reta, atrás do balcão) · 'fica' (não sai do lugar) · 'proprio' (quem move é a fase; V pede pausa por g.userData.fica)
//     hit = a caixa de interação, que acompanha · col = o círculo de colisão (E.circle), que acompanha
//   V.conversas([{ ids: ['a', 'b'], falas: [[0, 'texto'], [1, 'texto']], encontro: 1, longe: 7, se: () => true }])
//     encontro: só acontece quando os dois se cruzam · longe: conversam gritando, sem se aproximar, até esta distância
//   V.tick(dt) todo quadro · V.sai() no L.exit
// Nada aqui mexe em missão: com conversa, escolha ou cena aberta, todo mundo para e os balões somem. Quem está perto de você não anda.
const U = Math.random, CEL = .4, LIVRE = .28 + .32;
let CSS = false;

export function criaVida(E, L, o) {
  const { THREE } = E, S = E.state, P = E.player.pos, N = {}, lista = [], papos = [], v = new THREE.Vector3(), w = new THREE.Vector3(), ray = new THREE.Raycaster();
  if (!CSS) { CSS = true; const s = document.createElement('style'); s.textContent = `
    #vida{position:absolute;inset:0;z-index:3;pointer-events:none;overflow:hidden} body.cine #vida,#wrap:has(#dlg.on) #vida{display:none}
    .balao{position:absolute;left:0;top:0;max-width:min(38%,300px);width:max-content;box-sizing:border-box;font-family:'VT323',monospace;font-size:clamp(14px,calc(2.75vmin*var(--leg,1)),25px);line-height:1.08;color:#1c1426;background:#fbf3dc;border:3px solid #1c1426;box-shadow:0 0 0 2px var(--c,#ffd27a),3px 4px 0 2px rgba(0,0,0,.35);padding:.22em .55em .3em;opacity:0;transition:opacity .35s linear;text-align:center;will-change:transform}
    .balao::after{content:'';position:absolute;left:50%;bottom:-10px;margin-left:-6px;width:12px;height:9px;background:#fbf3dc;clip-path:polygon(0 0,100% 0,50% 100%);} .balao::before{content:'';position:absolute;left:50%;bottom:-15px;margin-left:-9px;width:18px;height:12px;background:#1c1426;clip-path:polygon(0 0,100% 0,50% 100%)}
    .balao.on{opacity:1}`; document.head.appendChild(s); }
  const tela = document.createElement('div'); tela.id = 'vida'; document.getElementById('wrap').appendChild(tela);

  /* ---------- o chão: uma grade com o que está livre, montada uma vez, sem contar os próprios moradores ---------- */
  let G = null; const W = Math.ceil((o.x1 - o.x0) / CEL), H = Math.ceil((o.z1 - o.z0) / CEL), px = c => o.x0 + (c % W + .5) * CEL, pz = c => o.z0 + (Math.floor(c / W) + .5) * CEL;
  const cel = (x, z) => { const i = Math.floor((x - o.x0) / CEL), j = Math.floor((z - o.z0) / CEL); return i < 0 || j < 0 || i >= W || j >= H ? -1 : j * W + i; };
  function monta() { const meus = new Set(lista.map(n => n.col).filter(Boolean)), todos = L.circles; L.circles = todos.filter(c => !meus.has(c)); G = new Uint8Array(W * H); for (let c = 0; c < G.length; c++) G[c] = E.blocked(px(c), pz(c)) ? 0 : 1; L.circles = todos; }
  const livre = (x, z) => { const c = cel(x, z); return c >= 0 && G[c] === 1; };
  function perto(x, z, r = 2.4) { if (livre(x, z)) return cel(x, z); let m = -1, d = r; for (let a = 0; a < 24; a++) for (let k = CEL; k < r; k += CEL) { const X = x + Math.sin(a / 24 * 6.283) * k, Z = z + Math.cos(a / 24 * 6.283) * k; if (livre(X, Z) && k < d) { d = k; m = cel(X, Z); } } return m; }
  const reta = (ax, az, bx, bz) => { const d = Math.hypot(bx - ax, bz - az), n = Math.ceil(d / (CEL * .5)); for (let i = 1; i <= n; i++) if (!livre(ax + (bx - ax) * i / n, az + (bz - az) * i / n)) return false; return true; };
  function caminho(ax, az, bx, bz) {   // busca em largura na grade e depois corta os cantos
    const a = perto(ax, az), b = perto(bx, bz); if (a < 0 || b < 0) return null; if (a === b) return [[px(b), pz(b)]];
    const de = new Int32Array(W * H).fill(-1), q = [b]; de[b] = b; for (let i = 0; i < q.length && de[a] < 0; i++) { const c = q[i], x = c % W; for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]]) { if (x + dx < 0 || x + dx >= W) continue; const n = c + dx + dz * W; if (n < 0 || n >= G.length || !G[n] || de[n] >= 0 || (dx && dz && (!G[c + dx] || !G[c + dz * W]))) continue; de[n] = c; q.push(n); } }
    if (de[a] < 0) return null; const r = []; for (let c = a; c !== b; c = de[c]) r.push([px(c), pz(c)]); r.push([px(b), pz(b)]);
    const s = []; let i = 0; while (i < r.length - 1) { let j = r.length - 1; while (j > i + 1 && !reta(...r[i], ...r[j])) j--; s.push(r[j]); i = j; } return s;
  }

  /* ---------- os balões ---------- */
  function balao(n, txt, seg) {
    cala(n); const el = document.createElement('div'); el.className = 'balao'; el.style.setProperty('--c', n.cor); el.textContent = txt; tela.appendChild(el); n.bal = { el, t: seg || 1.5 + txt.length * .058, vis: 0, tapa: 0 }; poe(n, 0);
    const d = Math.hypot(n.g.position.x - P.x, n.g.position.z - P.z); if (E.ac() && d < 14) for (let k = 0; k < Math.min(5, 1 + txt.length / 9); k++) E.tone(n.tom + (k * 53) % 90, .035, .011 * (1 - d / 14), 'square', null, k * .075); return n.bal.t;
  }
  function cala(n) { if (n.bal) { const e = n.bal.el; n.bal = null; e.classList.remove('on'); setTimeout(() => e.remove(), 400); } }
  function poe(n, dt) {
    const b = n.bal, c = E.camera, q = n.g.position; if (dt) { b.t -= dt; if (b.t <= 0) return cala(n); } v.set(q.x, q.y + n.alt * Math.abs(n.g.scale.y) + .16, q.z); const d = v.distanceTo(c.position);
    if ((b.tapa -= dt) <= 0) { b.tapa = .3; w.copy(v).setY(v.y - .35).sub(c.position); const l = w.length(); ray.set(c.position, w.normalize()); ray.far = Math.max(.1, l - .7); b.muro = ray.intersectObjects(L.occluders, false).length > 0; }
    v.project(c); const on = v.z < 1 && Math.abs(v.x) < 1.05 && Math.abs(v.y) < 1.15 && d < 15 && !b.muro; if (b.vis !== on) { b.vis = on; b.el.classList.toggle('on', on); } if (v.z >= 1) return;
    const X = v.x / (1 + (v.y / 5.5) ** 2), Y = v.y / (1 + (v.x / 4.5) ** 2), k = Math.max(.72, Math.min(1.05, 1.18 - d * .034)), lw = tela.clientWidth, lh = tela.clientHeight, bw = b.w || (b.w = b.el.offsetWidth), bh = b.h || (b.h = b.el.offsetHeight);   // a mesma curva de tela do shader final
    const x = Math.max(bw * k / 2 + 6, Math.min(lw - bw * k / 2 - 6, (X * .5 + .5) * lw)), y = Math.max(bh * k + 6, (.5 - Y * .5) * lh); b.el.style.transform = `translate(${(x - bw / 2).toFixed(1)}px,${(y - bh - 12).toFixed(1)}px) scale(${k.toFixed(3)})`; b.el.style.transformOrigin = '50% 100%';
  }

  /* ---------- cada morador ---------- */
  function npc(id, d) {
    const n = N[id] = Object.assign({ id, tipo: 'anda', vel: 1, alt: 1.2, cor: '#ffd27a', pontos: [], falas: [], reage: [], tom: 420 + U() * 260 }, d); if (n.tom2) n.tom = n.tom2;
    Object.assign(n, { est: 'para', t: 1 + U() * 7, rota: null, papo: null, viu: -99, solo: 12 + U() * 30, trava: 0, ip: 0, vira: 1, usos: {}, y0: n.g.position.y, dh: n.hit && !n.presa ? [n.hit.position.x - n.g.position.x, n.hit.position.z - n.g.position.z] : null, casa: [n.g.position.x, n.g.position.z], sent: 0 });
    if (n.tipo === 'balcao') n.casa = n.pontos[0]; if (n.sentado) { n.est = 'senta'; n.t = 10 + U() * 14; n.banco = n.sentado; n.sent = 1; } lista.push(n); G = null; return n;
  }
  const solta = n => !n.livre || n.livre(), dist = (a, b) => Math.hypot(a.g.position.x - b.g.position.x, a.g.position.z - b.g.position.z), aoJog = n => Math.hypot(n.g.position.x - P.x, n.g.position.z - P.z);
  function olhaPara(n, x, z) { const c = E.camera.position, q = n.g.position, dx = x - q.x, dz = z - q.z, l = (c.z - q.z) * dx - (c.x - q.x) * dz; if (Math.abs(l) > .12) n.vira = l > 0 ? 1 : -1; }   // para que lado da tela fica (x, z)
  function vai(n, x, z, fim) { if (n.tipo === 'balcao') { n.rota = [[x, z]]; } else { const de = n.g.position; n.rota = caminho(de.x, de.z, x, z); if (!n.rota) return false; } n.est = 'anda'; n.fim = fim || null; n.trava = 0; return true; }
  function escolhe(n) {
    if (n.pontos.length < 2 || (n.tipo !== 'anda' && n.tipo !== 'balcao')) { n.t = 6 + U() * 8; return; }
    let i = n.ip; while (i === n.ip) i = U() * n.pontos.length | 0; const p = n.pontos[i]; if (lista.some(m => m !== n && Math.hypot(m.g.position.x - p[0], m.g.position.z - p[1]) < .8)) { n.t = 1 + U() * 2; return; }   // já tem gente lá
    n.ip = i; if (!vai(n, p[0], p[1], p)) n.t = 4;
  }
  function chega(n) { const p = n.fim; n.rota = null; n.fim = null; n.est = 'para'; n.t = 4 + U() * 9; if (!p) return; if (p[2] === 'senta') { n.est = 'senta'; n.banco = p; n.t = 12 + U() * 16; } else if (p[2]) { n.est = p[2]; n.t = 3 + U() * 3.5; } }
  function poeCorpo(n, dt, t) {
    const q = n.g.position; if (n.col) { n.col.x = q.x; n.col.z = q.z; } if (n.dh) { n.hit.position.x = q.x + n.dh[0]; n.hit.position.z = q.z + n.dh[1]; }
    if (n.rijo) return; const alvo = n.est === 'senta' ? 1 : 0; n.sent += (alvo - n.sent) * Math.min(1, dt * 6); let sy = 1 - n.sent * .13; if (n.est === 'mexe') sy -= Math.abs(Math.sin(t * 3.2)) * .13; n.g.scale.y = sy; const sx = n.g.scale.x; n.g.scale.x = Math.abs(sx) < .02 && Math.sign(sx) !== n.vira ? n.vira * .03 : sx + (n.vira - sx) * Math.min(1, dt * 11);   // vira como papel
    if (n.semY) return; const anda = n.est === 'anda' && !n.parou; n.pulo = Math.max(0, (n.pulo || 0) - dt * 2.6); q.y = n.y0 + (n.banco && n.sent > .02 ? n.sent * (n.banco[3] ?? .3) : 0) + (anda ? Math.abs(Math.sin(t * 7.5 * n.vel + n.solo0)) * .07 : 0) + Math.sin(n.pulo * Math.PI) * .22;
  }
  function passo(n, dt, t) {
    const q = n.g.position; n.solo0 ??= U() * 6; n.parou = false; const dj = aoJog(n);
    // você chegou perto: ele repara
    if (dj < 3 && L.t - n.viu > 28 && !n.papo) { n.viu = L.t; n.pulo = 1; olhaPara(n, P.x, P.z); if (n.reage.length && U() < .6 && !n.bal && (!n.quieto || !n.quieto())) diz(n, n.reage, 'r'); } else if (dj < 3) n.viu = Math.max(n.viu, L.t - 20);
    if (n.papo) return conversa(n, dt);
    if (n.est === 'anda') return anda(n, dt);
    if (n.est === 'senta' && n.banco) { q.x += (n.banco[0] - q.x) * Math.min(1, dt * 5); q.z += (n.banco[1] - q.z) * Math.min(1, dt * 5); }
    if (n.est === 'olha' && Math.floor(n.t * 1.1) !== Math.floor((n.t + dt) * 1.1)) n.vira = -n.vira;
    if ((n.solo -= dt) <= 0) { n.solo = 26 + U() * 34; if (n.falas.length && dj < 13 && !n.bal && !ativos() && (!n.quieto || !n.quieto())) diz(n, n.falas, 's'); }
    if ((n.t -= dt) <= 0 && (dj > 1.9 || n.t < -8)) { if (dj <= 1.9) n.fura = L.t + 5; if (n.est === 'senta') { n.est = 'para'; n.t = .6; const c = perto(q.x, q.z); if (c >= 0) { n.rota = [[px(c), pz(c)]]; n.est = 'anda'; n.fim = null; n.levanta = 1; } } else escolhe(n); }
  }
  function diz(n, l, k) { const u = n.usos[k] || (n.usos[k] = []); if (u.length >= l.length) u.length = 0; const r = l.map((_, i) => i).filter(i => !u.includes(i)), i = r[U() * r.length | 0]; u.push(i); balao(n, l[i]); }   // passa por todas antes de repetir
  function anda(n, dt) {
    const q = n.g.position, a = n.rota[0]; if (!a) return chega(n); const dx = a[0] - q.x, dz = a[1] - q.z, l = Math.hypot(dx, dz); if (l < .06) { n.rota.shift(); if (!n.rota.length) chega(n); return; }
    const ux = dx / l, uz = dz / l, s = Math.min(l, n.vel * dt), jx = P.x - q.x, jz = P.z - q.z, dj = Math.hypot(jx, jz), nx = q.x + ux * s, nz = q.z + uz * s;
    const outro = lista.find(m => { if (m === n) return false; const x = m.g.position.x - q.x, z = m.g.position.z - q.z, d = Math.hypot(x, z); return d < .85 && x * ux + z * uz > 0; });
    if ((dj < 1.9 && !(n.fura > L.t && jx * ux + jz * uz < .3 * dj)) || Math.hypot(P.x - nx, P.z - nz) < LIVRE + .12 || (outro && n.trava < 1.6)) { n.parou = true; n.trava += dt; if (dj < 1.9) olhaPara(n, P.x, P.z); if (n.trava > 4 && !n.vem) { n.rota = null; n.est = 'para'; n.t = 1.5 + U() * 2; n.fim = null; } return; }
    if (!outro) n.trava = 0; q.x = nx; q.z = nz; if (l > .3) olhaPara(n, a[0], a[1]);
  }

  /* ---------- as conversas entre eles ---------- */
  const emPapo = new Set(), ativos = () => emPapo.size; let prox = 3 + U() * 3, hist = [], tEnc = 0;
  const podeFalar = n => n && !n.papo && solta(n) && !(n.quieto && n.quieto()) && aoJog(n) > 1.2 && n.est !== 'mexe' && !(n.est === 'anda' && n.levanta);
  const conversas = l => { for (const c of l) papos.push({ usos: 0, ult: -999, ...c }); };
  function comeca(c) {
    const [a, b] = c.ids.map(i => N[i]), K = { c, n: [a, b], i: 0, t: 0, fase: 'vem', lim: 24 }; for (const n of K.n) cala(n); let vem = null; const d = dist(a, b);
    if (d > (c.longe || 2)) { vem = a.tipo === 'anda' ? a : b.tipo === 'anda' ? b : null; const p = vem === a ? b : a; if (!vem || c.longe) return false; let m = null; for (let k = 0; k < 12; k++) { const an = k / 12 * 6.283, x = p.g.position.x + Math.sin(an) * 1.25, z = p.g.position.z + Math.cos(an) * 1.25, l = Math.hypot(x - vem.g.position.x, z - vem.g.position.z); if (livre(x, z) && (!m || l < m[2]) && Math.hypot(x - P.x, z - P.z) > 1) m = [x, z, l]; } if (!m && p.tipo === 'balcao') { const k = perto(p.g.position.x, p.g.position.z + 1.6, 1.6); if (k >= 0) m = [px(k), pz(k)]; } if (!m) return false; const est = vem.est; if (!vai(vem, m[0], m[1])) { vem.est = est; return false; } vem.vem = 1; } else K.fase = 'fala';
    c.usos++; c.ult = L.t; hist.push(c); if (hist.length > Math.min(8, papos.length >> 1)) hist.shift(); a.papo = b.papo = K; K.vem = vem; emPapo.add(K); for (const n of K.n) if (n !== vem) { if (n.est === 'anda') { n.est = 'para'; n.rota = null; n.fim = null; } n.g.userData.fica = 1; } return true;
  }
  function acaba(K) { if (!emPapo.delete(K)) return; for (const n of K.n) { n.papo = null; n.vem = 0; n.g.userData.fica = 0; if (n.est === 'anda') { n.est = 'para'; n.rota = null; } n.t = Math.max(n.est === 'senta' ? n.t : 0, 1.2 + U() * 3); n.solo = Math.max(n.solo, 14); } prox = 3 + U() * 5; }
  function conversa(n, dt) { const K = n.papo; if (K.vem === n && K.fase === 'vem') { if (n.est === 'anda') anda(n, dt); if (n.est !== 'anda') { K.fase = 'fala'; K.t = .35; } } }
  function tickPapo(K, dt) {
    const [a, b] = K.n; if (!solta(a) || !solta(b)) return acaba(K); if (K.fase === 'vem') { if ((K.lim -= dt) <= 0) acaba(K); return; }
    olhaPara(a, b.g.position.x, b.g.position.z); olhaPara(b, a.g.position.x, a.g.position.z); if (dist(a, b) > (K.c.longe || 3.4) + 1) return acaba(K);
    if ((K.t -= dt) > 0) return; if (K.i >= K.c.falas.length) return acaba(K); const [q, txt] = K.c.falas[K.i++], n = K.n[q]; cala(K.n[1 - q]); n.pulo = 1; K.t = balao(n, txt) + .25;
  }
  function dirige(dt) {
    if ((tEnc -= dt) <= 0) { tEnc = .5; if (!ativos()) for (const c of papos) { if (!c.encontro || L.t - c.ult < 240 || (c.se && !c.se())) continue; const [a, b] = c.ids.map(i => N[i]); if (podeFalar(a) && podeFalar(b) && dist(a, b) < 2 && aoJog(a) < 16 && comeca(c)) return; } }   // os que só acontecem quando se cruzam
    if ((prox -= dt) > 0 || ativos()) return; prox = 2.5; const l = papos.filter(c => !c.encontro && !hist.includes(c) && (!c.se || c.se()) && c.ids.every(i => podeFalar(N[i])) && c.ids.some(i => aoJog(N[i]) < 15)); if (!l.length) return;
    const m = Math.min(...l.map(c => c.usos)), r = l.filter(c => c.usos === m); comeca(r[U() * r.length | 0]);
  }

  let quieto = false;
  function tick(dt) {
    const para = !!(S.dlg || S.cine || S.choosing) || (o.pode && !o.pode()); if (para) { if (!quieto) { quieto = true; for (const K of [...emPapo]) acaba(K); lista.forEach(cala); } return; } quieto = false; if (!G) monta(); const t = L.t;
    for (const n of lista) { if (!solta(n)) { if (n.est !== 'solto') { n.est = 'solto'; n.rota = null; cala(n); if (n.col) n.col.x = 9999; n.vira = 1; } if (n.bal) poe(n, dt); continue; } if (n.est === 'solto') { n.est = 'para'; n.t = 3; } if (n.levanta && n.est !== 'anda') n.levanta = 0; passo(n, dt, t); poeCorpo(n, dt, t); if (n.bal) poe(n, dt); }
    for (const K of [...emPapo]) tickPapo(K, dt); dirige(dt);
  }
  return { npc, conversas, tick, sai() { lista.forEach(cala); tela.remove(); }, tem: id => !!N[id], N, lista, papos, comeca: i => comeca(papos[i]), caminho, livre, get grade() { if (!G) monta(); return G; }, get ativos() { return [...emPapo]; }, balao: (id, t) => balao(N[id], t) };
}
