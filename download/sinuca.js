// CLUBEX · mesa de sinuca (8-ball), v2.14
// A física roda igual em todo mundo (só soma, subtração, multiplicação, divisão e raiz: sem seno/cosseno, pra dar o mesmo resultado em qualquer aparelho).
// Quem dá a tacada manda o vetor; no fim, o jogador da vez manda a foto final das bolas e todos adotam. Assim o resultado é igual pra todos.
// Modos: 2 jogadores online (A e B sentam na mesa, o resto assiste) ou contra o BOT (offline, só você).
const W = 800, H = 400, R = 11, DT = 1 / 120;
const BOCAS = [[0, 0, 22], [W / 2, -6, 19], [W, 0, 22], [0, H, 22], [W / 2, H + 6, 19], [W, H, 22]];
const COR = ['#f4f4ec', '#f2c230', '#2a5ac8', '#d83a2a', '#6a2a9a', '#f28a1e', '#1f8a3a', '#7a1f1f', '#17151c'];
const grupoDe = n => n === 8 ? '8' : n < 8 ? 's' : 'l';
const NOMEG = { s: 'LISAS', l: 'LISTRADAS' };
let UI = null, S = { seats: { a: null, b: null, bot: false }, st: null }, ligado = false, anim = null, me = null, NETr = null, Er = null;

function rack() {
  const ordem = [1, 10, 3, 12, 8, 5, 14, 7, 11, 2, 9, 13, 6, 15, 4], b = [{ n: 0, x: W * .25, y: H / 2, vx: 0, vy: 0, d: false }];
  let k = 0; const x0 = W * .72, dx = R * 1.74, dy = R * 2.02;
  for (let c = 0; c < 5; c++) for (let r = 0; r <= c; r++) b.push({ n: ordem[k++], x: x0 + c * dx, y: H / 2 + (r - c / 2) * dy, vx: 0, vy: 0, d: false });
  return { balls: b, turn: 'a', grupos: { a: null, b: null }, mao: false, fase: 'jogo', msg: 'Quebra! Jogador A começa', venc: null, tiros: 0 };
}
const clona = bs => bs.map(b => Object.assign({}, b));

/* ---------- física ---------- */
function passo(bs, info) {
  let mexe = false;
  for (const b of bs) {
    if (b.d) continue;
    let sp = Math.sqrt(b.vx * b.vx + b.vy * b.vy);
    if (sp > 0) {
      if (sp < 5) { b.vx = b.vy = 0; continue; }
      const ns = sp - (55 + .5 * sp) * DT; if (ns <= 0) { b.vx = b.vy = 0; continue; }
      b.vx *= ns / sp; b.vy *= ns / sp; mexe = true;
      b.x += b.vx * DT; b.y += b.vy * DT;
      if (b.x < R) { b.x = R; b.vx = -b.vx * .8; } else if (b.x > W - R) { b.x = W - R; b.vx = -b.vx * .8; }
      if (b.y < R) { b.y = R; b.vy = -b.vy * .8; } else if (b.y > H - R) { b.y = H - R; b.vy = -b.vy * .8; }
      for (const p of BOCAS) { const dx = b.x - p[0], dy = b.y - p[1]; if (dx * dx + dy * dy < p[2] * p[2]) { b.d = true; b.vx = b.vy = 0; info.pocket.push(b.n); break; } }
    }
  }
  for (let i = 0; i < bs.length; i++) {
    const a = bs[i]; if (a.d) continue;
    for (let j = i + 1; j < bs.length; j++) {
      const c = bs[j]; if (c.d) continue;
      const dx = c.x - a.x, dy = c.y - a.y, d2 = dx * dx + dy * dy;
      if (d2 >= 4 * R * R || d2 === 0) continue;
      const d = Math.sqrt(d2), nx = dx / d, ny = dy / d, ov = (2 * R - d) / 2;
      a.x -= nx * ov; a.y -= ny * ov; c.x += nx * ov; c.y += ny * ov;
      const rv = (a.vx - c.vx) * nx + (a.vy - c.vy) * ny;
      if (rv > 0) { a.vx -= rv * nx * .98; a.vy -= rv * ny * .98; c.vx += rv * nx * .98; c.vy += rv * ny * .98; if (info.first === null && (a.n === 0 || c.n === 0)) info.first = a.n === 0 ? c.n : a.n; mexe = true; }
    }
  }
  return mexe;
}
function tacada(bs, t) { const q = bs[0], l = Math.sqrt(t.dx * t.dx + t.dy * t.dy) || 1, v = 120 + t.pw * 9.2; q.vx = t.dx / l * v; q.vy = t.dy / l * v; }
function simula(bs, t, max = 9000) { const info = { pocket: [], first: null }; tacada(bs, t); let i = 0; while (i++ < max && passo(bs, info)) { } return info; }

