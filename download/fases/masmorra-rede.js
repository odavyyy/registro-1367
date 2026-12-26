// A MASMORRA EM GRUPO (v1.14.0), em cima da sala do multijogador (net.js). Jogando sozinho nada daqui roda: G.on = false e G.lider() = true.
// Quem manda é o LÍDER do grupo (o primeiro que entrou na antessala), não o anfitrião da sala. Ele cuida dos inimigos, das ondas e das portas e manda dez retratos por segundo; os outros desenham.
// Cada um cuida só do seu corpo: quem confere se VOCÊ foi atingido é a sua tela (assim a esquiva responde na hora). Dano em inimigo vai para o líder.
// Vida, arma, melhorias, itens, pontos, moedas e a bota são de cada um. Se o líder sai, o próximo da lista assume a sala onde ela estava. Todas as mensagens são mas.*
import { INIMIGOS, ARMAS } from './masmorra-dados.js';
const TIPOS = Object.keys(INIMIGOS), n2 = v => Math.round(v * 100) / 100, num = v => Number.isFinite(+v) ? +v : 0, ESPERA = 15, ESCOLHA = 30, MSG = ['l', 'c', 'e', 's', 'z', 't', 'g', 'd', 'f', 'h', 'm', 'v', 'p', 'j', 'r', 'q', 'w', 'y', 'x', 'o', 'a'];
export function instalaRede(X) {
  const { E, L, R } = X, pos = E.player.pos, N = E.net, G = { on: false, lobby: false, g: '', ordem: [], mem: new Map(), sala: new Map(), t0: 0 }, eu = () => N && N.me ? N.me.id : 'eu';
  G.pode = () => !!(N && N.ativo && N.room && !N.room.offline); G.junto = () => G.pode() && N.players.size > 1; G.lider = () => !G.on || G.ordem[0] === eu(); G.n = () => G.on ? G.ordem.length : 1; G.eu = eu; G.nome = id => { const p = N.players.get(id); return p ? p.n : '?'; };
  const manda = G.manda = (k, d) => { if (G.on) N.say('mas.' + k, { ...d, g: G.g }); }, ouve = (k, fn, livre) => N && N.on('mas.' + k, (d, de) => { if (!d || typeof d !== 'object' || de === eu()) return; if (livre || G.on && d.g === G.g && G.mem.has(de)) fn(d, de); }), doLider = fn => (d, de) => { if (de === G.ordem[0]) fn(d, de); };
  // os outros jogadores de pé: { id, x, z }
  G.outros = () => { const r = []; if (G.on) for (const [id, m] of G.mem) if (id !== eu() && !m.caido) { const p = N.players.get(id); if (p && p.f === 'masmorra') r.push({ id, x: p.x, z: p.z }); } return r; };

  /* ---------- antessala ---------- */
  let tL = 0; G.entra = () => { G.lobby = true; G.t0 = N.now(); G.sala.clear(); tL = 0; }; G.sai = () => { if (G.lobby) N.say('mas.l', { sai: 1 }); G.lobby = false; G.sala.clear(); };
  G.lista = () => { const agora = performance.now(), r = [{ id: eu(), t: G.t0, a: G.arma }]; for (const [id, s] of G.sala) if (agora - s.ult < 4500 && N.players.has(id)) r.push({ id, ...s }); return r.sort((a, b) => a.t - b.t || (a.id < b.id ? -1 : 1)); };
  G.comeca = () => { const ids = G.lista().map(s => s.id).slice(0, 8), d = { g: eu() + '.' + (Date.now() % 1e7), ids, ...X.sorteio(ids.length) }; N.say('mas.c', d); inicia(d); };
  function inicia(d) { G.lobby = false; G.on = true; G.g = d.g; G.ordem = d.ids.slice(); G.mem.clear(); for (const id of d.ids) G.mem.set(id, { hp: 100, max: 100, caido: 0, via: '', longe: 0, a: (G.sala.get(id) || {}).a }); G.sala.clear(); N.pExtra.z2 = d.g; G.via = ''; G.tVia = 0; tS = 0; X.comecaGrupo(d); }
  G.fim = avisa => { if (!G.on) return; if (avisa) manda('x', {}); G.on = false; G.g = ''; G.ordem = []; G.mem.clear(); if (N) N.pExtra.z2 = undefined; };
  function perde(id) { if (!G.mem.has(id)) return; const era = G.ordem[0] === id, nome = G.nome(id); G.mem.delete(id); G.ordem = G.ordem.filter(i => i !== id); X.faixa('', nome === '?' ? 'Alguém saiu. O grupo continua.' : `${nome} ${X.tr('saiu. O grupo continua.')}`); if (era && G.lider()) X.assume(); }

  /* ---------- mensagens ---------- */
  ouve('l', (d, de) => { if (d.sai) G.sala.delete(de); else G.sala.set(de, { t: num(d.t), a: ARMAS[d.a] ? d.a : '', ult: performance.now() }); if (G.lobby) X.lobbyMudou(); }, 1);
  ouve('c', (d, de) => { if (G.lobby && Array.isArray(d.ids) && d.ids.includes(eu()) && d.ids[0] === de) inicia(d); }, 1);
  G.novaSala = () => { for (const m of G.mem.values()) m.via = ''; G.via = ''; G.tVia = 0; }; ouve('e', doLider(d => X.entraCom(d)));
  ouve('s', doLider(d => { if (d.k === R.sc && Array.isArray(d.e)) { R.filaN = num(d.q); X.retrato(d.e.map(a => ({ id: a[0], tipo: TIPOS[a[1]], x: num(a[2]), z: num(a[3]), y: num(a[4]), est: a[5], hp: num(a[6]) / 1000, pad: a[7], fl: num(a[8]), esc: num(a[9]) || 1, t: num(a[10]), av: a[11], no: num(a[12]) })).filter(e => e.tipo)); } }));
  ouve('z', (d, de) => { if (d.o && (d.o.meu || de === G.ordem[0])) X.zona({ ...d.o, dono: d.o.did ? R.ini.find(e => e.id === d.o.did) : undefined, vis: d.o.meu ? 1 : 0, rede: 1 }); }); ouve('t', (d, de) => { if (d.o && (d.o.meu || de === G.ordem[0])) X.tiro({ ...d.o, vis: d.o.meu ? 1 : 0, rede: 1, de }); });
  ouve('g', doLider(d => X.golpe(num(d.x), num(d.z), num(d.r), num(d.d), { ef: d.ef, cor: d.cor, mudo: d.mudo, rede: 1 }))); ouve('d', doLider(d => { if (d.a === eu()) X.machuca(num(d.d), num(d.x), num(d.z), d.ef); }));
  ouve('f', (d, de) => { if (!G.lider()) return; const e = R.ini.find(q => q.id === d.i); if (e && e.vivo) X.aplica(e, Math.min(5000, Math.max(0, num(d.d))), d.o || {}, de); }); ouve('h', (d, de) => { if (!G.lider() || !d.s) return; const e = R.ini.find(q => q.id === d.i); if (e && e.vivo) X.poeSt(e, d.s); });
  ouve('m', doLider(d => { const e = R.ini.find(q => q.id === d.i); if (e && e.vivo) X.morreu(e, d); })); ouve('v', doLider(d => { if (R.fase === 'luta' || R.fase === 'entra') X.vence(d.p); }));
  ouve('p', (d, de) => { const m = G.mem.get(de); m.via = d.v === 'seg' ? 'seg' : 'main'; if (!G.tVia) G.tVia = ESPERA; }); ouve('j', (d, de) => { const m = G.mem.get(de), antes = m.caido; m.hp = num(d.h); m.max = num(d.m) || 100; m.caido = d.c ? 1 : 0; if (ARMAS[d.a]) m.a = d.a; if (m.caido && !antes && R.fase === 'luta') X.faixa('', `${G.nome(de)} ${X.tr('caiu! Chegue perto para levantar.')}`); });
  ouve('r', (d, de) => { if (d.a === eu() && R.caido) X.levanta(.4, G.nome(de)); }); ouve('q', d => X.quebra(d.i)); ouve('w', doLider(d => X.clima(d.c, num(d.t), 1))); ouve('y', doLider(d => X.viraFluxo(num(d.i), 1))); ouve('o', doLider(d => X.som(d.s, .8, 1)));
  ouve('x', (d, de) => perde(de)); ouve('a', (d, de) => { const p = N.players.get(de), m = G.mem.get(de); if (!p) return; p.ge = { nome: d.n, t0: performance.now() / 1000, seg: num(d.s) || .4 }; if (ARMAS[d.a]) m.a = d.a; if (d.h) X.faixa('', `${p.n}: ${X.tr(d.h)}`); else if (!ARMAS[m.a || 'pente'].tiro && d.n !== 'rola') X.arcoDe(p.x, p.z, p.r, m.a || 'pente'); });

  /* ---------- o que o líder conta ---------- */
  const limpo = o => { const r = {}; for (const k in o) { const v = o[k]; if (k === 'dono') { if (v) r.did = v.id; } else if (typeof v === 'number') r[k] = Math.abs(v) < 1e5 ? n2(v) : v; else if (v !== undefined && typeof v !== 'function' && k !== 's' && k !== 'm') r[k] = v; } return r; };
  G.zona = o => manda('z', { o: limpo(o) }); G.tiro = o => manda('t', { o: limpo(o) }); G.golpe = (x, z, r, d, o) => manda('g', { x: n2(x), z: n2(z), r: n2(r), d: n2(d), ef: o.ef, cor: o.cor, mudo: o.mudo }); G.dano = (id, d, x, z, ef) => manda('d', { a: id, d: n2(d), x: n2(x), z: n2(z), ef });
  G.fere = (e, d, o) => manda('f', { i: e.id, d: n2(d), o: limpo(o) }); G.st = (e, s) => manda('h', { i: e.id, s: limpo(s) }); G.gesto = (n, s, h) => manda('a', { n, s: n2(s), a: R.arma, h });
  const BIT = ['sob', 'prot', 'lento', 'gelado', 'quei', 'ven', 'molha', 'cego', 'preso', 'flutua']; G.BIT = BIT;
  G.retrato = () => R.ini.filter(e => e.vivo).map(e => [e.id, TIPOS.indexOf(e.tipo), n2(e.x), n2(e.z), n2(e.y), e.est, Math.round(e.hp / e.max * 1000), e.pad || '', BIT.reduce((s, k, i) => s | (e[k] > 0 ? 1 << i : 0), 0), n2(e.esc || 1), n2(e.t), e.av.visible ? [n2(e.av.position.x), n2(e.av.position.z), n2(e.rA || 1)] : 0, e.no || 0]);

  /* ---------- a cada quadro ---------- */
  let tS = 0, tJ = 0, salva = 0, quem = null; const eH = document.createElement('div'); eH.className = 'gr'; G.placar = eH;
  G.tick = dt => {
    if (G.lobby) { if ((tL -= dt) <= 0) { tL = 1; N.say('mas.l', { t: G.t0, a: G.arma }); X.lobbyMudou(); } if (!G.junto()) X.lobbyMudou(); }
    if (!G.on) { if (eH.childElementCount) eH.innerHTML = ''; return; }
    for (const id of G.ordem.slice()) if (id !== eu()) { const p = N.players.get(id), m = G.mem.get(id); if (!p) perde(id); else if (p.f !== 'masmorra' || p.z2 !== undefined && p.z2 !== G.g) { if ((m.longe += dt) > 4) perde(id); } else m.longe = 0; } if (R.fase === 'fim' || R.fase === 'menu') return;
    if (G.lider() && R.fase === 'luta' && (tS -= dt) <= 0) { tS = .1; manda('s', { k: R.sc, q: R.fila.length, e: G.retrato() }); }
    if ((tJ -= dt) <= 0) { tJ = .3; manda('j', { h: Math.ceil(R.hp), m: R.m.vida, c: R.caido ? 1 : 0, a: R.arma }); placar(); }
    // levantar quem caiu: ficar perto. Cada queda da pessoa demora mais
    let alvo = null; if (!R.caido && R.fase === 'luta') for (const [id, m] of G.mem) if (m.caido && id !== eu()) { const p = N.players.get(id); if (p && Math.hypot(p.x - pos.x, p.z - pos.z) < 1.7) alvo = id; }
    if (alvo) { if (quem !== alvo) { quem = alvo; salva = 0; } const m = G.mem.get(alvo), T = 2.6 + 1.4 * (m.quedas || 0); salva += dt; X.mostraSalva(Math.min(1, salva / T), G.nome(alvo)); if (salva >= T) { m.quedas = (m.quedas || 0) + 1; m.caido = 0; manda('r', { a: alvo }); E.sfx.chime(); quem = null; X.mostraSalva(0); } } else if (quem) { quem = null; X.mostraSalva(0); }
    if (R.caido && R.fase === 'luta' && [...G.mem].every(([id, m]) => id === eu() || m.caido)) { X.todosCairam(); return; }
    // a porta: passa quando todo mundo chegou, ou quinze segundos depois do primeiro
    if (R.fase === 'limpa') { if (R.tela && (R.tEsc = (R.tEsc || 0) + dt) > ESCOLHA) X.escolheSozinho(); if (G.tVia > 0) G.tVia -= dt; if (G.lider()) { const v = G.ordem.map(id => id === eu() ? G.via : (G.mem.get(id) || {}).via), foi = v.filter(Boolean); if (foi.length && (foi.length >= v.length || G.tVia <= 0)) X.entra(foi.filter(k => k === 'seg').length > foi.length / 2 ? 'seg' : 'main'); } } else R.tEsc = 0;
  };
  G.pronto = via => { if (G.via === via) return; G.via = via; manda('p', { v: via }); if (!G.tVia) G.tVia = ESPERA; };
  G.faltam = () => { const f = G.ordem.filter(id => id === eu() ? !G.via : !(G.mem.get(id) || {}).via).length; return f ? `${X.tr('Esperando o grupo')} (${G.ordem.length - f}/${G.ordem.length}) ${Math.ceil(Math.max(0, G.tVia))}s` : ''; };
  function placar() { eH.innerHTML = ''; for (const id of G.ordem) { if (id === eu()) continue; const m = G.mem.get(id), l = document.createElement('div'), b = document.createElement('span'), k = document.createElement('i'), c = document.createElement('u'); l.className = m.caido ? 'cai' : ''; b.textContent = (id === G.ordem[0] ? '★ ' : '') + G.nome(id) + (m.caido ? ' ✚' : ''); c.style.width = Math.max(0, Math.min(100, m.hp / m.max * 100)) + '%'; k.append(c); l.append(b, k); eH.append(l); } }
  // a arma na mão dos outros
  const maos = new Map(); G.maos = () => { if (!G.on || !N.rig) return; for (const id of G.ordem) { if (id === eu()) continue; const m = G.mem.get(id), r = N.rig(id), b = r && r.nos && r.nos.bracos && r.nos.bracos[0]; if (!b) continue; let q = maos.get(id); if (!q || q.r !== r) { if (q) q.g.removeFromParent(); q = { r, g: new X.THREE.Group(), a: '' }; b.ante.add(q.g); maos.set(id, q); } if (q.a !== m.a && m.a) { q.a = m.a; X.forja(m.a, q.g, 0); } } };
  G.solta = () => { G.sai(); G.fim(1); if (!N) return; for (const k of MSG) N.off('mas.' + k); for (const q of maos.values()) q.g.removeFromParent(); maos.clear(); N.pExtra.z2 = undefined; };
  return G;
}
