// CLUBEX · camada multiplayer (v2.14)
// Sem servidor próprio: os jogadores se ligam direto por WebRTC (PeerJS). O código de amigo de quem cria a sala é o código da sala.
// Anfitrião (host) = quem criou a sala. Ele recebe tudo e repassa pra todo mundo (topologia em estrela) e é quem decide as partidas.
// Para testes sem internet: ?fakepeer=1 troca o PeerJS por um "peer falso" via BroadcastChannel (mesmo navegador, abas diferentes).
import { HUB_URL } from './hub.js';
const ALFA = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const LS = 'registro1367-clubex';
const PROIB = /(porra|caralh|buceta|\bputa\b|\bfdp\b|\bvsf\b|cuz[aã]o|arrombad|\bmerda\b|\bviad[oa]\b|nigga|estupr|nazis|\bpqp\b)/gi;
const CORES = ['#ff8f6a', '#ffd94a', '#9fe3aa', '#7fd4ff', '#c8a0ff', '#ff8fb1', '#f2a24a', '#8affd0'];

/* ---------- peer falso (só pra testar sem internet) ---------- */
class FConn {
  constructor(peer, to, cid, meta, ini) { this.peer = peer; this.peerId = to; this.cid = cid; this.metadata = meta; this.open = false; this.h = {}; this.ini = ini; }
  on(ev, fn) { this.h[ev] = fn; return this; }
  _e(ev, a) { this.h[ev] && this.h[ev](a); }
  send(d) { this.peer.post({ k: 'data', to: this.peerId, from: this.peer.id, cid: this.cid, d: JSON.parse(JSON.stringify(d)) }); }
  close() { if (this.fechado) return; this.fechado = true; this.peer.post({ k: 'close', to: this.peerId, from: this.peer.id, cid: this.cid }); this._e('close'); }
}
class FPeer {
  constructor(id, semBC) {
    this.id = id; this.h = {}; this.conns = {};
    if (semBC) return;
    this.bc = new BroadcastChannel('p1367fake');
    this.bc.onmessage = e => this._rx(e.data); setTimeout(() => this._e('open', id));
  }
  post(m) { this.bc.postMessage(m); }
  on(ev, fn) { this.h[ev] = fn; return this; }
  _e(ev, a) { this.h[ev] && this.h[ev](a); }
  connect(to, o = {}) {
    const cid = Math.random().toString(36).slice(2), c = new FConn(this, to, cid, o.metadata, true); this.conns[cid] = c;
    this.post({ k: 'conn', to, from: this.id, cid, meta: o.metadata });
    setTimeout(() => { if (!c.open && !c.fechado) { c.fechado = true; this._e('error', { type: 'peer-unavailable' }); } }, this.tmo || 1500);
    return c;
  }
  _rx(m) {
    if (m.to !== this.id) return;
    if (m.k === 'conn') { const c = new FConn(this, m.from, m.cid, m.meta, false); c.open = true; this.conns[m.cid] = c; this._e('connection', c); this.post({ k: 'ack', to: m.from, from: this.id, cid: m.cid }); setTimeout(() => c._e('open')); return; }
    const c = this.conns[m.cid]; if (!c) return;
    if (m.k === 'ack') { c.open = true; c._e('open'); } else if (m.k === 'data') c._e('data', m.d); else if (m.k === 'close') { c.fechado = true; c._e('close'); }
  }
  destroy() { for (const k in this.conns) this.conns[k].close(); this.bc && this.bc.close(); }
}

/* ---------- peer pelo servidor (Cloudflare): mesma interface do FPeer, mas as mensagens passam por um WebSocket ---------- */
class WSPeer extends FPeer {
  constructor(id, url) { super(id, true); this.tmo = 9000; this.url = url; this.fila = []; this.tent = 0; this.abre(); }
  abre() {
    let w; try { w = this.ws = new WebSocket(this.url + (this.url.includes('?') ? '&' : '?') + 'id=' + encodeURIComponent(this.id)); } catch (e) { setTimeout(() => this._e('error', { type: 'network' })); return; }
    w.onopen = () => { this.tent = 0; };
    w.onmessage = ev => {
      let m; try { m = JSON.parse(ev.data); } catch (e) { return; }
      if (m.k === 'hello') { if (!this.aberto) { this.aberto = true; this._e('open', this.id); } for (const q of this.fila.splice(0)) w.send(q); return; }
      if (m.k === 'pong') return;
      if (m.k === 'nopeer') { const c = this.conns[m.cid]; if (c && !c.open && !c.fechado) { c.fechado = true; this._e('error', { type: 'peer-unavailable' }); } return; }
      if (m.k === 'gone') { for (const k in this.conns) { const c = this.conns[k]; if (c.peerId === m.from && !c.fechado) { c.fechado = true; c._e('close'); } } return; }
      this._rx(m);
    };
    w.onclose = ev => {
      if (this.morto) return; this.pronto = false;
      if (!this.aberto) { this._e('error', { type: 'network' }); return; }
      this._e('disconnected');
    };
    this.hb = this.hb || setInterval(() => { if (w.readyState === 1) w.send('{"k":"ping"}'); }, 25000);
  }
  reconnect() { if (this.morto || (this.ws && this.ws.readyState <= 1)) return; setTimeout(() => this.abre(), Math.min(8000, 800 * (++this.tent))); }
  post(m) { const q = JSON.stringify(m), w = this.ws; if (w && w.readyState === 1 && this.aberto) w.send(q); else this.fila.push(q); }
  destroy() { this.morto = true; clearInterval(this.hb); for (const k in this.conns) this.conns[k].close(); try { this.ws.close(); } catch (e) {} }
}