/* ---------- regras ---------- */
function julga(st, info, eu) {
  const ou = eu === 'a' ? 'b' : 'a', meu = st.grupos[eu], bs = st.balls;
  const antes = bs.filter(b => b.n !== 0 && b.n !== 8 && (!b.d || info.pocket.includes(b.n)));   // quem estava na mesa antes da tacada
  const resta = g => antes.filter(b => grupoDe(b.n) === g).length;
  const caiu = info.pocket.filter(n => n !== 0), cue = info.pocket.includes(0), oito = caiu.includes(8);
  let falta = cue, motivo = cue ? 'a branca caiu' : '';
  if (info.first === null) { falta = true; motivo = 'não tocou em nenhuma bola'; }
  else if (meu) { const g = grupoDe(info.first); if (!(g === meu || (g === '8' && resta(meu) === 0))) { falta = true; motivo = 'tocou na bola errada'; } }
  else if (info.first === 8) { falta = true; motivo = 'tocou na 8 com a mesa aberta'; }
  const out = { grupos: Object.assign({}, st.grupos), venc: null, msg: '', mao: false, turn: eu };
  if (oito) {
    const limpou = meu && resta(meu) === 0 && !cue && !falta;
    out.venc = limpou ? eu : ou; out.msg = limpou ? 'enfiou a 8: VITÓRIA!' : 'a 8 caiu cedo ou com falta: derrota'; return out;
  }
  if (!meu && !falta) { const c1 = caiu.find(n => n !== 8); if (c1) { const g = grupoDe(c1); out.grupos[eu] = g; out.grupos[ou] = g === 's' ? 'l' : 's'; } }
  const meuG = out.grupos[eu], acertou = !!meuG && caiu.some(n => grupoDe(n) === meuG);
  if (falta) { out.turn = ou; out.mao = true; out.msg = `FALTA (${motivo}). Bola na mão pro outro`; }
  else if (acertou) out.msg = 'encaçapou! joga de novo'; else { out.turn = ou; out.msg = caiu.length ? 'caiu bola do adversário' : 'não encaçapou'; }
  return out;
}

/* ---------- bot ---------- */
function bot(st) {
  const bs = st.balls, q = bs[0], meu = st.grupos.b, alvos = bs.filter(b => !b.d && b.n !== 0 && (meu ? (grupoDe(b.n) === meu || (b.n === 8 && !bs.some(o => !o.d && grupoDe(o.n) === meu))) : b.n !== 8));
  let melhor = null, pm = -1e9;
  const tenta = (dx, dy, pw) => {
    const c = clona(bs), info = simula(c, { dx, dy, pw }, 3500), r = julga(Object.assign({}, st, { balls: bs }), info, 'b');
    let pt = info.pocket.filter(n => n !== 0).length * 8 + (r.turn === 'b' ? 14 : 0) - (r.mao ? 60 : 0) + (r.venc === 'b' ? 1000 : r.venc ? -1000 : 0) + Math.random();
    if (pt > pm) { pm = pt; melhor = { dx, dy, pw }; }
  };
  for (const a of alvos) for (const p of BOCAS) {
    const px = p[0] === 0 ? 4 : p[0] === W ? W - 4 : p[0], py = p[1] === 0 ? 4 : p[1] === H ? H - 4 : p[1], vx = px - a.x, vy = py - a.y, l = Math.sqrt(vx * vx + vy * vy) || 1;
    const gx = a.x - vx / l * 2 * R, gy = a.y - vy / l * 2 * R, ax = gx - q.x, ay = gy - q.y, d = Math.sqrt(ax * ax + ay * ay);
    for (const j of [0, -.03, .03]) tenta(ax - ay * j, ay + ax * j, Math.min(92, 30 + (d + l) / 9));
  }
  for (let i = 0; i < 6; i++) tenta(Math.random() - .5, Math.random() - .5, 40 + Math.random() * 50);
  return melhor;
}

