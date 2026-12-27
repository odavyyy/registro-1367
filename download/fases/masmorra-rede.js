// A MASMORRA EM GRUPO (v1.14.0, refeita na v1.16.0), em cima da sala do multijogador (net.js). Jogando sozinho nada daqui roda: G.on = false e G.lider() = true.
// Quem manda é o LÍDER do grupo (o primeiro que entrou na antessala), não o anfitrião da sala. Ele cuida dos inimigos, das ondas e das portas e manda dez retratos por segundo; os outros desenham.
// Cada um cuida só do seu corpo: quem confere se VOCÊ foi atingido é a sua tela (assim a esquiva responde na hora). Dano em inimigo vai para o líder.
// Vida, arma, melhorias, itens, moedas e a bota são de cada um. Os pontos são de todos no cooperativo e de quem derrubou no competitivo. Todas as mensagens são mas.*
//
// ANTESSALA  G.chave diz com quem você espera: 'coop', 'versus' (abertas) ou o id do pacto feito na praça (fases/clubex-dupla.js). Começa quando TODOS da mesma chave estão prontos: o líder conta três segundos e manda 'c'.
// PARTIDA    cada mensagem leva u (contador de quem mandou): repetida ou velha é jogada fora. A cada segundo o líder manda 'hb' com a sala e a fase dele; quem ficou para trás pede ('pe') e recebe a sala de novo.
// PORTAS     a do fundo passa quando todos chegam. A opcional abre uma votação (G.voto): só entra se todos aceitarem; um não, ou o tempo, deixa todo mundo onde está.
// QUEDAS     sumiu da sala: espera SUMIU segundos ele voltar. Jogo em segundo plano: AUSENTE segundos sem notícia e ele deixa de contar (e de liderar). Ninguém fica esperando para sempre.
import { INIMIGOS, ARMAS } from './masmorra-dados.js';
const TIPOS = Object.keys(INIMIGOS), n2 = v => Math.round(v * 100) / 100, num = v => Number.isFinite(+v) ? +v : 0;
const ESPERA = 20, ESCOLHA = 30, VOTO = 45, SUMIU = 8, AUSENTE = 8, DESISTE = 20, EMPATE = .25;
const MSG = ['l', 'k', 'c', 'e', 's', 'z', 'zx', 't', 'g', 'd', 'f', 'h', 'm', 'v', 'p', 'j', 'r', 'q', 'w', 'y', 'x', 'o', 'a', 'hb', 'pe', 'li', 'pp', 'vt', 'vr', 'vx', 'mo', 'fi', 'fx'];
export function instalaRede(X) {
  const { E, L, R } = X, pos = E.player.pos, N = E.net, eu = () => N && N.me ? N.me.id : 'eu', agora = () => performance.now() / 1000;
  const G = { on: false, lobby: false, g: '', modo: 'coop', chave: 'coop', ok: 0, conta: 0, ordem: [], mem: new Map(), sala: new Map(), t0: 0, voto: null };
  G.pode = () => !!(N && N.ativo && N.room && !N.room.offline); G.junto = () => G.pode() && N.players.size > 1; G.lider = () => !G.on || G.ordem[0] === eu(); G.n = () => G.on ? G.ordem.length : 1; G.eu = eu;
  G.nome = id => { const p = N && N.players.get(id); return p ? p.n : G.nomes && G.nomes[id] || '?'; }; G.versus = () => G.on && G.modo === 'versus';

  /* ---------- o envelope ---------- */
  let uid = 0; const vistos = new Map();
  const manda = G.manda = (k, d) => { if (G.on) N.say('mas.' + k, { ...d, g: G.g, u: ++uid }); };
  const ouve = (k, fn, livre) => N && N.on('mas.' + k, (d, de) => {
    if (!d || typeof d !== 'object' || de === eu()) return; if (livre) return fn(d, de);
    if (!G.on || d.g !== G.g || !G.mem.has(de)) return; const u = num(d.u); if (u <= (vistos.get(de) || 0)) return; vistos.set(de, u); G.mem.get(de).ult = agora(); fn(d, de);
  });
  const doLider = fn => (d, de) => { if (de === G.ordem[0]) fn(d, de); };
  const presente = id => { if (id === eu()) return true; const m = G.mem.get(id); return !!m && !m.sumiu && !m.ausente; };
  // os outros jogadores de pé: { id, x, z }
  G.outros = () => { const r = []; if (G.on) for (const [id, m] of G.mem) if (id !== eu() && !m.caido && presente(id)) { const p = N.players.get(id); if (p && p.f === 'masmorra') r.push({ id, x: p.x, z: p.z }); } return r; };

  /* ---------- antessala ---------- */
  let tL = 0, tV = 0; const anuncia = () => N.say('mas.l', { t: G.t0, a: G.arma, c: G.chave, pr: G.ok });
  G.entra = chave => { G.lobby = true; G.chave = chave; G.ok = 0; G.conta = 0; G.t0 = N.now(); G.sala.clear(); tL = 1; anuncia(); };
  G.sai = () => { if (G.lobby) N.say('mas.l', { sai: 1 }); G.lobby = false; G.ok = 0; G.conta = 0; G.sala.clear(); };
  G.pega = a => { G.arma = a; if (G.lobby) { anuncia(); X.lobbyMudou(); } };
  G.marca = v => { if (!G.lobby) return; G.ok = v ? 1 : 0; anuncia(); tV = 0; X.lobbyMudou(); };
  G.lista = () => { const t = performance.now(), r = [{ id: eu(), t: G.t0, a: G.arma, pr: G.ok }]; for (const [id, s] of G.sala) if (s.c === G.chave && t - s.ult < 4500 && N.players.has(id)) r.push({ id, ...s }); r.sort((a, b) => a.t - b.t || (a.id < b.id ? -1 : 1)); return r.slice(0, G.chave === 'coop' ? 8 : 2); };
  G.outraFila = () => { const t = performance.now(); return [...G.sala].filter(([id, s]) => s.c !== G.chave && (s.c === 'coop' || s.c === 'versus') && t - s.ult < 4500 && N.players.has(id)).map(([id, s]) => ({ id, c: s.c })); };
  function tickLobby(dt) {
    if ((tL -= dt) <= 0) { tL = 1; anuncia(); } if ((tV -= dt) > 0) return; tV = .2; const l = G.lista(), dono = l[0].id === eu(), todos = l.length > 1 && l.every(s => s.pr) && l.some(s => s.id === eu());
    if (dono) { if (!todos && G.conta) { G.conta = 0; N.say('mas.k', { c: G.chave, t: 0 }); } else if (todos && !G.conta) { G.conta = N.now() + 3; N.say('mas.k', { c: G.chave, t: G.conta }); } else if (todos && N.now() >= G.conta) return comeca(l.map(s => s.id)); } else if (G.conta && N.now() > G.conta + 2.5) G.conta = 0;
    X.lobbyMudou();
  }
  function comeca(ids) { const d = { g: eu() + '.' + (Date.now() % 1e8), modo: G.chave === 'coop' ? 'coop' : G.chave === 'versus' ? 'versus' : G.modoPacto || 'coop', ids, ...X.sorteio(ids.length) }; N.say('mas.c', d); inicia(d); }
  function inicia(d) {
    G.lobby = false; G.ok = 0; G.conta = 0; G.on = true; G.g = d.g; G.modo = d.modo === 'versus' ? 'versus' : 'coop'; G.ordem = d.ids.slice(); G.mem.clear(); vistos.clear(); uid = 0; G.codigo = N.room && N.room.code; G.voto = null; G.duelo = null; G.nomes = {}; G.ultSala = null;
    for (const id of d.ids) { G.nomes[id] = G.nome(id); G.mem.set(id, { hp: 100, max: 100, pts: 0, caido: 0, via: '', longe: 0, sumiu: 0, ausente: 0, ult: agora(), a: (G.sala.get(id) || {}).a || 'pente' }); } G.sala.clear(); N.pExtra.z2 = d.g; G.via = ''; G.tVia = 0; tS = tH = 0; tJ = .1; X.comecaGrupo(d);
  }
  G.fim = avisa => { if (!G.on) return; if (avisa) manda('x', {}); G.on = false; G.g = ''; G.ordem = []; G.mem.clear(); G.voto = null; G.duelo = null; if (N) N.pExtra.z2 = undefined; };
  // fui eu que perdi a conexão (e não o outro que saiu)?
  const euCaiu = () => { const r = N.room; if (N.fechou && N.fechou.code === G.codigo) return false; return !r || !!r.offline || !!r.conectando || !!r.desistiu || r.code !== G.codigo; };
  function perde(id, mot = 'saiu') {
    if (!G.mem.has(id)) return; const era = G.ordem[0] === id, nome = G.nome(id); if (G.versus() && R.fase !== 'fim') { if (euCaiu()) return X.acabaDuelo({ v: null, mot: 'conexao', p: placarFinal() }); const d = { v: eu(), mot, de: id, p: placarFinal() }; manda('fi', d); return X.acabaDuelo(d); }
    G.mem.delete(id); G.ordem = G.ordem.filter(i => i !== id); X.faixa('', nome === '?' ? 'Alguém saiu. O grupo continua.' : `${nome} ${X.tr('saiu. O grupo continua.')}`); if (G.voto) { if (G.voto.por === id || era) fechaVoto('saiu', id, 1); else { delete G.voto.v[id]; confereVoto(); } } if (era && G.lider()) X.assume();
  }

  /* ---------- mensagens da antessala ---------- */
  ouve('l', (d, de) => { if (d.sai) G.sala.delete(de); else G.sala.set(de, { t: num(d.t), a: ARMAS[d.a] ? d.a : '', c: String(d.c || 'coop').slice(0, 24), pr: d.pr ? 1 : 0, ult: performance.now() }); if (G.lobby) { if (d.sai) X.lobbyMudou(de); tV = 0; } }, 1);
  ouve('k', (d, de) => { if (G.lobby && d.c === G.chave && G.lista()[0].id === de) { G.conta = num(d.t); X.lobbyMudou(); } }, 1);
  ouve('c', (d, de) => { if (G.on && G.g === d.g || !Array.isArray(d.ids) || !d.ids.includes(eu()) || d.ids[0] !== de) return; if (G.lobby) inicia(d); else N.say('mas.x', { g: d.g, u: 1e9 }); }, 1);   // já tinha saído da antessala: avisa, para ninguém esperar

  /* ---------- mensagens da partida ---------- */
  G.novaSala = () => { for (const m of G.mem.values()) m.via = ''; G.via = ''; G.tVia = 0; G.voto = null; G.atras = 0; }; ouve('e', doLider(d => X.entraCom(d)));
  ouve('s', doLider(d => { if (d.k === R.sc && R.fase === 'luta' && Array.isArray(d.e)) { R.filaN = num(d.q); X.retrato(d.e.map(a => ({ id: a[0], tipo: TIPOS[a[1]], x: num(a[2]), z: num(a[3]), y: num(a[4]), est: a[5], hp: num(a[6]) / 1000, pad: a[7], fl: num(a[8]), esc: num(a[9]) || 1, t: num(a[10]), av: a[11], no: num(a[12]) })).filter(e => e.tipo)); } }));
  ouve('z', (d, de) => { if (d.o && (d.o.meu || de === G.ordem[0])) X.zona({ ...d.o, dono: d.o.did ? R.ini.find(e => e.id === d.o.did) : undefined, vis: d.o.meu ? 1 : 0, rede: 1 }); }); ouve('zx', doLider(d => X.tiraAvisos(num(d.i)))); ouve('t', (d, de) => { if (d.o && (d.o.meu || de === G.ordem[0])) X.tiro({ ...d.o, vis: d.o.meu ? 1 : 0, rede: 1, de }); });
  ouve('g', doLider(d => X.golpe(num(d.x), num(d.z), num(d.r), num(d.d), { ef: d.ef, cor: d.cor, mudo: d.mudo, rede: 1 }))); ouve('d', doLider(d => { if (d.a === eu()) X.machuca(num(d.d), num(d.x), num(d.z), d.ef); }));
  ouve('f', (d, de) => { if (!G.lider()) return; const e = R.ini.find(q => q.id === d.i); if (e && e.vivo) X.aplica(e, Math.min(5000, Math.max(0, num(d.d))), d.o || {}, de); }); ouve('h', (d, de) => { if (!G.lider() || !d.s) return; const e = R.ini.find(q => q.id === d.i); if (e && e.vivo) X.poeSt(e, d.s); });
  ouve('m', doLider(d => { const e = R.ini.find(q => q.id === d.i); if (e && e.vivo) X.morreu(e, d); })); ouve('v', doLider(d => { if (d.k === R.sc && (R.fase === 'luta' || R.fase === 'entra')) X.vence(d.p); }));
  ouve('p', (d, de) => { if (d.k !== R.sc) return; G.mem.get(de).via = 'main'; if (!G.tVia) G.tVia = ESPERA; });
  ouve('j', (d, de) => { const m = G.mem.get(de), antes = m.caido; m.hp = num(d.h); m.max = num(d.m) || 100; m.pts = num(d.p); m.mortes = num(d.n); m.caido = d.c ? 1 : 0; if (ARMAS[d.a]) m.a = d.a; m.v = d.v ? 1 : 0; if (m.caido && !antes && R.fase === 'luta' && !G.versus()) X.faixa('', `${G.nome(de)} ${X.tr('caiu! Chegue perto para levantar.')}`); });
  ouve('r', (d, de) => { if (d.a === eu() && R.caido && !G.versus()) X.levanta(.4, G.nome(de)); }); ouve('q', d => { if (d.k === R.sc) X.quebra(d.i); }); ouve('w', doLider(d => X.clima(d.c, num(d.t), 1))); ouve('y', doLider(d => X.viraFluxo(num(d.i), 1))); ouve('o', doLider(d => X.som(d.s, .8, 1)));
  ouve('x', (d, de) => perde(de)); ouve('a', (d, de) => { const p = N.players.get(de), m = G.mem.get(de); if (!p) return; p.ge = { nome: d.n, t0: performance.now() / 1000, seg: num(d.s) || .4 }; if (ARMAS[d.a]) m.a = d.a; m.v = d.v ? 1 : 0; if (d.h) X.faixa('', `${p.n}: ${X.tr(d.h)}`); else if (!ARMAS[m.a || 'pente'].tiro && d.n !== 'rola') X.arcoDe(p.x, p.z, p.r, m.a || 'pente'); });

  ouve('fx', doLider(d => X.faixa(typeof d.a === 'string' ? X.tr(d.a) : '', String(d.b || ''))));

  /* ---------- quem ficou para trás ---------- */
  let tPe = 0; ouve('hb', doLider(d => {
    if (d.k > R.sc) { if (agora() - tPe > 1) { tPe = agora(); manda('pe', {}); } return; } if (d.k !== R.sc) return;
    if (d.f === 'limpa' && (R.fase === 'luta' || R.fase === 'entra')) { if (++G.atras > 1) X.vence(d.p); } else G.atras = 0; if (Array.isArray(d.q)) for (const q of R.quebra.slice()) if (q.vivo && q.tipo !== 'cogu' && d.q.includes(q.i)) X.quebra(q.i); if (G.voto && !d.v) { if (++G.semVoto > 1) { G.voto = null; X.votoMudou(); } } else G.semVoto = 0;
  })); ouve('pe', () => { if (G.lider() && G.ultSala) manda('e', G.ultSala); });
  ouve('li', (d, de) => { if (!Array.isArray(d.o) || d.o[0] !== de || d.o.some(id => !G.mem.has(id)) || d.o.length !== G.ordem.length) return; G.ordem = d.o.slice(); G.voto = null; X.votoMudou(); });   // o líder sumiu para segundo plano e outro assumiu

  /* ---------- a votação da porta opcional ---------- */
  const publica = () => { const v = G.voto; manda('vt', { n: v.n, por: v.por, v: v.v, t: Math.ceil(v.t), k: R.sc }); X.votoMudou(); };
  function abreVoto(por) { if (R.fase !== 'limpa' || !R.porta) return; if (G.voto) { G.voto.v[por] = 1; } else G.voto = { n: (G.nv = (G.nv || 0) + 1), por, v: { [por]: 1 }, t: VOTO }; if (!confereVoto()) publica(); }
  function confereVoto() { const v = G.voto; if (!v || !G.lider()) return false; if (!G.ordem.every(id => v.v[id] || !presente(id))) return false; G.voto = null; X.entra('seg'); return true; }
  function fechaVoto(mot, de, local) { if (!G.voto) return; const n = G.voto.n; G.voto = null; G.trancaPorta = 1; if (!local) manda('vx', { n, mot, de }); X.votoMudou(); X.faixa('', mot === 'recusou' ? `${de === eu() ? X.tr('Você') : G.nome(de)} ${X.tr('recusou. Todos ficam na sala.')}` : mot === 'cancelou' ? `${de === eu() ? X.tr('Você') : G.nome(de)} ${X.tr('cancelou o desafio.')}` : mot === 'tempo' ? 'Ninguém respondeu a tempo. O desafio foi cancelado.' : 'O desafio foi cancelado.'); }
  function aplicaVoto(id, r) { const v = G.voto; if (!v) return; if (r === 1) { v.v[id] = 1; if (!confereVoto()) publica(); } else if (r === 0) fechaVoto(v.por === id ? 'cancelou' : 'recusou', id); else { if (v.por === id) return fechaVoto('cancelou', id); delete v.v[id]; publica(); } }
  G.propoe = () => { if (G.voto || G.trancaPorta) return; if (G.lider()) abreVoto(eu()); else if (agora() - (G.tPp || 0) > 1) { G.tPp = agora(); manda('pp', { k: R.sc }); } };   // pisou na porta diferente
  G.responde = r => { if (!G.voto) return; if (G.lider()) aplicaVoto(eu(), r); else { if (r === 1) G.voto.v[eu()] = 1; else delete G.voto.v[eu()]; manda('vr', { n: G.voto.n, r }); X.votoMudou(); } };   // 1 aceita · 0 recusa · -1 volta atrás
  ouve('pp', (d, de) => { if (G.lider() && d.k === R.sc) abreVoto(de); }); ouve('vr', (d, de) => { if (G.lider() && G.voto && d.n === G.voto.n) aplicaVoto(de, d.r); });
  ouve('vt', doLider(d => { if (d.k !== R.sc) return; G.nv = num(d.n); G.voto = { n: num(d.n), por: d.por, v: { ...d.v }, t: num(d.t) }; G.semVoto = 0; X.votoMudou(); })); ouve('vx', doLider(d => { if (G.voto && G.voto.n === d.n) fechaVoto(d.mot, d.de, 1); }));

  /* ---------- competitivo: quem cai primeiro perde ---------- */
  const placarFinal = () => { const r = {}; for (const id of G.ordem) r[id] = id === eu() ? { p: R.pts, m: R.mortes } : { p: (G.mem.get(id) || {}).pts || 0, m: (G.mem.get(id) || {}).mortes || 0 }; return r; };
  const anota = (id, t) => { const D = G.duelo || (G.duelo = { l: [], ate: agora() + .6 }); if (!D.l.some(q => q.id === id)) D.l.push({ id, t }); };
  G.morri = () => { const t = N.now(); manda('j', estado()); manda('mo', { t, p: R.pts, n: R.mortes }); G.tMorte = agora(); if (G.lider()) anota(eu(), t); };
  ouve('mo', (d, de) => { const m = G.mem.get(de); m.pts = num(d.p); m.mortes = num(d.n); m.caido = 1; m.hp = 0; if (G.lider()) anota(de, num(d.t)); });
  ouve('fi', (d, de) => { if (!G.versus() || R.fase === 'fim') return; if (de !== G.ordem[0] && d.v !== de) return; X.acabaDuelo(d); });
  function julga() { const l = G.duelo.l.sort((a, b) => a.t - b.t), emp = l.length > 1 && l[1].t - l[0].t <= EMPATE, d = { v: emp ? null : G.ordem.find(id => id !== l[0].id), mot: emp ? 'empate' : 'morte', de: l[0].id, p: placarFinal() }; manda('fi', d); X.acabaDuelo(d); }

  /* ---------- o que o líder conta ---------- */
  const limpo = o => { const r = {}; for (const k in o) { const v = o[k]; if (k === 'dono') { if (v) r.did = v.id; } else if (typeof v === 'number') { if (Number.isFinite(v)) r[k] = Math.abs(v) < 1e5 ? n2(v) : v; } else if (v !== undefined && typeof v !== 'function' && k !== 's' && k !== 'm') r[k] = v; } return r; };
  G.zona = o => manda('z', { o: limpo(o) }); G.tiro = o => manda('t', { o: limpo(o) }); G.golpe = (x, z, r, d, o) => manda('g', { x: n2(x), z: n2(z), r: n2(r), d: n2(d), ef: o.ef, cor: o.cor, mudo: o.mudo }); G.dano = (id, d, x, z, ef) => manda('d', { a: id, d: n2(d), x: n2(x), z: n2(z), ef });
  G.fere = (e, d, o) => manda('f', { i: e.id, d: n2(d), o: limpo(o) }); G.st = (e, s) => manda('h', { i: e.id, s: limpo(s) }); G.gesto = (n, s, h) => manda('a', { n, s: n2(s), a: R.arma, v: R.m.vari ? 1 : 0, h });
  const BIT = ['sob', 'prot', 'lento', 'gelado', 'quei', 'ven', 'molha', 'cego', 'preso', 'flutua']; G.BIT = BIT;
  G.retrato = () => R.ini.filter(e => e.vivo).map(e => [e.id, TIPOS.indexOf(e.tipo), n2(e.x), n2(e.z), n2(e.y), e.est, Math.round(e.hp / e.max * 1000), e.pad || '', BIT.reduce((s, k, i) => s | (e[k] > 0 ? 1 << i : 0), 0), n2(e.esc || 1), n2(e.t), e.av.visible ? [n2(e.av.position.x), n2(e.av.position.z), n2(e.rA || 1)] : 0, e.no || 0]);
  const estado = () => ({ h: Math.ceil(R.hp), m: R.m.vida, c: R.caido ? 1 : 0, a: R.arma, v: R.m.vari ? 1 : 0, p: R.pts, n: R.mortes }); G.avisaEstado = () => manda('j', estado());
  G.guardaSala = d => { G.ultSala = d; };

  /* ---------- a cada quadro ---------- */
  let tS = 0, tJ = 0, tH = 0, salva = 0, quem = null; const eH = document.createElement('div'); eH.className = 'gr'; G.placar = eH;
  function confereGente(dt) {
    for (const id of G.ordem.slice()) if (id !== eu() && G.on) {
      const p = N.players.get(id), m = G.mem.get(id); if (!m) continue;
      if (!p) { if (N.fechou && N.fechou.code === G.codigo) { perde(id); continue; } if (!m.sumiu) X.faixa('', `${G.nome(id)} ${X.tr('perdeu a conexão. Esperando voltar...')}`); if ((m.sumiu += dt) > SUMIU) perde(id, 'queda'); continue; } if (m.sumiu) { m.sumiu = 0; m.ult = agora(); X.faixa('', `${G.nome(id)} ${X.tr('voltou!')}`); }
      if (p.f !== 'masmorra' || p.z2 !== undefined && p.z2 !== G.g) { if ((m.longe += dt) > 4) { perde(id); continue; } } else m.longe = 0;
      const calado = agora() - m.ult; if (calado > AUSENTE && !m.ausente) { m.ausente = 1; X.faixa('', `${G.nome(id)} ${X.tr('está com o jogo em segundo plano.')}`); } else if (calado < 2 && m.ausente) m.ausente = 0; if (calado > DESISTE && G.versus()) perde(id, 'ausente');
    }
    if (G.on && !G.lider() && (G.mem.get(G.ordem[0]) || {}).ausente && G.ordem.find(presente) === eu()) { G.ordem = [eu(), ...G.ordem.filter(id => id !== eu())]; manda('li', { o: G.ordem }); G.voto = null; X.votoMudou(); X.assume(); }
  }
  G.tick = dt => {
    if (G.lobby) { tickLobby(dt); return; } if (!G.on) { if (eH.childElementCount) eH.innerHTML = ''; return; }
    if (R.fase === 'fim' || R.fase === 'menu') return; confereGente(dt); if (!G.on || R.fase === 'fim') return; const vs = G.versus();
    if (G.lider() && R.fase === 'luta' && (tS -= dt) <= 0) { tS = .1; manda('s', { k: R.sc, q: R.fila.length, e: G.retrato() }); }
    if (G.lider() && (tH -= dt) <= 0) { tH = 1; manda('hb', { k: R.sc, f: R.fase, v: G.voto ? G.voto.n : 0, q: R.quebra.filter(q => !q.vivo && q.tipo !== 'cogu').map(q => q.i), p: R.porta ? { id: R.porta.id, s: R.porta.s, z: R.porta.z } : null }); }
    if ((tJ -= dt) <= 0) { tJ = .3; manda('j', estado()); placar(); }
    if (vs) { if (G.duelo && G.lider() && agora() > G.duelo.ate) return julga(); if (R.caido && !G.lider() && agora() - G.tMorte > 4) { const d = { v: G.ordem.find(id => id !== eu()), mot: 'morte', de: eu(), p: placarFinal() }; return X.acabaDuelo(d); } }
    // levantar quem caiu: ficar perto. Cada queda da pessoa demora mais
    let alvo = null; if (!vs && !R.caido && R.fase === 'luta') for (const [id, m] of G.mem) if (m.caido && id !== eu() && presente(id)) { const p = N.players.get(id); if (p && Math.hypot(p.x - pos.x, p.z - pos.z) < 1.7) alvo = id; }
    if (alvo) { if (quem !== alvo) { quem = alvo; salva = 0; } const m = G.mem.get(alvo), T = 2.6 + 1.4 * (m.quedas || 0); salva += dt; X.mostraSalva(Math.min(1, salva / T), G.nome(alvo)); if (salva >= T) { m.quedas = (m.quedas || 0) + 1; m.caido = 0; manda('r', { a: alvo }); E.sfx.chime(); quem = null; X.mostraSalva(0); } } else if (quem) { quem = null; X.mostraSalva(0); }
    if (!vs && R.caido && R.fase === 'luta' && [...G.mem].every(([id, m]) => id === eu() || m.caido || m.ausente)) { X.todosCairam(); return; }
    // as portas. A do fundo passa quando todo mundo chegou, ou vinte segundos depois do primeiro. Votação aberta segura a passagem
    if (R.fase === 'limpa') {
      if (R.tela && (R.tEsc = (R.tEsc || 0) + dt) > ESCOLHA) X.escolheSozinho(); if (R.porta && G.trancaPorta && Math.hypot(pos.x - R.porta.x, pos.z - R.porta.z) > 1.8) G.trancaPorta = 0;
      if (G.voto) { G.voto.t -= dt; if (G.lider() && G.voto.t <= 0) fechaVoto('tempo'); else X.votoMudou(1); if (G.voto && G.lider()) confereVoto(); }
      else { if (G.tVia > 0) G.tVia -= dt; if (G.lider()) { const v = G.ordem.filter(presente).map(id => id === eu() ? G.via : G.mem.get(id).via), foi = v.filter(Boolean); if (foi.length && (foi.length >= v.length || G.tVia <= 0)) X.entra('main'); } }
    } else R.tEsc = 0;
  };
  G.pronto = () => { if (G.via) return; G.via = 'main'; manda('p', { k: R.sc }); if (!G.tVia) G.tVia = ESPERA; };
  G.faltam = () => { const f = G.ordem.filter(id => id === eu() ? !G.via : presente(id) && !G.mem.get(id).via).length; return f ? `${X.tr('Esperando o grupo')} (${G.ordem.length - f}/${G.ordem.length}) ${Math.ceil(Math.max(0, G.tVia))}s` : ''; };
  function placar() { eH.innerHTML = ''; for (const id of G.ordem) { if (id === eu()) continue; const m = G.mem.get(id), l = document.createElement('div'), b = document.createElement('span'), k = document.createElement('i'), c = document.createElement('u'); l.className = m.caido ? 'cai' : m.sumiu || m.ausente ? 'some' : ''; b.textContent = (id === G.ordem[0] ? '★ ' : '') + G.nome(id) + (m.sumiu || m.ausente ? ' 📶' : m.caido ? ' ✚' : ''); c.style.width = Math.max(0, Math.min(100, m.hp / m.max * 100)) + '%'; k.append(c); l.append(b, k); eH.append(l); } X.duelo && X.duelo(); }
  G.rival = () => { const id = G.ordem.find(i => i !== eu()), m = G.mem.get(id); return m ? { id, n: G.nome(id), p: m.pts } : null; };
  // a arma na mão dos outros. Quem joga com figurinha do elenco não tem braço: leva a arma do lado, e ela balança no golpe
  const maos = new Map(); G.maos = () => {
    if (!G.on || !N.rig) return; for (const id of G.ordem) {
      if (id === eu()) continue; const m = G.mem.get(id), r = N.rig(id); if (!r || !m) continue; const b = r.nos && r.nos.bracos && r.nos.bracos[0]; let q = maos.get(id); if (!q || q.r !== r) { if (q) q.g.removeFromParent(); q = { r, g: new X.THREE.Group(), a: '', plano: !b }; (b ? b.ante : r.g).add(q.g); maos.set(id, q); }
      const k = m.a + (m.v ? '+' : ''); if (q.a !== k) { q.a = k; X.forja(m.a, q.g, m.v); }
      if (q.plano) { const g = (N.players.get(id) || {}).ge, u = g && g.nome !== 'rola' ? Math.min(1, (performance.now() / 1000 - g.t0) / g.seg) : 1; q.g.position.set(.42, .9, .12); q.g.rotation.set(-1.1 - Math.sin(u * Math.PI) * .9, 0, u < 1 ? (1 - 2 * u) * 1.4 : .25); }
    }
  }; G.maosDbg = maos;
  const aoFechar = () => { if (G.on) manda('x', {}); else if (G.lobby) G.sai(); }; addEventListener('pagehide', aoFechar, true);
  G.solta = () => { G.sai(); G.fim(1); removeEventListener('pagehide', aoFechar, true); if (!N) return; for (const k of MSG) N.off('mas.' + k); for (const q of maos.values()) q.g.removeFromParent(); maos.clear(); N.pExtra.z2 = undefined; };
  return G;
}