export function instalarNet(E, { state, player, OPT }) {
  const THREE = E.THREE, $ = id => document.getElementById(id);
  const FAKE = new URLSearchParams(location.search).has('fakepeer');
  const HUB = FAKE ? '' : (new URLSearchParams(location.search).get('hub') || HUB_URL || '');   // com servidor: tudo passa por ele (funciona em qualquer rede)
  const NET = E.net = { ativo: false, players: new Map(), room: null, offset: 0, pExtra: {} };
  const aleat = () => Array.from({ length: 6 }, () => ALFA[Math.random() * ALFA.length | 0]).join('');
  let D; try { D = JSON.parse(localStorage.getItem(LS)); } catch (e) {}
  D = Object.assign({ code: aleat(), nome: '', amigos: [], bloq: [], denuncias: [], stats: {} }, D || {});
  const fake = new URLSearchParams(location.search).get('amigo'); if (fake) D.code = fake.toUpperCase().slice(0, 6);
  const salva = () => { try { localStorage.setItem(LS, JSON.stringify(D)); } catch (e) {} };
  NET.dados = D; NET.salva = salva;
  const nomeCerto = () => (D.nome || '').trim() || 'Jogador ' + D.code.slice(0, 3);
  const me = NET.me = { id: D.code, eu: true, n: nomeCerto(), x: 0, y: 0, z: 0, r: 0, f: '', mv: 0 };
  NET.now = () => Date.now() / 1000 + NET.offset;
  NET.isHost = () => !!(NET.room && NET.room.host);
  const cor = id => { let h = 0; for (const c of id) h = (h * 31 + c.charCodeAt(0)) >>> 0; return CORES[h % CORES.length]; };
  NET.cor = cor; NET.marcas = new Map();   // id → emoji fixo em cima da cabeça (quem está pegando, fantasmas...)
  const limpa = s => String(s || '').replace(/[\u0000-\u001f<>]/g, '').replace(PROIB, m => '*'.repeat(m.length)).trim().slice(0, 120);

  /* ---------- eventos ---------- */
  const H = {};
  NET.on = (k, fn) => { (H[k] = H[k] || []).push(fn); };
  NET.off = k => { delete H[k]; };
  const dispatch = (k, d, from) => { for (const fn of H[k] || []) { try { fn(d, from); } catch (e) { console.error('net ' + k, e); } } };
  const lista = () => [...NET.players.values()];
  const clientes = () => (NET.room && NET.room.clients) || new Map();
  const bcast = (m, exceto) => { for (const [id, c] of clientes()) if (id !== exceto && c.open) { try { c.send(m); } catch (e) {} } };
  const envia = m => { const r = NET.room; if (!r) return; if (r.host) bcast(m); else if (r.conn && r.conn.open) { try { r.conn.send(m); } catch (e) {} } };
  NET.dispatchLocal = (k, d) => dispatch(k, d, me.id);
  NET.say = (k, d) => { const m = { t: 'e', k, d, id: me.id }; envia(m); };          // pra todos os outros da sala
  NET.toHost = (k, d) => { if (NET.isHost()) dispatch(k, d, me.id); else envia({ t: 'e', k, d, id: me.id, h: 1 }); };   // só pro anfitrião
  NET.msg = (txt, sub) => { E.toast && E.toast(txt + (sub ? `<small>${sub}</small>` : '')); };

  /* ---------- peer (lobby + sala) ---------- */
  let peer = null, peerPronto = null;
  function carrega() {
    if (FAKE || HUB || window.Peer || window.peerjs) return Promise.resolve();
    return new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'vendor/peerjs.min.js'; s.onload = ok; s.onerror = () => no(new Error('peerjs')); document.head.appendChild(s); });
  }
  function abrePeer() {
    if (peerPronto) return peerPronto;
    return (peerPronto = carrega().then(() => new Promise((ok, no) => {
      const P = FAKE ? FPeer : HUB ? WSPeer : (window.Peer || window.peerjs.Peer);
      const mk = () => {
        const p = FAKE ? new P('p1367u-' + D.code) : HUB ? new P('p1367u-' + D.code, HUB) : new P('p1367u-' + D.code, { debug: 0, config: { iceServers: [{ urls: 'stun:stun.l.google.com:19302' }, { urls: 'stun:stun1.l.google.com:19302' }, { urls: 'stun:stun.cloudflare.com:3478' }] } });
        let aberto = false;
        p.on('open', () => { aberto = true; ok(p); });
        p.on('connection', recebe);
        p.on('error', er => {
          if (er && er.type === 'unavailable-id' && !aberto) { D.code = aleat(); me.id = D.code; salva(); try { p.destroy(); } catch (e) {} return mk(); }
          if (er && (er.type === 'peer-unavailable')) return;
          if (!aberto) no(er);
          else if (er && ['network', 'server-error', 'socket-error', 'socket-closed'].includes(er.type)) NET.msg('Conexão com o servidor de salas caiu', 'tentando de novo...');
        });
        p.on('disconnected', () => { try { p.reconnect && p.reconnect(); } catch (e) {} });
        peer = p;
      };
      mk();
      setTimeout(() => no(new Error('timeout')), 15000);
    })).catch(er => { peerPronto = null; throw er; }));
  }
  NET.peerPronto = () => !!peer; NET.peerId = () => peer && peer.id; NET.peerRaw = () => peer;
  NET.testa = () => HUB ? new Promise(ok => { let w; try { w = new WebSocket(HUB + (HUB.includes('?') ? '&' : '?') + 'id=t' + Math.random().toString(36).slice(2, 9)); } catch (e) { return ok(false); } const t = setTimeout(() => { try { w.close(); } catch (e) {} ok(false); }, 7000); w.onmessage = ev => { try { if (JSON.parse(ev.data).k === 'hello') { clearTimeout(t); w.close(); ok(true); } } catch (e) {} }; w.onerror = () => { clearTimeout(t); ok(false); }; }) : Promise.resolve(null);
  NET.servidor = HUB ? 'hub' : FAKE ? 'teste' : 'p2p';

  /* ---------- quem chega ---------- */
  function recebe(c) {
    const k = c.metadata && c.metadata.k;
    if (k === 'ping') { c.on('open', () => { c.send({ t: 'pong', n: me.n, sala: NET.room ? NET.room.code : null, np: NET.players.size }); setTimeout(() => c.close(), 400); }); if (c.open) { c.send({ t: 'pong', n: me.n, sala: NET.room ? NET.room.code : null, np: NET.players.size }); setTimeout(() => c.close(), 400); } return; }
    if (k === 'invite') { c.on('data', d => { if (d && d.t === 'inv') convite(String(d.de).slice(0, 6), limpa(d.n).slice(0, 24), String(d.sala).slice(0, 6)); }); return; }
    if (k !== 'room') return;
    let id = null;
    c.on('data', m => {
      if (!m || typeof m !== 'object') return;
      if (m.t === 'hi') {
        if (!NET.room || !NET.room.host) { c.send({ t: 'no', why: 'Esse jogador não é o anfitrião de uma sala agora.' }); setTimeout(() => c.close(), 300); return; }
        id = String(m.id || '').toUpperCase().slice(0, 6);
        if (!id || id === me.id || D.bloq.includes(id)) { c.send({ t: 'no', why: 'Entrada recusada.' }); setTimeout(() => c.close(), 300); return; }
        // o mesmo jogador voltando (a conexão dele caiu e ele reconectou): troca a conexão velha pela nova, sem recusar
        if (NET.players.has(id)) { const velha = NET.room.clients.get(id); NET.room.clients.delete(id); if (velha && velha !== c) { velha._trocada = true; try { velha.close(); } catch (e) {} } NET.players.delete(id); removeVis({ id }); }
        if (NET.players.size >= 24) { c.send({ t: 'no', why: 'Sala cheia (24).' }); setTimeout(() => c.close(), 300); return; }
        NET.room.clients.set(id, c);
        const pl = { id, n: limpa(m.n).slice(0, 24) || 'Jogador', a: m.a, f: m.f || '', x: 0, y: 0, z: 0, r: 0, mv: 0, last: performance.now() };
        NET.players.set(id, pl);
        c.send({ t: 'wel', host: me.id, hostNow: Date.now() / 1000, jogs: lista().filter(p => p.id !== id).map(resumo) });
        bcast({ t: 'join', p: resumo(pl) }, id);
        entrou(pl); dispatch('join', pl, id);
        return;
      }
      if (!id) return;
      const pl = NET.players.get(id); if (!pl) return; pl.last = performance.now();
      if (m.t === 'p') { Object.assign(pl, { x: +m.x || 0, y: +m.y || 0, z: +m.z || 0, r: +m.r || 0, f: String(m.f || ''), mv: m.mv ? 1 : 0, pr: m.pr, z2: m.z2, mo: typeof m.mo === 'string' ? m.mo.slice(0, 8) : undefined }); bcast({ t: 'p', id, x: pl.x, y: pl.y, z: pl.z, r: pl.r, f: pl.f, mv: pl.mv, pr: pl.pr, z2: pl.z2, mo: pl.mo }, id); }
      else if (m.t === 'e') { const k2 = String(m.k); dispatch(k2, m.d, id); if (!m.h) bcast({ t: 'e', k: k2, d: m.d, id }, id); }
      else if (m.t === 'c') chatHost(id, m.m);
      else if (m.t === 'pi') c.send({ t: 'po', c: m.c, h: Date.now() / 1000 });
      else if (m.t === 'a') { pl.a = m.a; bcast({ t: 'a', id, a: m.a }, id); refaz(pl); }
      else if (m.t === 'n') { pl.n = limpa(m.n).slice(0, 24) || pl.n; bcast({ t: 'n', id, n: pl.n }, id); }
      else if (m.t === 'rep') { NET.msg('⚠ Denúncia recebida', limpa(m.alvo).slice(0, 12)); }
    });
    // só tira da sala se esta ainda é a conexão dele (não a velha que foi trocada numa reconexão)
    const fecha = () => { if (id && !c._trocada && NET.room && NET.room.clients && NET.room.clients.get(id) === c) saiu(id); };
    c.on('close', fecha);
    c.on('error', fecha);
  }
  const resumo = p => ({ id: p.id, n: p.n, a: p.eu ? NET.avatar() : p.a, f: p.f, x: p.x, y: p.y, z: p.z, r: p.r });

  function entrou(pl) { NET.msg(`${pl.n} entrou na sala`); NET.sfxEntra && NET.sfxEntra(); atualizaPainel(); }
  function saiu(id) {
    const pl = NET.players.get(id); if (!pl) return;
    NET.players.delete(id); removeVis(pl);
    if (NET.isHost()) { NET.room.clients.delete(id); bcast({ t: 'leave', id }); }
    NET.msg(`${pl.n} saiu da sala`); dispatch('leave', pl, id); atualizaPainel();
  }

  /* ---------- entrar / sair de salas ---------- */
  NET.avatar = () => ({ s: E.META.skin, l: E.META.look, c: E.corpo ? E.corpo() : null });
  function limpaSala() {
    const r = NET.room; NET.room = null;
    if (r) { if (r.host) { bcast({ t: 'close' }); for (const c of r.clients.values()) try { c.close(); } catch (e) {} } else if (r.conn) try { r.conn.close(); } catch (e) {} }
    for (const p of lista()) if (!p.eu) removeVis(p);
    NET.players.clear(); NET.players.set(me.id, me);
  }
  NET.ativar = async () => {
    if (NET.ativo) return;
    NET.ativo = true; me.n = nomeCerto(); me.f = E.L ? E.L.id : '';
    montaUI(); mostraUI(true);
    try { await abrePeer(); } catch (er) { NET.ativo = true; NET.msg('Sem conexão com o servidor de salas', 'você joga sozinho; tente de novo no painel 👥'); NET.room = { code: D.code, host: true, clients: new Map(), offline: true }; NET.players.set(me.id, me); atualizaPainel(); return; }
    const alvo = NET.pendente; NET.pendente = null;
    if (alvo && alvo !== D.code) NET.entrar(alvo); else NET.criar();
  };
  NET.criar = () => {
    limpaSala(); NET.room = { code: D.code, host: true, clients: new Map() }; NET.players.set(me.id, me); me.n = nomeCerto();
    NET.offset = 0; atualizaPainel(); NET.msg('Sua sala está aberta', 'código ' + D.code + ' · 👥 para convidar');
  };
  // religar: a conexão caiu sozinha (rede, aba em segundo plano...): tenta voltar pra MESMA sala antes de desistir
  NET.entrar = async (code, religar = 0) => {
    code = String(code || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6);
    if (!code) return;
    if (code === D.code) { if (!NET.isHost()) NET.criar(); return; }
    try { await abrePeer(); } catch (er) { if (religar && religar < 4) { setTimeout(() => NET.ativo && NET.entrar(code, religar + 1), 1500 * religar); return; } NET.msg('Sem conexão com o servidor de salas'); return; }
    limpaSala(); NET.players.set(me.id, me);
    const conn = peer.connect('p1367u-' + code, { reliable: true, serialization: 'json', metadata: { k: 'room' } });
    const r = NET.room = { code, host: false, conn, conectando: true, religar };
    NET.msg(religar ? 'Reconectando à sala ' + code + '...' : 'Entrando na sala ' + code + '...');
    const tenta = txt => {   // caiu no meio do jogo: até 3 tentativas de voltar pra mesma sala
      if (NET.room !== r || !NET.ativo) return;
      if (r.entrou || religar) { const n = (religar || 0) + 1; if (n <= 3) { r.desistiu = true; setTimeout(() => { if (NET.room === r && NET.ativo) NET.entrar(code, n); }, 900 * n); return; } }
      NET.msg(txt || 'Não achei essa sala', 'o anfitrião precisa estar com o Clubex aberto'); NET.criar();
    };
    const falha = txt => { if (NET.room !== r || r.desistiu) return; clearTimeout(to); tenta(txt); };
    const to = setTimeout(() => { if (r.conectando) falha('Sala não respondeu'); }, 9000);
    conn.on('open', () => conn.send({ t: 'hi', id: me.id, n: me.n, a: NET.avatar(), f: me.f }));
    conn.on('data', m => { r.ult = performance.now(); if (m && m.t === 'wel') r.entrou = true; recebeCliente(m, r, to); });
    conn.on('close', () => { if (NET.room === r && !r.desistiu) { if (r.entrou) NET.msg('Conexão com a sala caiu', 'reconectando...'); tenta('A sala fechou'); } });
    conn.on('error', () => falha());
    const antes = peer._cxErro; peer.on('error', er => { if (er && er.type === 'peer-unavailable' && r.conectando) { clearTimeout(to); falha(); } });
  };
  NET.sair = () => { if (!NET.ativo) return; limpaSala(); NET.ativo = false; fechaPaineis(); mostraUI(false); if (peer) { try { peer.destroy(); } catch (e) {} peer = null; peerPronto = null; } };
  function recebeCliente(m, r, to) {
    if (!m || NET.room !== r) return;
    if (m.t === 'no') { clearTimeout(to); NET.msg(m.why || 'Entrada recusada'); NET.criar(); return; }
    if (m.t === 'wel') {
      clearTimeout(to); r.conectando = false; r.hostId = m.host; NET.offset = m.hostNow - Date.now() / 1000;
      NET.players.clear(); NET.players.set(me.id, me);
      const h = { id: m.host, n: '', a: null, f: '', x: 0, y: 0, z: 0, r: 0, mv: 0 };
      for (const p of m.jogs) NET.players.set(p.id, Object.assign({ mv: 0 }, p));
      if (!NET.players.has(m.host)) NET.players.set(m.host, h);
      NET.msg('Você entrou na sala de ' + (NET.players.get(m.host).n || m.host)); atualizaPainel();
      pingSync(); dispatch('wel', m, m.host); return;
    }
    if (m.t === 'join') { const p = Object.assign({ mv: 0 }, m.p); NET.players.set(p.id, p); entrou(p); dispatch('join', p, p.id); return; }
    if (m.t === 'leave') { saiu(m.id); return; }
    if (m.t === 'close') { NET.msg('O anfitrião fechou a sala'); NET.criar(); return; }
    if (m.t === 'p') { const p = NET.players.get(m.id); if (p && !p.eu) Object.assign(p, { x: m.x, y: m.y, z: m.z, r: m.r, f: m.f, mv: m.mv, pr: m.pr, z2: m.z2, mo: typeof m.mo === 'string' ? m.mo.slice(0, 8) : undefined }); return; }
    if (m.t === 'e') { dispatch(m.k, m.d, m.id); return; }
    if (m.t === 'c') { chatRecebe(m); return; }
    if (m.t === 'a') { const p = NET.players.get(m.id); if (p) { p.a = m.a; refaz(p); } return; }
    if (m.t === 'n') { const p = NET.players.get(m.id); if (p) p.n = m.n; atualizaPainel(); return; }
    if (m.t === 'po') { const rtt = Date.now() / 1000 - m.c / 1000; if (rtt >= 0 && rtt < (r.rtt || 9)) { r.rtt = rtt; NET.offset = m.h + rtt / 2 - Date.now() / 1000; } return; }
  }
  function pingSync() { const r = NET.room; if (!r || r.host || !r.conn || !r.conn.open) return; try { r.conn.send({ t: 'pi', c: Date.now() }); } catch (e) {} }

  /* ---------- convites e amigos ---------- */
  NET.pingAmigo = code => abrePeer().then(() => new Promise(ok => {
    const c = peer.connect('p1367u-' + code, { reliable: true, serialization: 'json', metadata: { k: 'ping' } });
    const t = setTimeout(() => { ok(null); try { c.close(); } catch (e) {} }, 3500);
    c.on('data', m => { if (m && m.t === 'pong') { clearTimeout(t); ok({ n: limpa(m.n).slice(0, 24), sala: m.sala, np: m.np }); } });
    c.on('error', () => { clearTimeout(t); ok(null); });
  })).catch(() => null);
  NET.convidar = code => abrePeer().then(() => {
    if (!NET.isHost()) { NET.msg('Só o anfitrião convida', 'volte pra sua sala (botão "minha sala")'); return; }
    const c = peer.connect('p1367u-' + code, { reliable: true, serialization: 'json', metadata: { k: 'invite' } });
    c.on('open', () => { c.send({ t: 'inv', de: me.id, n: me.n, sala: NET.room.code }); setTimeout(() => c.close(), 600); NET.msg('Convite enviado', 'se ele estiver com o Clubex aberto, recebe agora'); });
    setTimeout(() => { if (!c.open) NET.msg('Esse amigo não está online agora'); }, 4000);
  }).catch(() => {});
  function convite(de, n, sala) {
    if (D.bloq.includes(de)) return;
    const d = document.createElement('div'); d.className = 'cxConv';
    d.innerHTML = '<span></span><button>ENTRAR</button><button class="nao">×</button>'; d.firstChild.textContent = `${n || de} chamou você pro Clubex!`;
    d.children[1].onclick = () => { d.remove(); NET.entrar(sala); }; d.children[2].onclick = () => d.remove();
    document.body.appendChild(d); setTimeout(() => d.remove(), 30000); NET.sfxEntra && NET.sfxEntra();
  }
  NET.addAmigo = (code, nome) => { code = String(code).toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6); if (code.length < 4 || code === D.code) return false; const a = D.amigos.find(x => x.code === code); if (a) a.nome = nome || a.nome; else D.amigos.push({ code, nome: nome || code }); salva(); return true; };

  /* ---------- chat ---------- */
  const chatLog = [];
  const ultimaMsg = new Map();
  function chatHost(id, txt) {
    const t = limpa(txt); if (!t) return; const agora = performance.now();
    if (agora - (ultimaMsg.get(id) || 0) < 600) return; ultimaMsg.set(id, agora);
    const pl = NET.players.get(id); if (!pl) return;
    const m = { t: 'c', id, n: pl.n, m: t }; bcast(m); chatRecebe(m);
  }
  function chatRecebe(m) {
    if (D.bloq.includes(m.id) || NET.mudos && NET.mudos.has(m.id)) return;
    const t = limpa(m.m); if (!t) return; const pl = NET.players.get(m.id), nome = (pl && pl.n) || m.n || m.id;
    chatLog.push({ id: m.id, n: nome, m: t, h: Date.now() }); if (chatLog.length > 80) chatLog.shift();
    if (pl && !pl.eu) balao(pl, t);
    pintaChat(m.id !== me.id);
  }
  NET.mudos = new Set();
  NET.enviarChat = txt => {
    const t = limpa(txt); if (!t) return; const r = NET.room; if (!r) return;
    if (/^\/(ajuda|help)/i.test(t)) { chatLog.push({ id: '_', n: 'Clubex', m: 'Enter fala · X emotes · M sala e amigos · Espaço pula · F ação · /nome Fulano muda seu nome', h: Date.now() }); pintaChat(); return; }
    const mn = t.match(/^\/nome\s+(.{1,20})$/i); if (mn) { NET.mudaNome(mn[1]); return; }
    if (r.host) chatHost(me.id, t); else { try { r.conn.send({ t: 'c', m: t }); } catch (e) {} }
  };
  NET.mudaNome = n => { D.nome = limpa(n).slice(0, 20); me.n = nomeCerto(); salva(); if (NET.isHost()) bcast({ t: 'n', id: me.id, n: me.n }); else envia({ t: 'n', n: me.n }); NET.msg('Seu nome agora é ' + me.n); atualizaPainel(); };
  NET.mutar = id => { if (NET.mudos.has(id)) NET.mudos.delete(id); else NET.mudos.add(id); atualizaPainel(); };
  NET.bloquear = id => { const i = D.bloq.indexOf(id); if (i >= 0) D.bloq.splice(i, 1); else D.bloq.push(id); salva(); const p = NET.players.get(id); if (p) removeVis(p); atualizaPainel(); };
  NET.denunciar = id => {
    const p = NET.players.get(id); D.denuncias.push({ id, n: p && p.n, quando: Date.now(), ultimas: chatLog.filter(x => x.id === id).slice(-5).map(x => x.m) }); D.denuncias = D.denuncias.slice(-30); salva();
    if (!NET.isHost()) envia({ t: 'rep', alvo: p ? p.n : id }); NET.msg('Denúncia guardada', 'o anfitrião foi avisado. Ainda não existe moderação central.');
  };

  /* ---------- emotes ---------- */
  const S = Math.sin, C = Math.cos, ab = Math.abs;
  const EMOTES = NET.EMOTES = [
    { id: 'acenar', n: 'Acenar', i: '👋', d: 2.6, f: t => ({ rz: S(t * 10) * .2 }) },
    { id: 'dancar', n: 'Dançar', i: '💃', d: 6, f: t => ({ rz: S(t * 7) * .22, y: ab(S(t * 7)) * .16, sx: C(t * 2.2) > 0 ? 1 : -1 }) },
    { id: 'rir', n: 'Rir', i: '😂', d: 3, f: t => ({ y: ab(S(t * 16)) * .1, sy: 1 + S(t * 16) * .04, rz: S(t * 8) * .05 }) },
    { id: 'chorar', n: 'Chorar', i: '😭', d: 3.5, f: t => ({ rz: S(t * 22) * .05, y: -.04, sy: .96 }) },
    { id: 'comemorar', n: 'Comemorar', i: '🎉', d: 3.5, f: t => ({ y: ab(S(t * 6)) * .5, rz: S(t * 12) * .12 }) },
    { id: 'sentar', n: 'Sentar no chão', i: '🪑', d: 8, f: t => ({ y: -.32, sy: .62, sx: 1.12 }), parado: true },
    { id: 'pose', n: 'Pose de herói', i: '🦸', d: 4, f: t => ({ rz: -.12, sx: 1.12, sy: 1.1, y: .06 }) },
    { id: 'provocar', n: 'Provocar', i: '😜', d: 3.2, f: t => ({ rz: S(t * 5) * .22, x: S(t * 5) * .15 }) },
    { id: 'surpresa', n: 'Surpresa', i: '😱', d: 2.2, f: t => ({ y: t < .3 ? t * 1.2 : .36 * Math.max(0, 1 - (t - .3) * 1.5), sy: 1.15, sx: .88 }) },
    { id: 'girar', n: 'Girar', i: '🌀', d: 2.4, f: t => ({ sx: C(t * 9), y: ab(S(t * 4)) * .1 }) },
    { id: 'deitar', n: 'Deitar', i: '🛌', d: 8, f: t => ({ rz: 1.45, y: -.28 }), parado: true },
    { id: 'coracao', n: 'Mandar coração', i: '💖', d: 3, f: t => ({ sx: 1 + S(t * 10) * .07, sy: 1 + S(t * 10) * .07 }) },
    { id: 'palmas', n: 'Palmas', i: '👏', d: 3.2, f: t => ({ sx: 1 + (S(t * 18) > 0 ? .06 : -.03), y: ab(S(t * 9)) * .04 }) },
    { id: 'flexionar', n: 'Flexionar', i: '💪', d: 3.4, f: t => ({ sx: 1.1 + S(t * 6) * .08, sy: 1.05, rz: S(t * 3) * .06 }) },
    { id: 'dormir', n: 'Dormir', i: '😴', d: 9, f: t => ({ rz: -.32 + S(t * 1.6) * .05, y: -.12, sy: .93 }), parado: true },
    { id: 'tremer', n: 'Tremer de medo', i: '🥶', d: 3, f: t => ({ x: S(t * 50) * .04, rz: S(t * 40) * .03 }) },
    { id: 'cambalhota', n: 'Cambalhota', i: '🤸', d: 1.6, f: t => ({ rz: t * 6.28 / 1.1 * (t < 1.1 ? 1 : 0), y: t < 1.1 ? S(t / 1.1 * Math.PI) * .7 : 0 }) },
    { id: 'robo', n: 'Robô', i: '🤖', d: 4, f: t => ({ x: (Math.floor(t * 3) % 2 ? 1 : -1) * .1, rz: (Math.floor(t * 5) % 3 - 1) * .1 }) },
    { id: 'pato', n: 'Grasnar', i: '🦆', d: 2, f: t => ({ y: ab(S(t * 14)) * .08, sy: 1 + S(t * 14) * .05 }) },
    { id: 'goiaba', n: 'Comer goiaba', i: '🍈', d: 3, f: t => ({ y: ab(S(t * 12)) * .04, rz: S(t * 6) * .05 }) },
  ];
  const REACOES = ['👍', '❤️', '😂', '😮', '🔥', '👏', '💀', '🍈'];
  NET.registrarEmote = def => { if (!EMOTES.find(e => e.id === def.id)) EMOTES.push(def); montaEmotes(); };   // pra adicionar emotes depois
  const emo = id => EMOTES.find(e => e.id === id);
  NET.emoteAtual = null;
  NET.emote = id => {
    const e = emo(id); if (!e || !NET.room) return;
    NET.emoteAtual = { id, t0: performance.now() / 1000, camAntes: (OPT.cam | 0) };
    if (!(OPT.cam | 0)) { OPT.cam = 2; OPT.third = true; }   // pra você ver o seu boneco fazendo o emote
    NET.say('em', { e: id }); NET.sfx && NET.sfx('em');
  };
  NET.emoteFim = (avisa = true) => { const a = NET.emoteAtual; if (!a) return; NET.emoteAtual = null; if (a.ico) { E.scene.remove(a.ico); a.ico = null; } if (a.camAntes === 0) { OPT.cam = 0; OPT.third = false; } if (avisa) NET.say('em', { e: null }); };
  NET.reacao = ico => { NET.say('re', { i: ico }); flutua(me, ico); };
  NET.on('em', (d, from) => { const p = NET.players.get(from); if (!p || D.bloq.includes(from)) return; p.em = d && d.e && emo(d.e) ? { id: d.e, t0: performance.now() / 1000 } : null; });
  NET.on('re', (d, from) => { const p = NET.players.get(from); if (p && !D.bloq.includes(from) && REACOES.includes(d && d.i)) flutua(p, d.i); });
  // interações sociais
  NET.cumprimentar = () => {
    let alvo = null, dm = 5; for (const p of lista()) if (!p.eu && p.f === me.f) { const d = Math.hypot(p.x - me.x, p.z - me.z); if (d < dm) { dm = d; alvo = p; } }
    NET.emote('acenar'); if (alvo) { NET.say('oi', { a: alvo.id }); NET.msg('Você cumprimentou ' + alvo.n); } else NET.msg('Ninguém por perto', 'acenou pro ar');
  };
  NET.on('oi', (d, from) => { if (d && d.a === me.id) { const p = NET.players.get(from); NET.msg(`👋 ${p ? p.n : 'Alguém'} cumprimentou você`, 'cumprimente de volta: tecla G... ou Z'); NET.sfx && NET.sfx('oi'); } });
  NET.poseGrupo = () => { NET.say('pg', {}); pgFaz(me); };
  NET.festa = () => { NET.say('fe', {}); festaFaz(me); };
  const near = p => p.f === me.f && Math.hypot(p.x - me.x, p.z - me.z) < 10;
  function pgFaz(origem) { for (const p of lista()) if (p.eu ? Math.hypot(origem.x - me.x, origem.z - me.z) < 10 : near(p) && Math.hypot(p.x - origem.x, p.z - origem.z) < 10) { if (p.eu) NET.emote('pose'); else p.em = { id: 'pose', t0: performance.now() / 1000 }; } flash(); }
  function festaFaz(origem) { for (const p of lista()) if (p.eu || (p.f === me.f)) for (const ico of ['🎉', '🎊', '✨']) setTimeout(() => flutua(p, ico), Math.random() * 600); NET.sfx && NET.sfx('festa'); }
  NET.on('pg', (d, from) => { const p = NET.players.get(from); if (p) pgFaz(p); });
  NET.on('fe', (d, from) => { const p = NET.players.get(from); if (p) festaFaz(p); });

  /* ---------- aparência dos outros ---------- */
  const emojiTex = {};
  const txtTex = (txt, w, h, desenho) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); desenho(g, w, h, txt); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.minFilter = t.magFilter = THREE.NearestFilter; return t; };
  const sp = (tex, w, h) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false, fog: false })); s.scale.set(w, h, 1); s.renderOrder = 20; return s; };
  const etiqueta = (nome, col) => txtTex(nome, 192, 40, (g, w, h, t) => { g.font = '26px VT323, monospace'; g.textAlign = 'center'; g.textBaseline = 'middle'; const tw = Math.min(w - 8, g.measureText(t).width + 16); g.fillStyle = 'rgba(8,6,16,.7)'; g.fillRect((w - tw) / 2, 4, tw, h - 8); g.fillStyle = col; g.fillText(t, w / 2, h / 2 + 1, w - 20); });
  function quebra(g, t, max) { const ps = t.split(' '), ls = []; let l = ''; for (const p of ps) { if (g.measureText(l + ' ' + p).width > max && l) { ls.push(l); l = p; } else l = l ? l + ' ' + p : p; } ls.push(l); return ls.slice(0, 4); }
  function balaoTex(t) { return txtTex(t, 256, 112, (g, w, h, s) => { g.font = '24px VT323, monospace'; const ls = quebra(g, s, 224), alt = ls.length * 24 + 16; g.fillStyle = '#fffdf0'; g.strokeStyle = '#241726'; g.lineWidth = 3; const y0 = h - alt - 12; g.beginPath(); g.roundRect ? g.roundRect(4, y0, w - 8, alt, 8) : g.rect(4, y0, w - 8, alt); g.fill(); g.stroke(); g.beginPath(); g.moveTo(w / 2 - 8, y0 + alt); g.lineTo(w / 2, y0 + alt + 10); g.lineTo(w / 2 + 8, y0 + alt); g.fill(); g.fillStyle = '#241726'; g.textAlign = 'center'; ls.forEach((l, i) => g.fillText(l, w / 2, y0 + 26 + i * 24, w - 20)); }); }
  const emojiSprite = ico => { if (!emojiTex[ico]) emojiTex[ico] = txtTex(ico, 64, 64, (g, w, h, t) => { g.font = '48px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, w / 2, h / 2 + 3); }); return sp(emojiTex[ico], .8, .8); };
  const SKINS = () => E.SKINS || [];
  function desenhaAvatar(a, costas) {
    const c = document.createElement('canvas'); c.width = 96; c.height = 128; const g = c.getContext('2d');
    const sk = SKINS().find(s => s.id === (a && a.s));
    if (sk && sk.club) { const ci = E.clubImg(sk.club); const pinta = () => { const h = 128, w = Math.min(96, h * ci.aspect), hh = w / ci.aspect; g.clearRect(0, 0, 96, 128); if (costas) { g.save(); g.translate(96, 0); g.scale(-1, 1); } g.drawImage(ci.img, (96 - w) / 2, 128 - hh, w, hh); if (costas) { g.restore(); g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(26,18,22,.55)'; g.fillRect(0, 0, 96, 128); g.globalCompositeOperation = 'source-over'; } c._t && (c._t.needsUpdate = true); }; ci.ready.then(pinta); }
    else { try { E.avatar.desenha(g, 96, 128, a && a.l, a && a.c, costas ? Math.PI : 0); } catch (e) {} }
    const t = E.texFrom(c); c._t = t; return t;
  }
  const remotos = new Map();   // id → visual
  function visual(p) {
    let v = remotos.get(p.id); if (v) return v;
    const g = new THREE.Group(), a = p.a || {};
    const front = desenhaAvatar(a, false), back = desenhaAvatar(a, true);
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 1.6), E.basic({ map: front, transparent: true, alphaTest: .5 }));
    const tag = sp(etiqueta(p.n || '?', cor(p.id)), 1.9, .4); tag.position.set(0, 1.0, 0);
    g.add(mesh, tag); E.scene.add(g);
    v = { g, mesh, tag, front, back, nome: p.n, bal: null, balT: 0, ico: null, icoT: 0, flut: [], t: Math.random() * 9, x: p.x, y: p.y, z: p.z, r: p.r, ly: 0 };
    remotos.set(p.id, v); return v;
  }
  function removeVis(p) { const v = remotos.get(p.id); if (!v) return; E.scene.remove(v.g); remotos.delete(p.id); }
  function refaz(p) { removeVis(p); }
  function balao(p, t) { const v = visual(p); if (v.bal) v.g.remove(v.bal); v.bal = sp(balaoTex(t), 2.4, 1.05); v.bal.position.set(0, 1.75, 0); v.g.add(v.bal); v.balT = 6.5; }
  function flutua(p, ico) { if (p.eu) { me.flut = me.flut || []; const s = emojiSprite(ico); s.userData.t = 0; s.userData.dx = (Math.random() - .5) * .7; E.scene.add(s); me.flut.push(s); return; } const v = visual(p), s = emojiSprite(ico); s.userData.t = 0; s.userData.dx = (Math.random() - .5) * .7; v.g.add(s); v.flut.push(s); }
  function avFlut(arr, base, dt, y0) { for (let i = arr.length - 1; i >= 0; i--) { const s = arr[i]; s.userData.t += dt; const k = s.userData.t / 1.8; s.position.set((base ? base.x : 0) + s.userData.dx, (base ? base.y : 0) + y0 + k * 1.1, base ? base.z : 0); s.material.opacity = Math.max(0, 1 - k * k); if (k >= 1) { s.parent && s.parent.remove(s); s.material.dispose(); arr.splice(i, 1); } } }
  NET.pos = id => { const p = NET.players.get(id); if (!p) return null; if (p.eu) return { x: me.x, y: me.y, z: me.z }; return { x: p.x, y: p.y, z: p.z, f: p.f }; };
  // onde ESTA tela está desenhando o jogador (posição suavizada): é nela que o atirador mira
  NET.visPos = id => { const p = NET.players.get(id); if (!p) return null; if (p.eu) return { x: player.pos.x, y: me.y, z: player.pos.z }; const v = remotos.get(id); return v && v.g.visible ? { x: v.x, y: v.y, z: v.z } : { x: p.x, y: p.y || 0, z: p.z }; };

  /* ---------- pulsação da rede ----------
     Roda num relógio próprio (setInterval), FORA do laço de desenho: antes ela parava quando o jogo pausava,
     quando a fase terminava ou quando a aba ia pro fundo, e em 12–15 s um jogador derrubava o outro da sala
     (era o bug do "voltar pro Clubex desconecta o amigo"). Agora a posição e o "estou vivo" seguem sempre. */
  const TEMPO_MORTO = 25000;   // sem notícia nenhuma por 25 s = caiu de verdade
  let tPing = 0;
  function lePosicao() {
    const L = E.L; if (!L || !state.started) return;
    me.f = L.id; me.x = player.pos.x; me.z = player.pos.z; me.r = player.yaw; me.y = L.vert ? L.vert.y : E.ground(me.x, me.z);
  }
  function pulso() {
    if (!NET.ativo) return;
    const r = NET.room, now = performance.now();
    lePosicao();
    const m = { t: 'p', x: +me.x.toFixed(2), y: +me.y.toFixed(2), z: +me.z.toFixed(2), r: +me.r.toFixed(2), f: me.f, mv: state.paused ? 0 : me.mv, pr: NET.pExtra.pr, z2: NET.pExtra.z2, mo: NET.pExtra.mo };   // mo: montado em quê ('orelha', 'ted'), pros outros te verem em cima do cachorro
    if (r && !r.offline) { if (r.host) bcast(Object.assign({ id: me.id }, m)); else if (r.conn && r.conn.open && !r.conectando) { try { r.conn.send(m); } catch (e) {} } }
    if ((tPing -= 1) <= 0) {
      tPing = 50; pingSync();
      if (NET.isHost()) for (const p of lista()) if (!p.eu && now - (p.last || now) > TEMPO_MORTO) { const c = NET.room.clients.get(p.id); try { c && c.close(); } catch (e) {} saiu(p.id); }
    }
    if (r && !r.host && r.ult && now - r.ult > TEMPO_MORTO && !r.conectando && !r.desistiu) { r.desistiu = true; NET.msg('Conexão com a sala perdida', 'reconectando...'); const code = r.code; setTimeout(() => NET.ativo && NET.room === r && NET.entrar(code, 1), 200); }
  }
  setInterval(pulso, 100);
  NET.pulso = pulso;   // testes

  /* ---------- laço (chamado todo quadro pelo main.js): só a parte visual ---------- */
  const q = new THREE.Vector3();
  E.netTick = dt => {
    if (!NET.ativo || !state.started) { for (const v of remotos.values()) v.g.visible = false; return; }
    const L = E.L, now = performance.now(), cam = E.camera, ts = now / 1000;
    lePosicao();
    me.mv = player.run !== undefined && (Math.hypot(me.x - (me.lx ?? me.x), me.z - (me.lz ?? me.z)) > .003) ? 1 : 0; me.lx = me.x; me.lz = me.z;
    if (NET.emoteAtual) {
      const a = NET.emoteAtual, e = emo(a.id);
      if (!e || ts - a.t0 > e.d || me.mv && ts - a.t0 > .25) NET.emoteFim();
    }
    // meu emote no boneco do extras.js (ele só aparece em 3ª pessoa)
    const av = E.avatarMesh && E.avatarMesh();
    if (av && av.visible && NET.emoteAtual) {
      const a = NET.emoteAtual, e = emo(a.id), r = e.f(ts - a.t0);
      av.position.y += r.y || 0; if (r.x) { av.position.x += Math.cos(player.yaw) * r.x; av.position.z -= Math.sin(player.yaw) * r.x; }
      av.rotateZ(r.rz || 0); av.scale.x *= (r.sx ?? 1); av.scale.y *= (r.sy ?? 1);
      if (!a.ico) { a.ico = emojiSprite(e.i); E.scene.add(a.ico); }
    } else if (NET.emoteAtual && NET.emoteAtual.ico) { NET.emoteAtual.ico.visible = false; }
    if (NET.emoteAtual && NET.emoteAtual.ico && av && av.visible) { const s = NET.emoteAtual.ico; s.visible = true; s.position.set(av.position.x, av.position.y + 1.35, av.position.z); s.material.opacity = .9; }
    if (me.flut) avFlut(me.flut, { x: me.x, y: me.y, z: me.z }, dt, 2.1);
    // outros jogadores
    for (const p of lista()) {
      if (p.eu) continue;
      const v = remotos.get(p.id);
      const ver = p.f === me.f && !D.bloq.includes(p.id) && p.a !== undefined;
      if (!ver) { if (v) v.g.visible = false; continue; }
      const vv = visual(p); vv.g.visible = true;
      if (vv.nome !== p.n) { vv.nome = p.n; vv.tag.material.map = etiqueta(p.n || '?', cor(p.id)); vv.tag.material.needsUpdate = true; }
      const k = Math.min(1, dt * 12); vv.x += (p.x - vv.x) * k; vv.z += (p.z - vv.z) * k; vv.y += (p.y - vv.y) * Math.min(1, dt * 16);
      if (Math.hypot(p.x - vv.x, p.z - vv.z) > 12) { vv.x = p.x; vv.z = p.z; vv.y = p.y; }
      vv.t += dt; let y = vv.y + .8, rz = 0, sx = 1, sy = 1, dx = 0;
      const anda = p.mv; let ico = null;
      if (p.em) { const e = emo(p.em.id), tt = ts - p.em.t0; if (!e || tt > e.d) p.em = null; else { const r = e.f(tt); y += r.y || 0; rz = r.rz || 0; sx = r.sx ?? 1; sy = r.sy ?? 1; dx = r.x || 0; ico = e.i; if (anda && tt > .4 && !e.parado) p.em = null; } }
      else if (anda) { rz = S(vv.t * 9) * .09; y += ab(S(vv.t * 9)) * .07; }
      // montado no Orelha/TED (passeio com amigos): o cachorro embaixo e a pessoa sentada em cima
      if (p.mo && (p.mo === 'orelha' || p.mo === 'ted')) {
        if (!vv.cao || vv.cao.userData.k !== p.mo) { if (vv.cao) vv.g.remove(vv.cao); const ci = E.clubImg(p.mo), c = document.createElement('canvas'); c.width = ci.W; c.height = ci.H; const t = E.texFrom(c); ci.ready.then(() => { c.getContext('2d').drawImage(ci.img, 0, 0); t.needsUpdate = true; });
          vv.cao = new THREE.Mesh(new THREE.PlaneGeometry(1.6 * ci.aspect, 1.6), E.basic({ map: t, transparent: true, alphaTest: .5 })); vv.cao.userData.k = p.mo; vv.g.add(vv.cao); }
        vv.cao.visible = true; vv.cao.position.set(0, vv.y + .78 + (anda ? Math.abs(S(vv.t * 10)) * .06 : 0), 0); vv.cao.rotation.set(0, Math.atan2(cam.position.x - vv.x, cam.position.z - vv.z), 0);
        y += .45;
      } else if (vv.cao) vv.cao.visible = false;
      vv.g.position.set(vv.x, 0, vv.z);
      vv.mesh.position.set(0, y - vv.y * 0, 0); vv.mesh.position.y = y;
      const ang = Math.atan2(cam.position.x - vv.x, cam.position.z - vv.z);
      vv.mesh.rotation.set(0, ang, 0); vv.mesh.rotateZ(rz); vv.mesh.scale.set(sx, sy, 1);
      if (dx) { vv.mesh.position.x += Math.cos(ang) * dx; vv.mesh.position.z -= Math.sin(ang) * dx; }
      // de costas ou de frente, conforme pra onde ele olha em relação à câmera
      const fx = -Math.sin(p.r), fz = -Math.cos(p.r), dxc = vv.x - cam.position.x, dzc = vv.z - cam.position.z;
      const tex = (fx * dxc + fz * dzc > 0) ? vv.back : vv.front; if (vv.mesh.material.map !== tex) { vv.mesh.material.map = tex; vv.mesh.material.needsUpdate = true; }
      vv.tag.position.set(0, y + .95 - 0, 0);
      if (vv.bal) { vv.balT -= dt; vv.bal.position.set(0, y + 1.7, 0); if (vv.balT <= 0) { vv.g.remove(vv.bal); vv.bal.material.dispose(); vv.bal = null; } else vv.bal.material.opacity = Math.min(1, vv.balT * 2); }
      if (ico && !vv.icoSp) { vv.icoSp = emojiSprite(ico); vv.g.add(vv.icoSp); vv.icoSp.userData.ico = ico; }
      if (vv.icoSp && (!ico || vv.icoSp.userData.ico !== ico)) { vv.g.remove(vv.icoSp); vv.icoSp = null; if (ico) { vv.icoSp = emojiSprite(ico); vv.g.add(vv.icoSp); vv.icoSp.userData.ico = ico; } }
      if (vv.icoSp) vv.icoSp.position.set(0, y + 1.3 + S(vv.t * 4) * .05, 0);
      avFlut(vv.flut, null, dt, y + 1.3);
      const mk = NET.marcas.get(p.id);
      if (mk && (!vv.mkSp || vv.mkSp.userData.ico !== mk)) { if (vv.mkSp) vv.g.remove(vv.mkSp); vv.mkSp = emojiSprite(mk); vv.mkSp.userData.ico = mk; vv.g.add(vv.mkSp); }
      if (!mk && vv.mkSp) { vv.g.remove(vv.mkSp); vv.mkSp = null; }
      if (vv.mkSp) vv.mkSp.position.set(0, y + 1.95 + S(vv.t * 5) * .06, 0);
    }
    for (const [id, v] of remotos) if (!NET.players.has(id)) { E.scene.remove(v.g); remotos.delete(id); }
    NET.tick && NET.tick(dt);
  };

  /* ---------- interface ---------- */
  let ui = null, painelAberto = null;
  const teclando = () => { const a = document.activeElement; return !!(a && (a.tagName === 'INPUT' || a.tagName === 'TEXTAREA')); };
  NET.teclando = teclando;
  function montaUI() {
    if (ui) return; ui = {};
    const css = document.createElement('style'); css.textContent = `
    .cxUI{position:fixed;z-index:35;font-family:'VT323',monospace;color:#f4efdc;font-size:clamp(16px,2.6vmin,21px)}
    .cxUI.off,.cxUI .off{display:none!important}
    #cxChat{left:calc(8px + env(safe-area-inset-left));bottom:calc(8px + env(safe-area-inset-bottom));width:min(46vw,380px);pointer-events:none}
    #cxChat .log{max-height:30vh;overflow-y:auto;display:flex;flex-direction:column;gap:1px;padding:4px 6px;background:rgba(8,6,16,.0);transition:background .2s;pointer-events:none;text-shadow:0 0 3px #000,0 0 2px #000}
    #cxChat.aberto .log{background:rgba(8,6,16,.88);pointer-events:auto;border:2px solid #3d3468;border-top:0;border-bottom:0;min-height:18vh;max-height:34vh}
    #cxChat .log div{line-height:1.05;word-break:break-word;transition:opacity 1s}
    #cxChat:not(.aberto) .log div.vel{opacity:0;height:0;overflow:hidden}
    #cxChat .tools,#cxChat .fast{display:none;gap:4px;flex-wrap:wrap;pointer-events:auto;background:rgba(8,6,16,.9);padding:4px 6px;border:2px solid #3d3468;border-bottom:0;border-radius:8px 8px 0 0}
    #cxChat .fast{border-radius:0;border-top:0;border-bottom:0}
    #cxChat.aberto .tools,#cxChat.aberto .fast{display:flex}
    #cxChat .tools button,#cxChat .fast button{font:inherit;color:#f4efdc;background:#241c44;border:2px solid #3d3468;border-radius:8px;padding:2px 8px;min-height:34px;cursor:pointer}
    #cxChat .tools button:hover,#cxChat .fast button:hover{border-color:#ffd94a}
    #cxChat .fast button{font-size:1.3em;padding:0 6px}
    #cxChat.aberto .log{border-radius:0;border-top:0}
    #cxChat form{display:none;pointer-events:auto}
    #cxChat.aberto form{display:flex}
    #cxChat input{flex:1;font:inherit;font-size:1.05em;background:#120e22;color:#fff;border:2px solid #ffd94a;border-radius:0 0 8px 8px;padding:6px 8px;min-width:0;outline:none}
    #cxBar{right:calc(8px + env(safe-area-inset-right));bottom:calc(8px + env(safe-area-inset-bottom));display:flex;gap:6px;pointer-events:auto}
    body.touch #cxBar{bottom:auto;top:calc(64px + env(safe-area-inset-top));right:calc(10px + env(safe-area-inset-right));flex-direction:row}
    body.touch #cxBar button{min-width:46px;min-height:46px;padding:0}
    body.cxJogo.touch #bHint,body.cxJogo.touch #bCap{display:none!important}
    body.cxJogo.touch #bRun{right:112px!important;bottom:26px!important}   /* v2.19: o botão de correr aparece também nos minijogos (no lugar do botão de dica, que some aqui) */
    body.cxAtk.touch #bAct{display:none!important}
    #cxBar button,.cxP button,.cxConv button,#cxHud button{font:inherit;color:#f4efdc;background:rgba(18,14,34,.9);border:2px solid #3d3468;border-radius:10px;padding:4px 10px;min-height:40px;cursor:pointer;line-height:1}
    #cxBar button:hover,.cxP button:hover{border-color:#ffd94a}
    #cxBar button{min-width:44px;position:relative}
    #cxBar .nova:after{content:'';position:absolute;right:2px;top:2px;width:10px;height:10px;border-radius:50%;background:#ff5d4e}
    .cxP{left:50%;top:50%;transform:translate(-50%,-50%);width:min(94vw,560px);max-height:86vh;overflow-y:auto;background:rgba(10,8,22,.96);border:2px solid #5a4a90;border-radius:14px;padding:12px 14px;box-shadow:0 0 40px #000;touch-action:pan-y}
    body.touch .cxP{left:calc(8px + env(safe-area-inset-left));transform:translateY(-50%);width:min(66vw,540px);max-height:92vh}
    .cxP h2{font-weight:400;margin:0 0 6px;color:#ffd94a;font-size:1.5em;display:flex;justify-content:space-between;align-items:center}
    .cxP h3{font-weight:400;margin:10px 0 4px;color:#ff8f6a;font-size:1.1em}
    .cxP .x{min-width:40px}
    .cxP .grade{display:grid;grid-template-columns:repeat(auto-fill,minmax(112px,1fr));gap:6px}
    .cxP .grade button{display:flex;flex-direction:column;align-items:center;gap:2px;padding:6px 4px}
    .cxP .grade button b{font-weight:400;font-size:1.9em;line-height:1}
    .cxP .grade button small{font-size:.8em;opacity:.85}
    .cxP .li{display:flex;align-items:center;gap:6px;padding:4px 6px;border:2px solid #2e2650;border-radius:8px;margin:3px 0;flex-wrap:wrap;background:#161229}
    .cxP .li .n{flex:1 1 120px;min-width:0}
    .cxP .li small{opacity:.7}
    .cxP .li button{min-height:34px;padding:2px 8px}
    .cxP input{font:inherit;background:#120e22;color:#fff;border:2px solid #3d3468;border-radius:8px;padding:5px 8px;min-width:0;width:140px}
    .cxP .cod{font-size:1.6em;letter-spacing:.14em;color:#ffd94a}
    .cxP p{margin:4px 0;line-height:1.1}
    .cxConv{position:fixed;z-index:60;left:50%;top:14%;transform:translateX(-50%);display:flex;gap:8px;align-items:center;background:rgba(10,8,22,.96);border:2px solid #ffd94a;border-radius:12px;padding:8px 12px;font-family:'VT323',monospace;color:#fff;font-size:clamp(18px,3vmin,24px)}
    .cxConv button{background:#ffd94a;color:#191200;border-color:#ffd94a}.cxConv .nao{background:transparent;color:#fff;border-color:#555}
    #cxHud{left:50%;top:calc(10px + env(safe-area-inset-top));transform:translateX(-50%);text-align:center;pointer-events:none;text-shadow:0 0 4px #000,0 0 2px #000;font-size:clamp(20px,3.6vmin,32px);z-index:34}
    #cxHud .l{font-size:.7em;line-height:1.05;color:#ffe9a8;margin-top:2px;white-space:pre-line}
    #cxFlash{position:fixed;inset:0;background:#fff;opacity:0;pointer-events:none;z-index:70;transition:opacity .5s}
    #cxJump,#cxAct{position:fixed;z-index:35;width:70px;height:70px;border-radius:14px;font-size:30px;display:none;align-items:center;justify-content:center;padding:0;background:rgba(14,11,26,.62);border:2px solid rgba(255,233,168,.55);box-shadow:0 3px 0 rgba(0,0,0,.5);color:#ece6cf;touch-action:none}
    #cxJump:active,#cxAct:active{background:rgba(255,217,74,.45)}
    body.touch.cxJogo #cxJump,body.touch.cxJogo #cxAct{display:flex}
    @media (pointer:coarse){body.cxJogo #cxJump,body.cxJogo #cxAct{display:flex}}
    #cxJump{width:64px;height:64px;font-size:26px}#cxAct{width:78px;height:78px;font-size:34px;border-color:rgba(255,217,74,.8)}
    `; document.head.appendChild(css);
    const mk = (tag, id, cls, html, pai = document.body) => { const d = document.createElement(tag); if (id) d.id = id; d.className = cls || ''; if (html) d.innerHTML = html; pai.appendChild(d); return d; };
    ui.chat = mk('div', 'cxChat', 'cxUI', '<div class="tools"><button type="button" data-t="emotes">😀 Emotes</button><button type="button" data-t="oi">🤝 Oi</button><button type="button" data-t="sala">👥 Sala</button><button type="button" data-t="mural">🎪 Mural</button><button type="button" data-t="x">✕</button></div><div class="log"></div><div class="fast"></div><form autocomplete="off"><input maxlength="120" placeholder="mensagem... (Enter envia, Esc fecha)"></form>');
    ui.bar = mk('div', 'cxBar', 'cxUI', '<button data-a="chat" title="Chat (Enter)">💬</button><button data-a="emote" title="Emotes (X)">😀</button><button data-a="sala" title="Sala e amigos (M)">👥</button>');
    ui.hud = mk('div', 'cxHud', 'cxUI off', '<div class="t"></div><div class="l"></div>');
    ui.flash = mk('div', 'cxFlash', '');
    ui.jump = mk('button', 'cxJump', '', '⤒'); ui.act = mk('button', 'cxAct', '', '🍈'); toque(ui.jump, jumpFns); toque(ui.act, actFns);
    ui.emotes = mk('div', 'cxEmotes', 'cxUI cxP off'); ui.sala = mk('div', 'cxSala', 'cxUI cxP off');
    ui.log = ui.chat.querySelector('.log'); ui.inp = ui.chat.querySelector('input'); ui.form = ui.chat.querySelector('form');
    const para = e => e.stopPropagation();
    ui.inp.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Escape') { e.preventDefault(); fechaChat(); } });
    ui.inp.addEventListener('keyup', para); ui.inp.addEventListener('keypress', para);
    ui.form.addEventListener('submit', e => { e.preventDefault(); const v = ui.inp.value; ui.inp.value = ''; if (v.trim()) NET.enviarChat(v); fechaChat(); });
    ui.bar.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.a === 'chat') abreChat(); if (b.dataset.a === 'emote') alternaPainel('emotes'); if (b.dataset.a === 'sala') alternaPainel('sala'); });
    ui.fast = ui.chat.querySelector('.fast'); ui.fast.innerHTML = EMOTES.slice(0, 8).map(e => `<button type="button" data-e="${e.id}" title="${e.n}">${e.i}</button>`).join('') + REACOES.slice(0, 4).map(r => `<button type="button" data-r="${r}">${r}</button>`).join('');
    ui.chat.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return; const t = b.dataset.t;
      if (b.dataset.e) { NET.emote(b.dataset.e); return; } if (b.dataset.r) { NET.reacao(b.dataset.r); return; }
      if (t === 'x') fechaChat(); else if (t === 'oi') NET.cumprimentar(); else if (t === 'emotes') { fechaChat(true); alternaPainel('emotes'); } else if (t === 'sala') { fechaChat(true); alternaPainel('sala'); } else if (t === 'mural') { fechaChat(true); E.abrirMural({ dentro: true }); }
    });
    for (const p of [ui.emotes, ui.sala, ui.chat, ui.bar]) { p.addEventListener('mousedown', para); p.addEventListener('touchstart', para, { passive: true }); }
    ui.emotes.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return; if (b.dataset.x) return fechaPaineis();
      if (b.dataset.e) { NET.emote(b.dataset.e); fechaPaineis(); }
      if (b.dataset.r) { NET.reacao(b.dataset.r); fechaPaineis(); }
      if (b.dataset.s) { ({ oi: NET.cumprimentar, pose: NET.poseGrupo, festa: NET.festa })[b.dataset.s](); fechaPaineis(); }
    });
    ui.sala.addEventListener('click', clicaSala);
    addEventListener('keydown', e => {
      if (!NET.ativo || !state.started || state.paused || teclando() || e.repeat && e.code !== 'Space') return;
      if (e.code === 'Enter' || e.code === 'KeyT') { e.preventDefault(); abreChat(); }
      else if (e.code === 'Tab') { e.preventDefault(); NET.cursor(); }
      else if (e.code === 'KeyX') { e.preventDefault(); alternaPainel('emotes'); }
      else if (e.code === 'KeyM') { e.preventDefault(); alternaPainel('sala'); }
      else if (e.code === 'KeyZ') { NET.cumprimentar(); }
      else if (e.code === 'Escape' && painelAberto) { e.preventDefault(); fechaPaineis(); }
      else if (painelAberto === 'emotes' && /^Digit[1-9]$/.test(e.code)) { const it = EMOTES[+e.code.slice(-1) - 1]; if (it) { NET.emote(it.id); fechaPaineis(); } }
    }, true);
    addEventListener('pointerdown', e => { if (painelAberto && !e.target.closest('.cxP,#cxBar')) fechaPaineis(); }, true);
    montaEmotes(); pintaChat(false);
  }
  function mostraUI(on) { if (!ui) return; for (const k of ['chat', 'bar']) ui[k].classList.toggle('off', !on); if (!on) { ui.hud.classList.add('off'); fechaPaineis(); fechaChat(); } }
  NET.mostraUI = mostraUI;
  function abreChat() { if (!ui) return; ui.chat.classList.add('aberto'); ui.bar.firstChild.classList.remove('nova'); E.livre = true; try { document.exitPointerLock && document.exitPointerLock(); } catch (e) {} E.soltarTeclas && E.soltarTeclas(); ui.inp.focus(); pintaChat(false); }
  function fechaChat(semLock) { if (!ui) return; ui.chat.classList.remove('aberto'); ui.inp.blur(); E.livre = false; if (!semLock) E.lockPtr && !E.isTouch && E.lockPtr(); pintaChat(false); }
  function pintaChat(novo) {
    if (!ui) return;
    const aberto = ui.chat.classList.contains('aberto'), agora = Date.now();
    ui.log.innerHTML = '';
    for (const m of (aberto ? chatLog.slice(-60) : chatLog.filter(x => agora - x.h < 7000).slice(-4))) { const d = document.createElement('div'); const b = document.createElement('b'); b.textContent = m.n; b.style.color = m.id === '_' ? '#ffd94a' : cor(m.id); d.append(b, document.createTextNode(': ' + m.m));  ui.log.appendChild(d); }
    ui.log.scrollTop = 1e6;
    if (novo && !aberto) { ui.bar.firstChild.classList.add('nova'); NET.sfx && NET.sfx('msg'); }
    if (!aberto) { clearTimeout(pintaChat.t); if (chatLog.some(x => agora - x.h < 7000)) pintaChat.t = setTimeout(() => pintaChat(false), 1000); }
  }
  function montaEmotes() {
    if (!ui) return;
    ui.emotes.innerHTML = `<h2>Emotes <button class="x" data-x="1">✕</button></h2><div class="grade">${EMOTES.map((e, i) => `<button data-e="${e.id}"><b>${e.i}</b><small>${i < 9 ? (i + 1) + ' · ' : ''}${e.n}</small></button>`).join('')}</div>
    <h3>Reações rápidas</h3><div class="grade">${REACOES.map(r => `<button data-r="${r}"><b>${r}</b></button>`).join('')}</div>
    <h3>Juntos</h3><div class="grade"><button data-s="oi"><b>🤝</b><small>Cumprimentar (Z)</small></button><button data-s="pose"><b>📸</b><small>Pose em grupo</small></button><button data-s="festa"><b>🎊</b><small>Comemoração</small></button></div>`;
  }
  function alternaPainel(k) { if (painelAberto === k) return fechaPaineis(); fechaPaineis(); painelAberto = k; ui[k].classList.remove('off'); try { document.exitPointerLock && document.exitPointerLock(); } catch (e) {} E.soltarTeclas && E.soltarTeclas(); if (k === 'sala') atualizaPainel(true); }
  function fechaPaineis() { if (!ui) return; painelAberto = null; ui.emotes.classList.add('off'); ui.sala.classList.add('off'); E.lockPtr && !E.isTouch && !teclando() && E.lockPtr(); }
  NET.fechaPaineis = fechaPaineis;
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const amigoStatus = {};
  function atualizaPainel(forca) {
    if (!ui || painelAberto !== 'sala') return;
    const r = NET.room, host = NET.isHost(), link = `${location.origin}${location.pathname}?clubex=${r ? r.code : D.code}`;
    const jogs = lista().sort((a, b) => (b.eu ? 1 : 0) - (a.eu ? 1 : 0));
    ui.sala.innerHTML = `<h2>Sala do Clubex <button class="x" data-x="1">✕</button></h2>
      <p>${host ? 'Sua sala' : 'Sala de ' + esc((NET.players.get(r && r.hostId) || {}).n || (r ? r.code : '?'))} · código <span class="cod">${esc(r ? r.code : '------')}</span></p>
      <p><button data-a="mural" style="background:#ffd94a;color:#1b1530">🎪 Mural: código, convite e amigos</button></p>
      <p><button data-a="copiar" data-v="${esc(link)}">📋 Copiar link de convite</button> ${host ? '' : '<button data-a="minha">🏠 Minha sala</button>'}</p>
      <p><small>Entrar na sala de um amigo:</small><br><input id="cxCod" maxlength="6" placeholder="CÓDIGO" style="text-transform:uppercase"> <button data-a="entrar">ENTRAR</button></p>
      <h3>Jogadores (${jogs.length})</h3>
      ${jogs.map(p => `<div class="li"><span class="n" style="color:${cor(p.id)}">${esc(p.n)}${p.eu ? ' (você)' : ''}${p.id === (r && (r.hostId || (host && me.id))) ? ' ★' : ''}<br><small>${p.f ? esc((E.nomeFase && E.nomeFase(p.f)) || p.f) : ''}</small></span>${p.eu ? '' : `<button data-a="mudo" data-id="${p.id}" title="Silenciar chat">${NET.mudos.has(p.id) ? '🔇' : '🔈'}</button><button data-a="bloq" data-id="${p.id}" title="Bloquear">${D.bloq.includes(p.id) ? '✅' : '🚫'}</button><button data-a="rep" data-id="${p.id}" title="Denunciar">⚠</button><button data-a="amigo" data-id="${p.id}" title="Adicionar aos amigos">➕</button>`}</div>`).join('')}
      <h3>Amigos</h3>
      <p><small>Seu código de amigo: <b class="cod" style="font-size:1.2em">${esc(D.code)}</b> — passe pra quem quiser te adicionar.</small></p>
      ${D.amigos.length ? D.amigos.map(a => { const s = amigoStatus[a.code]; return `<div class="li"><span class="n">${esc(a.nome)}<br><small>${a.code} · ${s === undefined ? 'toque em ⟳ pra ver' : s ? (s.sala ? 'online' + (s.np ? ' · ' + s.np + ' na sala' : '') : 'online') : 'offline'}</small></span><button data-a="chk" data-id="${a.code}">⟳</button>${host ? `<button data-a="conv" data-id="${a.code}">Convidar</button>` : ''}<button data-a="vai" data-id="${a.code}">Ir</button><button data-a="tira" data-id="${a.code}">✕</button></div>`; }).join('') : '<p><small>Nenhum amigo ainda.</small></p>'}
      <p><input id="cxNovo" maxlength="6" placeholder="código do amigo" style="text-transform:uppercase"> <button data-a="add">ADICIONAR</button></p>
      <h3>Seu nome</h3><p><input id="cxNome" maxlength="20" value="${esc(D.nome)}" placeholder="${esc(nomeCerto())}"> <button data-a="nome">SALVAR</button></p>
      <p><small>Os jogadores se conectam direto entre si (WebRTC). Em algumas redes de celular/empresa a conexão pode falhar.</small></p>`;
  }
  function clicaSala(e) {
    const b = e.target.closest('button'); if (!b) return; const a = b.dataset.a, id = b.dataset.id; if (b.dataset.x) return fechaPaineis();
    if (a === 'copiar') { const v = b.dataset.v; (navigator.clipboard ? navigator.clipboard.writeText(v) : Promise.reject()).then(() => NET.msg('Link copiado!', 'manda pro seu amigo'), () => { prompt('Copie o link:', v); }); }
    else if (a === 'minha') NET.criar();
    else if (a === 'entrar') NET.entrar(ui.sala.querySelector('#cxCod').value);
        else if (a === 'mudo') NET.mutar(id);
    else if (a === 'bloq') NET.bloquear(id);
    else if (a === 'rep') NET.denunciar(id);
    else if (a === 'amigo') { const p = NET.players.get(id); if (NET.addAmigo(id, p && p.n)) { NET.msg('Amigo adicionado'); atualizaPainel(); } }
    else if (a === 'add') { if (NET.addAmigo(ui.sala.querySelector('#cxNovo').value)) { NET.msg('Amigo adicionado'); atualizaPainel(); } else NET.msg('Código inválido'); }
    else if (a === 'tira') { D.amigos = D.amigos.filter(x => x.code !== id); salva(); atualizaPainel(); }
    else if (a === 'chk') { amigoStatus[id] = undefined; b.textContent = '…'; NET.pingAmigo(id).then(r => { amigoStatus[id] = r || false; if (r && r.n) { const am = D.amigos.find(x => x.code === id); if (am && am.nome === id) { am.nome = r.n; salva(); } } atualizaPainel(); }); }
    else if (a === 'conv') NET.convidar(id);
    else if (a === 'vai') NET.pingAmigo(id).then(r => { if (r && r.sala) NET.entrar(r.sala); else NET.msg('Amigo offline ou sem sala aberta'); });
    else if (a === 'mural') { fechaPaineis(); E.abrirMural({ dentro: true }); }
    else if (a === 'nome') NET.mudaNome(ui.sala.querySelector('#cxNome').value);
  }
  // cursor livre (PC): solta o mouse sem sair da tela cheia; clicar no jogo prende o mouse de novo
  NET.cursor = (on, quieto) => { if (on === undefined) on = !!document.pointerLockElement; if (on) { E.livre = true; try { document.exitPointerLock(); } catch (e) {} if (!quieto) NET.msg('Cursor livre', 'Tab ou clique no jogo para voltar à câmera'); } else { E.livre = false; E.lockPtr && E.lockPtr(); } };
  NET.hud = (t, l) => { if (!ui) return; ui.hud.classList.toggle('off', !t && !l); ui.hud.querySelector('.t').textContent = t || ''; ui.hud.querySelector('.l').textContent = l || ''; };
  NET.botoes = (jump, act, icone) => {
    if (!ui) return; const b = document.body; fechaPaineis(); fechaChat(true);
    b.classList.toggle('cxJogo', !!(jump || act)); ui.jump.style.display = jump ? '' : 'none'; ui.act.style.display = act ? '' : 'none'; if (icone) ui.act.textContent = icone;
    layoutBotoes(!!act);
  };
  // um botão só no polegar direito (padrão dos jogos de celular: ação grande embaixo, pulo logo acima).
  // Ele ocupa o lugar do botão ✋ do jogo (que some enquanto o ataque está ativo) e segue o layout que o jogador montou.
  let ancora = null;
  function layoutBotoes(atk) {
    const b = document.body; b.classList.remove('cxAtk');
    const ba = document.getElementById('bAct'); let r = ba ? ba.getBoundingClientRect() : null;
    if (r && r.width > 20) ancora = { l: r.left, t: r.top, w: r.width, h: r.height };
    const A = ancora || { l: innerWidth - 100, t: innerHeight - 108, w: 78, h: 78 };
    if (atk) { b.classList.add('cxAtk'); Object.assign(ui.act.style, { left: A.l + 'px', top: A.t + 'px', right: 'auto', bottom: 'auto' }); }
    const js = 64, jx = A.l + (A.w - js) / 2, jy = Math.max(60, A.t - js - 12);
    Object.assign(ui.jump.style, { left: jx + 'px', top: jy + 'px', right: 'auto', bottom: 'auto' });
  }
  addEventListener('resize', () => { ancora = null; if (ui && document.body.classList.contains('cxJogo')) layoutBotoes(document.body.classList.contains('cxAtk')); });
  const jumpFns = [], actFns = [];
  NET.onJump = fn => { jumpFns.length = 0; jumpFns.push(fn); }; NET.onAct = fn => { actFns.length = 0; actFns.push(fn); };
  const toque = (el, fns) => { el.addEventListener('touchstart', e => { e.preventDefault(); e.stopPropagation(); if (el === ui.act) NET.acaoSegurada = true; fns.forEach(f => f()); }, { passive: false }); for (const ev of ['touchend', 'touchcancel']) el.addEventListener(ev, () => { if (el === ui.act) NET.acaoSegurada = false; }); };
  const flash = () => { if (!ui) return; ui.flash.style.transition = 'none'; ui.flash.style.opacity = .85; void ui.flash.offsetWidth; ui.flash.style.transition = 'opacity .6s'; ui.flash.style.opacity = 0; NET.sfx && NET.sfx('foto'); };
  NET.flash = flash;
  // sons simples (usa os sintetizadores do jogo)
  NET.sfx = k => { try {
    if (!E.tone) return;
    if (k === 'msg') E.tone(880, .08, .03, 'square'), E.tone(1175, .1, .03, 'square', null, .08);
    else if (k === 'em') E.tone(520, .06, .03, 'triangle'), E.tone(780, .08, .03, 'triangle', null, .06);
    else if (k === 'oi') E.tone(660, .1, .04, 'triangle'), E.tone(990, .14, .04, 'triangle', null, .1);
    else if (k === 'festa') for (let i = 0; i < 5; i++) E.tone(600 + i * 150, .12, .04, 'square', null, i * .07);
    else if (k === 'foto') E.tone(1800, .05, .05, 'square'), E.tone(300, .12, .05, 'sawtooth', null, .05);
  } catch (e) {} };
  NET.sfxEntra = () => NET.sfx('oi');
  // ?clubex=CODIGO no endereço: guarda o convite
  const pc = new URLSearchParams(location.search).get('clubex'); if (pc) NET.pendente = pc.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6);
  addEventListener('pagehide', () => { try { NET.sair(); } catch (e) {} });
  NET.stats = (k, v, modo = 'add') => { D.stats[k] = modo === 'min' ? Math.min(D.stats[k] ?? 1e9, v) : modo === 'max' ? Math.max(D.stats[k] ?? 0, v) : (D.stats[k] || 0) + v; salva(); };
}