/* ---------- interface ---------- */
function montaUI() {
  if (UI) return UI;
  const css = document.createElement('style'); css.textContent = `
  #sinuca{position:fixed;inset:0;z-index:46;background:rgba(6,4,14,.96);display:none;flex-direction:column;align-items:center;justify-content:center;gap:6px;font-family:'VT323',monospace;color:#f4efdc;font-size:clamp(16px,2.8vmin,22px);padding:8px;box-sizing:border-box;touch-action:none}
  #sinuca.on{display:flex}
  #sinuca canvas{width:min(100%,calc((100vh - 150px)*2.05),1000px);aspect-ratio:2.05;background:#3a2412;border-radius:14px;touch-action:none;cursor:crosshair}
  #sinuca .barra{display:flex;gap:6px;flex-wrap:wrap;justify-content:center;align-items:center;width:min(100%,1000px)}
  #sinuca button{font:inherit;color:#f4efdc;background:#1d1836;border:2px solid #3d3468;border-radius:10px;padding:4px 12px;min-height:38px;cursor:pointer}
  #sinuca button:hover{border-color:#ffd94a}#sinuca button.go{background:#ffd94a;color:#191200;border-color:#ffd94a}
  #sinuca .msg{min-height:1.2em;color:#ffd94a;text-align:center}
  #sinuca input[type=range]{width:min(40vw,260px)}
  #sinuca .a{color:#7fd4ff}#sinuca .b{color:#ff8fb1}`;
  document.head.appendChild(css);
  const d = document.createElement('div'); d.id = 'sinuca';
  d.innerHTML = `<div class="barra"><b>SINUCA 8-BALL</b><span class="quem"></span><button data-a="a">Sentar como A</button><button data-a="b">Sentar como B</button><button data-a="bot">Jogar contra o BOT</button><button data-a="sair">Levantar</button><button data-a="fechar">✕ Fechar</button></div>
  <div class="msg"></div><canvas width="1000" height="500"></canvas>
  <div class="barra"><span>Força</span><input type="range" min="8" max="100" value="55"><button class="go" data-a="tacar">TACADA (Espaço)</button><span class="grp"></span></div>`;
  document.body.appendChild(d);
  UI = { d, cv: d.querySelector('canvas'), msg: d.querySelector('.msg'), quem: d.querySelector('.quem'), pw: d.querySelector('input'), grp: d.querySelector('.grp'), mira: null, mouse: null };
  UI.g = UI.cv.getContext('2d');
  for (const ev of ['mousedown', 'touchstart', 'keydown', 'keyup']) d.addEventListener(ev, e => { if (ev.startsWith('key')) { if (e.code === 'Space' && ev === 'keydown') { e.preventDefault(); tacar(); } if (e.code === 'Escape') fecha(); } e.stopPropagation(); }, ev === 'touchstart' ? { passive: true } : false);
  d.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const a = b.dataset.a; if (a === 'fechar') fecha(); else if (a === 'a' || a === 'b') sentar(a); else if (a === 'bot') jogaBot(); else if (a === 'sair') levanta(); else if (a === 'tacar') tacar(); });
  const pt = e => { const r = UI.cv.getBoundingClientRect(), t = e.touches ? e.touches[0] : e; return { x: (t.clientX - r.left) / r.width * 1000 - 100, y: (t.clientY - r.top) / r.height * 500 - 50 }; };
  const aponta = e => { const p = pt(e); UI.mouse = p; };
  UI.cv.addEventListener('mousemove', aponta); UI.cv.addEventListener('pointerdown', e => { aponta(e); const st = S.st; if (st && st.mao && minhaVez() && !anim) colocaBranca(UI.mouse); });
  UI.cv.addEventListener('touchmove', e => { aponta(e); e.preventDefault(); }, { passive: false });
  UI.cv.addEventListener('touchstart', e => { aponta(e); }, { passive: true });
  return UI;
}
const meuLado = () => S.seats.a === me.id ? 'a' : S.seats.b === me.id ? 'b' : null;
const minhaVez = () => { const st = S.st; if (!st || st.fase !== 'jogo') return false; return st.turn === 'a' ? S.seats.a === me.id : (S.seats.bot ? S.local : S.seats.b === me.id); };
const nomeLado = l => { const id = S.seats[l]; if (l === 'b' && S.seats.bot) return 'BOT'; const p = id && NETr.players.get(id); return p ? p.n : id ? id : '—'; };

function sentar(l) { if (S.local) return; NETr.toHost('sn.sentar', { l }); }
function levanta() { if (S.local) { S = { seats: { a: null, b: null, bot: false }, st: null }; return desenha(); } NETr.toHost('sn.sair', {}); }
function jogaBot() { if (anim) return; S = { local: true, seats: { a: me.id, b: 'BOT', bot: true }, st: rack() }; S.st.msg = 'Você começa a quebra! (vs BOT)'; desenha(); }
function fecha() { UI.d.classList.remove('on'); Er.lockPtr && !Er.isTouch && Er.lockPtr(); cancelAnimationFrame(UI.raf); }
function colocaBranca(p) {
  const st = S.st, q = st.balls[0]; const x = Math.max(R, Math.min(W - R, p.x)), y = Math.max(R, Math.min(H - R, p.y));
  if (st.balls.some(b => b.n !== 0 && !b.d && (b.x - x) ** 2 + (b.y - y) ** 2 < 4 * R * R)) return;
  q.x = x; q.y = y; q.d = false; q.vx = q.vy = 0; st.mao = false; st.msg = 'Mire e dê a tacada!';
  if (!S.local) NETr.say('sn.mao', { x, y });
}
function tacar() {
  const st = S.st; if (!st || anim || !minhaVez() || st.mao) return;
  const q = st.balls[0], m = UI.mouse; if (!m) return;
  const t = { dx: m.x - q.x, dy: m.y - q.y, pw: +UI.pw.value }; if (!t.dx && !t.dy) return;
  executa(t, meuLado() || 'a', true);
  if (!S.local) NETr.say('sn.tiro', t);
}
function executa(t, quem, sou) {
  const st = S.st; if (!st || anim) return;
  anim = { bs: clona(st.balls), t, quem, sou, info: { pocket: [], first: null }, n: 0 }; tacada(anim.bs, t); st.tiros++;
  if (Er.tone) Er.tone(200 + t.pw * 3, .08, .06, 'square');
}
function termina() {
  const a = anim, st = S.st; anim = null; if (!st) return;
  st.balls = a.bs; for (const b of st.balls) { b.vx = b.vy = 0; }
  if (a.sou) {
    const r = julga(st, a.info, a.quem); st.grupos = r.grupos; st.turn = r.turn; st.mao = r.mao; st.msg = r.msg; if (r.venc) { st.venc = r.venc; st.fase = 'fim'; }
    if (st.balls[0].d && !r.venc) { st.balls[0].d = false; st.balls[0].x = W * .25; st.balls[0].y = H / 2; }   // a branca volta pro lado esquerdo; o adversário reposiciona
    if (!S.local) NETr.say('sn.fim', { balls: st.balls.map(b => [b.n, +b.x.toFixed(2), +b.y.toFixed(2), b.d ? 1 : 0]), turn: st.turn, grupos: st.grupos, mao: st.mao, msg: st.msg, venc: st.venc, fase: st.fase });
    if (st.venc) fimDeJogo(st.venc);
  }
}
function fimDeJogo(l) {
  const eu = meuLado(); if (S.local) { if (l === 'a') NETr.stats('sinuca.vitorias_bot', 1); } else if (eu) { NETr.stats('sinuca.jogos', 1); if (eu === l) { NETr.stats('sinuca.vitorias', 1); NETr.stats('fichas', 4); } else NETr.stats('fichas', 1); }
  NETr.sfx && NETr.sfx('festa');
}
const adota = d => {
  const st = S.st; if (!st) return; if (anim) anim = null;
  st.balls = d.balls.map(([n, x, y, dd]) => ({ n, x, y, vx: 0, vy: 0, d: !!dd })); Object.assign(st, { turn: d.turn, grupos: d.grupos, mao: d.mao, msg: d.msg, venc: d.venc, fase: d.fase });
  if (d.venc) fimDeJogo(d.venc);
};
const snap = () => ({ seats: S.seats, st: S.st ? { balls: S.st.balls.map(b => [b.n, +b.x.toFixed(2), +b.y.toFixed(2), b.d ? 1 : 0]), turn: S.st.turn, grupos: S.st.grupos, mao: S.st.mao, msg: S.st.msg, venc: S.st.venc, fase: S.st.fase, tiros: S.st.tiros } : null });
const recebeSnap = d => { S.seats = d.seats; S.local = false; if (d.st) { S.st = Object.assign({ balls: [] }, d.st); S.st.balls = d.st.balls.map(([n, x, y, dd]) => ({ n, x, y, vx: 0, vy: 0, d: !!dd })); } else S.st = null; };

function ligaRede() {
  if (ligado) return; ligado = true;
  const N = NETr, host = () => N.isHost();
  N.on('sn.pede', () => { if (host()) N.say('sn.st', snap()); });
  N.on('sn.st', d => { if (!S.local) recebeSnap(d); });
  N.on('sn.sentar', (d, from) => {
    if (!host() || !d || !['a', 'b'].includes(d.l)) return;
    const o = d.l === 'a' ? 'b' : 'a'; if (S.seats[d.l] && S.seats[d.l] !== from) { return; } if (S.seats[o] === from) S.seats[o] = null;
    S.seats[d.l] = from; S.seats.bot = false;
    if (S.seats.a && S.seats.b && (!S.st || S.st.fase === 'fim')) S.st = rack();
    else if (!S.st || S.st.fase === 'fim') S.st = null;
    N.say('sn.st', snap()); recebeSnap(snap());
  });
  N.on('sn.sair', (d, from) => { if (host()) livra(from); });
  N.on('leave', (pl, id) => { if (host()) livra(id); });
  function livra(id) {
    let mexeu = false; for (const l of ['a', 'b']) if (S.seats[l] === id) { S.seats[l] = null; mexeu = true; if (S.st && S.st.fase === 'jogo') { S.st.fase = 'fim'; S.st.venc = l === 'a' ? 'b' : 'a'; S.st.msg = 'jogador saiu da mesa'; } }
    if (mexeu) { N.say('sn.st', snap()); recebeSnap(snap()); }
  }
  N.on('sn.tiro', (t, from) => { if (S.local || !S.st || S.st.fase !== 'jogo') return; const l = S.seats.a === from ? 'a' : S.seats.b === from ? 'b' : null; if (l && l === S.st.turn && !anim && t && isFinite(t.dx) && isFinite(t.dy) && isFinite(t.pw)) executa({ dx: +t.dx, dy: +t.dy, pw: Math.max(5, Math.min(100, +t.pw)) }, l, false); });
  N.on('sn.fim', d => { if (!S.local) adota(d); });
  N.on('sn.mao', d => { if (S.local || !S.st) return; const q = S.st.balls[0]; q.x = +d.x; q.y = +d.y; q.d = false; S.st.mao = false; });
}

/* ---------- desenho ---------- */
function desenha() {
  if (!UI || !UI.d.classList.contains('on')) return;
  const g = UI.g, s = 1, ox = 100, oy = 50;
  g.clearRect(0, 0, 1000, 500);
  g.fillStyle = '#4a2c16'; g.beginPath(); g.roundRect ? g.roundRect(0, 0, 1000, 500, 40) : g.rect(0, 0, 1000, 500); g.fill();
  g.fillStyle = '#188a4a'; g.fillRect(ox - 14, oy - 14, W + 28, H + 28);
  g.strokeStyle = '#0e5a2e'; g.lineWidth = 4; g.strokeRect(ox - 14, oy - 14, W + 28, H + 28);
  g.fillStyle = '#0a0a0a'; for (const p of BOCAS) { g.beginPath(); g.arc(ox + p[0], oy + p[1], p[2] * .85, 0, 6.2832); g.fill(); }
  g.strokeStyle = 'rgba(255,255,255,.18)'; g.lineWidth = 2; g.beginPath(); g.moveTo(ox + W * .25, oy); g.lineTo(ox + W * .25, oy + H); g.stroke();
  const st = S.st, bs = anim ? anim.bs : st && st.balls;
  if (bs) for (const b of bs) {
    if (b.d) continue; const x = ox + b.x, y = oy + b.y;
    g.fillStyle = 'rgba(0,0,0,.3)'; g.beginPath(); g.arc(x + 3, y + 4, R, 0, 6.2832); g.fill();
    const cor = COR[b.n === 0 ? 0 : b.n === 8 ? 8 : (b.n - 1) % 7 + 1];
    g.fillStyle = b.n > 8 ? '#f4f4ec' : cor; g.beginPath(); g.arc(x, y, R, 0, 6.2832); g.fill();
    if (b.n > 8) { g.save(); g.beginPath(); g.arc(x, y, R, 0, 6.2832); g.clip(); g.fillStyle = cor; g.fillRect(x - R, y - R * .55, R * 2, R * 1.1); g.restore(); }
    if (b.n) { g.fillStyle = '#fff'; g.beginPath(); g.arc(x, y, R * .45, 0, 6.2832); g.fill(); g.fillStyle = '#111'; g.font = '11px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(b.n, x, y + .5); }
    g.fillStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.arc(x - 3.5, y - 3.5, 2.4, 0, 6.2832); g.fill();
  }
  // mira
  if (st && !anim && st.fase === 'jogo' && minhaVez() && UI.mouse) {
    const q = st.balls[0], m = UI.mouse;
    if (st.mao) { g.strokeStyle = '#ffd94a'; g.setLineDash([6, 6]); g.beginPath(); g.arc(ox + Math.max(R, Math.min(W - R, m.x)), oy + Math.max(R, Math.min(H - R, m.y)), R + 2, 0, 6.2832); g.stroke(); g.setLineDash([]); }
    else if (!q.d) {
      const dx = m.x - q.x, dy = m.y - q.y, l = Math.sqrt(dx * dx + dy * dy) || 1, ux = dx / l, uy = dy / l, pw = +UI.pw.value;
      g.strokeStyle = 'rgba(255,255,255,.7)'; g.setLineDash([8, 8]); g.lineWidth = 2; g.beginPath(); g.moveTo(ox + q.x, oy + q.y); g.lineTo(ox + q.x + ux * 360, oy + q.y + uy * 360); g.stroke(); g.setLineDash([]);
      const rec = 18 + pw * .7; g.strokeStyle = '#e8c890'; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); g.moveTo(ox + q.x - ux * rec, oy + q.y - uy * rec); g.lineTo(ox + q.x - ux * (rec + 260), oy + q.y - uy * (rec + 260)); g.stroke();
    }
  }
  // texto
  const A = nomeLado('a'), B = nomeLado('b'), eu = meuLado();
  UI.quem.innerHTML = `<span class="a">A: ${esc(A)}${eu === 'a' ? ' (você)' : ''}</span> × <span class="b">B: ${esc(B)}${eu === 'b' ? ' (você)' : ''}</span>`;
  UI.msg.textContent = !st ? (S.seats.a || S.seats.b ? 'Esperando o segundo jogador sentar...' : 'Sente como A ou B, ou jogue contra o BOT.') : st.fase === 'fim' ? `🏆 ${nomeLado(st.venc)} venceu! ${st.msg}` : `Vez de ${nomeLado(st.turn)} · ${st.msg}`;
  UI.grp.textContent = st && st.grupos.a ? `A: ${NOMEG[st.grupos.a]} · B: ${NOMEG[st.grupos.b]}` : st ? 'mesa aberta' : '';
  for (const b of UI.d.querySelectorAll('[data-a=a],[data-a=b]')) b.style.display = S.local ? 'none' : '';
  UI.d.querySelector('[data-a=tacar]').disabled = !minhaVez() || !!anim || (st && st.mao);
}
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
let botT = 0;
function laco() {
  UI.raf = requestAnimationFrame(laco);
  if (anim) { for (let i = 0; i < 3; i++) { const m = passo(anim.bs, anim.info); anim.n++; if (!m || anim.n > 9000) { termina(); break; } } }
  else if (S.local && S.st && S.st.fase === 'jogo' && S.st.turn === 'b') {
    botT += 1 / 60; if (botT > 1.1) { botT = 0; const st = S.st; if (st.mao) { st.mao = false; st.balls[0].d = false; st.balls[0].x = W * .25; st.balls[0].y = H / 2; } const t = bot(st); S.st.msg = 'BOT pensando...'; executa(t, 'b', true); }
  } else botT = 0;
  desenha();
}

export function abrirSinuca(E, NET) {
  Er = E; NETr = NET; me = NET.me; montaUI(); ligaRede();
  UI.d.classList.add('on'); try { document.exitPointerLock && document.exitPointerLock(); } catch (e) {}
  E.soltarTeclas && E.soltarTeclas();
  if (!NET.isHost()) NET.toHost('sn.pede', {}); else if (!S.local) { NET.say('sn.st', snap()); }
  cancelAnimationFrame(UI.raf); laco();
}
export const _sinuca = { rack, simula, julga, passo, W, H, R };
