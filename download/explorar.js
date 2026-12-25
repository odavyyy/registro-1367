// PASSEIO COM AMIGOS (v2.18): as fases antigas pelo Arquivo do Clubex (multiplayer).
// Antes (v2.14–v2.17) o passeio só deixava andar. Agora:
//   · os NPCs conversam, com falas PRÓPRIAS do multiplayer (eles percebem que você veio com gente, e falam o nome de quem está junto);
//   · o Orelha vai junto em qualquer fase ([C] chama, [E] monta) e todo mundo vê quem está montado;
//   · GOIABAS DOURADAS DO CLUBEX: 3 escondidas em cada fase, que só existem no passeio; o anfitrião decide quem pegou primeiro;
//   · coisas que só existem com amigos: a sala dos fundos da Pobresa (com o mural de quem está na sala e a jukebox),
//     o caldeirão da amizade na floresta e a fogueira das histórias em Matagalé.
// Nada disso aparece no modo história, e nada mexe no save da campanha (o passeio já roda em "repetição").
//
// Como marcar as coisas de uma fase para o passeio (na própria fase):
//   E.interact(obj, { npc: 'mago', ... })   → no passeio, esse NPC usa FALAS_MP.mago
//   E.interact(obj, { mp: true, ... })      → no passeio, continua funcionando igual (portas, cachorros, placas inofensivas)
//   o resto fica desligado no passeio (missões, itens, sustos, gatilhos da campanha)
import { mostraVolta } from './fases/clubex.js';
import { criaOrelha } from './orelha.js';
import { criaInteriores } from './fases/interiores.js';

const nomeDe = p => (p && p.n) || 'alguém';
// falas do multiplayer. ctx: { outros: [nomes na mesma fase], um: um nome (ou ''), n: quantos outros, sozinho, eu }
const FALAS_MP = {
  serjao: c => c.sozinho ? [['SERJÃO', 'Ué, veio pelo Clubex e sozinho? Chama a turma, que espeto bom é espeto dividido.', '#ffb070']]
    : [['SERJÃO', `Olha a excursão! ${c.n + 1} fregueses de uma vez! ${c.um}, você é o responsável pelo pedido?`, '#ffb070'], ['SERJÃO', 'Regra é regra: cada um pede o seu. Se ninguém pedir, eu fico aqui olhando a brasa com vocês.', '#ffb070'], ['SERJÃO', 'E nada de fazer pose de grupo na frente da churrasqueira. A fumaça sai feia na foto.', '#ffb070']],
  mago: c => c.sozinho ? [['MAGO', 'Viajante do Clubex... sozinho? As esferas mostram portões cheios de gente. Chame alguém.', '#c8a0ff']]
    : [['MAGO', `Viajantes. No plural. ${c.n + 1} de vocês na minha floresta.`, '#c8a0ff'], ['MAGO', `${c.um} pisou num cogumelo e pediu desculpa pra ele. Gostei. Isso tem aura.`, '#c8a0ff'], ['MAGO', 'Se quiserem um desafio, o caldeirão ali aceita ingredientes. Mas só funciona se cada um colocar o seu.', '#c8a0ff']],
  macaco: c => c.sozinho ? [['MACACO', 'Só você? Achei que o Clubex vinha com mais gente. Sem plateia eu não monto nada.', '#e8b070']]
    : [['MACACO', `Chefe! Chegou visita! ${c.outros.slice(0, 3).join(', ')}... Vou ter que montar mais máquina de goiaba!`, '#e8b070'], ['MACACO', 'Brincadeira. Hoje é folga. Até macaco sócio tira folga.', '#e8b070']],
  esferas: c => [['PÁSSARO DAS ESFERAS', c.sozinho ? 'Eu concedo pedidos. Mas só se você pedir.' : `Eu concedo pedidos. Mas só um por vez. ${c.um}, você pediu primeiro? Não? Então ninguém pediu.`, '#9fd8ff']],
  coco: c => [['PÁSSARO COCÔ', c.sozinho ? 'Boa noite, pessoal do grupo. Ah, é só você.' : `Boa noite, pessoal do grupo! Agora sim tem grupo! ${c.n + 1} pessoas! Todo mundo já fez cocô hoje? Levanta a mão.`, '#d8a070']],
  bolha: c => [['?', c.sozinho ? 'Zuprum zuprum.' : 'Zuprum zuprum carambufa! ' + 'Zuprum '.repeat(Math.min(5, c.n + 1)).trim() + '. (Ele contou vocês. Um zuprum pra cada.)', '#9fe3aa']],
  padre: c => [['PADRE', c.sozinho ? 'Seja bem-vindo à casa de Deus.' : 'Sejam bem-vindos, todos. Aqui dentro, só peço silêncio e respeito. Rezem uns pelos outros.', '#e8e0c8']],
  rosengo: c => [['EL ROSENGO', '¡EL ROSENGO!', '#ff8fb1'], ...(c.sozinho ? [] : [['EL ROSENGO', `El Rosengo conta ${c.n + 1}. ${'¡El Rosengo! '.repeat(Math.min(4, c.n + 1)).trim()}`, '#ff8fb1'], ['VOCÊ', `(Ele cumprimentou cada um de nós com um “El Rosengo”. ${c.um} respondeu “El Rosengo” também.)`]])],
  larenjo: c => c.sozinho ? [['EL LARENJO', '¡EL LARENJO! Veio do Clubex? Cadê a festa? El Larenjo tem o chapéu pronto.', '#ffa94a']]
    : [['EL LARENJO', `Visita do Clubex! ${c.n + 1} de uma vez! Agora sim o chapéu faz sentido: É FESTA!`, '#ffa94a', { anim: 'pulo' }], ['EL LARENJO', `${c.um}, quer segurar o chapéu? Não. Brincadeira. Ninguém segura. Nem El Larenjo tira.`, '#ffa94a']],
  cerolino: c => [['CEROLINO', c.sozinho ? 'Visita! Cuidado com o bonequinho. Se vir o Homem-Cerolitos por aí, avisa. Eu nunca o encontro. Que azar.' : `${c.n + 1} visitas! Ninguém encosta nos gibis. E ninguém comenta que o Homem-Cerolitos e eu nunca estamos no mesmo lugar. Ninguém!`, '#9fb8ff']],
  cerolitosman: c => [['HOMEM-CEROLITOS', c.sozinho ? 'Boa noite, cidadão! Seu amigo e vizinho, à disposição.' : `Boa noite, cidadãos! ${c.n + 1} de uma vez? Hoje é dia de ronda em grupo! ${c.um}, você fica com o lado esquerdo.`, '#ff6a5e']],
  detetive: c => [['ACEROLITO DETETIVE', c.sozinho ? 'Quem é o Homem-Cerolitos? Ninguém sabe. Eu vou descobrir.' : `${c.n + 1} testemunhas! Agora sim. Quem acha que viu o Homem-Cerolitos sem a máscara, levanta a mão. Ninguém? Estranho.`, '#d8c8a0']],
  acerolito: c => [['ACEROLITO', c.sozinho ? 'Que isso? Gente do Clubex!' : `Que isso? ${c.n + 1} pessoas do Clubex? QUE ISSO? Vou chamar o resto da vila!`, '#ffd23a']],
  anciao: c => [['ACEROLITO ANCIÃO', c.sozinho ? 'Hm. Visitante do portão de lá.' : `Em sessenta e sete anos, nunca vi tanta gente junta em Matagalé. ${c.um} tem cara de quem tem aura. Os outros eu ainda estou medindo.`, '#ffd23a']],
  acerolinda: c => [['DONA ACEROLINDA', c.sozinho ? 'Visita do Clubex! Entra, limpa o pé.' : `Que isso? ${c.n + 1} pés pra limpar! Um de cada vez. ${c.um}, você primeiro.`, '#ff9ab8']],
  ceroldo: c => [['SEU CEROLDO', c.sozinho ? 'Quer medir a aura? Só tem um medidor inteiro.' : 'Ninguém encosta nos medidores! Com tanta aura junta aqui dentro, vai estourar a parede inteira.', '#9fc8ff']],
  gemeos: c => [['DJ CEROLITO', c.sozinho ? 'Que isso? Plateia de um!' : `Que isso? Plateia! ${c.n + 1} pessoas! Bate palma no ritmo!`, '#c8a0ff'], ['MC ACEROLETE', c.sozinho ? 'Traz os amigos do Clubex. A batida pede gente.' : 'Os tambores são quatro. Vocês podem tocar juntos. Só não pode errar junto.', '#8affd0']],
  acerolius: c => [['MESTRE ACEROLIUS', c.sozinho ? 'Hm. Um aluno do Clubex.' : `Uma turma inteira. ${c.um}, sente na frente. Os outros, sem colar. O quinto requisito vocês já estão cumprindo.`, '#d8c8a0']],
  porteiro: c => [['PORTEIRO ACEROLITO', c.sozinho ? 'Do Clubex? Pode entrar. Aura de portão conta.' : `Alto lá! Um de cada vez! ${c.outros.length > 1 ? c.outros.slice(0, 2).join(' e ') : c.um}... tá, pode todo mundo. Vocês juntos têm aura de sobra.`, '#ffb070']],
  zeze: c => [['ZEZÉ', c.sozinho ? 'Pega-pega? Só você? Fica sem graça.' : `PEGA-PEGA EM GRUPO! ${c.um} é o pegador! Corre todo mundo!`, '#ffd23a', { anim: 'pulo' }]],
  pescador: c => [['PESCADOR DO BREJO', c.sozinho ? 'Shhh. Sapo tem ouvido.' : `Shhh! ${c.n + 1} pessoas fazem ${c.n + 1} vezes mais barulho. Os sapos já foram embora.`, '#9fe3aa']],
  douradex: c => [['DOURADEX', c.sozinho ? 'É por ali, confia!' : `É por ali, confia! ${c.um}, confia também. Quanto mais gente confiando, mais por ali fica.`, '#ffd23a']],
  colombo: c => [['COLOMBO', c.sozinho ? 'Isso não está no mapa.' : 'Isso definitivamente não está no mapa. E vocês também não estavam na tripulação.', '#9fe3aa']],
  tonho: c => [['TONHO', c.sozinho ? 'Quer pegar o leme?' : `Um leme só, ${c.n + 1} marinheiros. Vai ter briga. Eu aposto no ${c.um}.`, '#9fd8ff']],
  homemDistinto: c => [['HOMEM-DISTINTO', c.sozinho ? 'Bem-vindo de volta aos Portões.' : `Bem-vindos, todos. ${c.n + 1} convidados. O Clubex gosta de casa cheia.`, '#ffe9a8'], ['HOMEM-DISTINTO', c.sozinho ? 'Eu já sei quem você é. Pode passar.' : 'Eu já sei quem cada um de vocês é. Os portões se abrem pra todos. Passem juntos.', '#ffe9a8']],
  orelha: c => [['ORELHA', c.sozinho ? 'Au.' : 'Au! Au! ' + 'Au! '.repeat(Math.min(3, c.n)).trim(), '#e8b070']],
};
const PADRAO = c => [['?', c.sozinho ? 'Que isso? Alguém do Clubex.' : `Que isso? ${c.n + 1} visitantes do Clubex de uma vez!`, '#ffd27a']];

// lugares das goiabas douradas do Clubex em cada fase (posições onde dá pra andar nessas fases)
const GOIABAS = {
  centro: [[-11, 8], [10, -12], [0, 44], [101, 4], [51, -4], [81, -11]] /* as três últimas na avenida */, floresta: [[8, 6], [-9, -8], [20, -1.5]], matagale: [[-4, -14], [40, 2], [66, 40]],
  navio: null, casa: null, colinas: null, amarelas: null, sonho: null, brinquedo: null, salabranca: null, portoes: null, ilha: null,
};

/* ---------- uma vez por sessão: o que o anfitrião decide (quem pegou a goiaba, o caldeirão, a jukebox, a fogueira) ---------- */
export function instalarExplorar(E) {
  const NET = E.net; if (!NET) return;
  const H = NET.xpHost = { pegos: {}, cald: {}, portao: false };
  NET.on('xp.portao', (d, from) => { if (!host()) return; H.portao = true; todos('xp.portaoOk', { id: from }); });   // v2.19: o Homem-Distinto abre os portões pra sala inteira
  const host = () => NET.isHost();
  const todos = (k, d) => { NET.say(k, d); NET.dispatchLocal(k, d); };
  NET.on('xp.pega', (d, from) => { if (!host() || !d || typeof d.f !== 'string') return; const k = d.f + ':' + (d.i | 0); if (H.pegos[k]) return; H.pegos[k] = from; todos('xp.ok', { f: d.f, i: d.i | 0, id: from }); });
  NET.on('xp.qual', (d) => { if (!host() || !d || typeof d.f !== 'string') return; todos('xp.estado', { f: d.f, portao: !!H.portao, pegos: Object.keys(H.pegos).filter(k => k.startsWith(d.f + ':')).map(k => [+k.split(':')[1], H.pegos[k]]) }); });
  NET.on('xp.cald', (d, from) => { if (!host() || !d) return; const now = NET.now(); for (const id in H.cald) if (now - H.cald[id] > 25) delete H.cald[id]; H.cald[from] = now; const n = Object.keys(H.cald).length, precisa = Math.max(2, Math.min(3, [...NET.players.values()].filter(p => p.f === 'floresta').length)); todos('xp.caldN', { n, precisa, id: from }); if (n >= precisa) { H.cald = {}; todos('xp.pocao', { ids: [] }); } });
  NET.on('xp.juke', (d, from) => { if (!host() || !d) return; todos('xp.jukeOk', { i: (d.i | 0) % 4, id: from }); });
  NET.on('xp.conto', (d, from) => { if (!host() || !d) return; H.conto = ((H.conto || 0) + 1) % 6; todos('xp.contoOk', { i: H.conto, id: from }); });
  NET.on('xp.show', (d, from) => { if (!host() || !d) return; if (NET.now() - (H.show || 0) < 30) return; H.show = NET.now(); todos('xp.showOk', { id: from }); });
  // o lado de cada jogador: só reage se estiver na fase certa (E.L.xp é montado pelo explorarFase)
  for (const k of ['xp.ok', 'xp.estado', 'xp.caldN', 'xp.pocao', 'xp.jukeOk', 'xp.contoOk', 'xp.showOk', 'xp.portaoOk']) NET.on(k, (d, from) => { const X = E.L && E.L.xp; if (X && X.on[k]) try { X.on[k](d, from); } catch (e) { console.error('xp ' + k, e); } });
}

/* ---------- cada fase visitada no passeio ---------- */
export function explorarFase(E, L) {
  const { THREE } = E, S = E.state, NET = E.net, F = L.id;
  L.triggers.length = 0; L.events.length = 0;
  L.onCap = null; L.hint = null; L.semAssombro = true; L.pull = 0; L.red = 0; L.glitch = 0; L.objetivo = null; L.missaoNome = null;
  if (!L.caesNativos) { L.onCall = L.onSwap = L.onGear = null; }   // o centro tem o Orelha e o TED de verdade
  L.clock = () => 'EXPLORAR'; E.osd('▶ EXPLORAR', 'passeio com amigos · sem campanha');
  const me = () => NET && NET.me;
  const aqui = () => NET && NET.ativo ? [...NET.players.values()].filter(p => !p.eu && p.f === F && !(NET.dados.bloq || []).includes(p.id)) : [];
  const ctxFala = () => { const o = aqui(), nomes = o.map(nomeDe); return { outros: nomes, um: nomes.length ? nomes[(Math.random() * nomes.length) | 0] : '', n: nomes.length, sozinho: !nomes.length, eu: me() ? me().n : 'você' }; };
  let falando = false;
  const fala = async id => { if (falando || S.dlg) return; falando = true; try { await E.conversa((FALAS_MP[id] || PADRAO)(ctxFala())); } finally { falando = false; } };
  // os NPCs ganham as falas do passeio; o que é de missão fica desligado; o que é inofensivo (mp: true) continua
  const ajusta = () => {
    for (const o of L.interactables) {
      const it = o.userData.it; if (!it || it._mp) continue; it._mp = true;
      if (it.npc) { const id = it.npc, lab = it.label; it.label = () => { if (S.dlg || falando) return ''; let t = ''; try { t = lab(); } catch (e) {} return t && t.startsWith('[E]') ? t : '[E] Conversar'; };
        // v2.19 · Portões do Clubex: o Homem-Distinto fala e deixa todo mundo passar (os portões abrem pra sala inteira)
        it.act = id === 'homemDistinto' && L.debug && L.debug.abrir ? async () => { await fala(id); if (L.debug.C.aberto) return; if (NET && NET.ativo) NET.toHost('xp.portao', {}); else X.on['xp.portaoOk']({ id: me() ? me().id : '' }); } : () => fala(id); }
      else if (!it.mp) { it.label = () => ''; it.act = () => {}; }
    }
  };
  ajusta();

  /* ---------- o Orelha (no centro ele já existe) ---------- */
  const cao = L.caesNativos ? null : criaOrelha(E, L);
  if (cao) { L.onCall = () => cao.chama(); L.onGear = n => cao.marcha(n); const vazio = L.onEmpty; L.onEmpty = () => { if (cao.montado()) cao.desce(); else vazio && vazio(); }; }

  /* ---------- goiabas douradas do Clubex (só no passeio; o anfitrião decide quem pegou) ---------- */
  const X = L.xp = { on: {} };
  const lugares = (GOIABAS[F] || autoLugares()).slice(0, 6);
  function autoLugares() {   // fases sem lugar marcado: três pontos andáveis espalhados (sempre os mesmos pra todo mundo)
    const out = [], sp = L.spawn || { x: 0, z: 0 };
    for (let k = 0; k < 200 && out.length < 3; k++) { const a = k * 2.399, r = 3 + (k % 17) * .9, x = sp.x + Math.cos(a) * r, z = sp.z + Math.sin(a) * r; if (!E.blocked(x, z) && out.every(([a2, b2]) => Math.hypot(a2 - x, b2 - z) > 4)) out.push([x, z]); }
    return out;
  }
  const goiTex = E.canvasTex(32, 32, g => { g.fillStyle = '#c8901a'; g.beginPath(); g.ellipse(16, 18, 11, 12, 0, 0, 7); g.fill(); g.fillStyle = '#ffd23a'; g.beginPath(); g.ellipse(16, 18, 8, 9, 0, 0, 7); g.fill(); g.fillStyle = '#4a8a2a'; g.fillRect(15, 3, 2, 5); g.beginPath(); g.ellipse(20, 6, 4, 2, .4, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,.7)'; g.fillRect(11, 12, 3, 3); });
  const goiabas = lugares.map(([x, z], i) => {
    const g = E.add(new THREE.Group()); g.position.set(x, E.ground(x, z) + .9, z);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(.55, .55), E.basic({ map: goiTex, transparent: true, alphaTest: .4, fog: false })); g.add(m);
    const luz = new THREE.PointLight(0xffd23a, 0, 4, 1.6); g.add(luz); L.billboards.push(g);
    return { i, g, x, z, pedida: false, ok: true };
  });
  const somaPegas = () => goiabas.filter(q => !q.ok).length;
  X.on['xp.ok'] = d => {
    if (d.f !== F) return; const q = goiabas[d.i]; if (!q || !q.ok) return; q.ok = false; q.g.visible = false;
    const eu = me() && d.id === me().id, quem = NET.players.get(d.id);
    if (eu) { NET.stats('fichas', 5); NET.stats('goiabasClubex', 1); E.sfx.chime(); E.conquista('passeio'); }
    NET.msg(eu ? '🟡 Goiaba dourada do Clubex! +5 fichas' : `🟡 ${nomeDe(quem)} pegou uma goiaba dourada`, `${somaPegas()}/${goiabas.length} nesta fase · só existem no passeio com amigos`);
  };
  X.on['xp.portaoOk'] = () => { if (F === 'portoes' && L.debug && L.debug.abrir && !L.debug.C.aberto) L.debug.abrir(); };
  X.on['xp.estado'] = d => { if (d.f !== F) return; if (d.portao) X.on['xp.portaoOk'](); for (const [i] of d.pegos || []) { const q = goiabas[i]; if (q) { q.ok = false; q.g.visible = false; } } };
  if (NET && NET.ativo) E.later(1, () => NET.toHost('xp.qual', { f: F }));

  /* ---------- só com amigos: um lugar ou uma atividade em cada fase grande ---------- */
  const extras = [];
  if (F === 'centro') extras.push(montaFundosPobresa());
  if (F === 'floresta') extras.push(montaCaldeirao());
  if (F === 'matagale') extras.push(montaFogueira());
  if (F === 'centro') extras.push(montaCoreto());
  ajusta();   // o que os extras acabaram de criar com npc/mp também entra

  // a sala dos fundos da Pobresa: o mural com o nome de quem está na sala e a jukebox do Clubex (todo mundo ouve a mesma)
  function montaFundosPobresa() {
    const I = criaInteriores(E, L, { ponto: (obj, label, act) => E.interact(obj, { mp: true, label: () => { const t = label(); return t ? '[E] ' + t : ''; }, act }), occ: L.occluders,
      aoEntrar: () => { E.scene.fog = new THREE.FogExp2(0x100c14, .02); }, aoSair: () => { E.scene.fog = new THREE.FogExp2(0x1c2244, .03); } });
    const R = I.sala('fundos', { w: 9, d: 7, parede: '#2a2040', parede2: '#3a2a5a', papel: 'bola', piso: '#3a2a2a', piso2: '#2a1a1a', teto: 0x14101c, luz: 0xc8a0ff, forca: 11 });
    // a porta: no fundo da loja (parede oeste da Pobresa), uma porta que só aparece no passeio
    const pt = E.canvasTex(16, 32, g => { g.fillStyle = '#2a2a6a'; g.fillRect(0, 0, 16, 32); g.fillStyle = '#ffd23a'; g.font = 'bold 4px monospace'; g.textAlign = 'center'; g.fillText('SÓ', 8, 12); g.fillText('CLUBEX', 8, 17); g.fillStyle = '#d8b040'; g.fillRect(12, 18, 2, 2); });
    const porta = E.add(new THREE.Mesh(new THREE.PlaneGeometry(1, 2), E.basic({ map: pt }))); porta.position.set(-25.8, 1, 3.93); porta.rotation.y = Math.PI;   // na parede do fundo, do lado do freezer
    I.porta(R, { x: -25.8, z: 3.4, yaw: Math.PI }, 'Porta “SÓ CLUBEX”', { w: 1.2, d: .8 });
    // o mural com os nomes de quem está no passeio agora
    const muralC = document.createElement('canvas'); muralC.width = 128; muralC.height = 64; const mt = E.texFrom(muralC);
    const pintaMural = () => { const g = muralC.getContext('2d'); g.fillStyle = '#e8dcc0'; g.fillRect(0, 0, 128, 64); g.fillStyle = '#5a2a6a'; g.font = 'bold 7px monospace'; g.textAlign = 'center'; g.fillText('MURAL DOS VISITANTES', 64, 9); g.font = '6px monospace';
      const nomes = [me() ? me().n : 'você', ...aqui().map(nomeDe), ...(NET && NET.ativo ? [...NET.players.values()].filter(p => !p.eu && p.f !== F).map(p => nomeDe(p) + ' (longe)') : [])].slice(0, 8);
      nomes.forEach((n, i) => { g.fillStyle = ['#c8302c', '#2a6ac8', '#2a8a3a', '#a85a1a'][i % 4]; g.fillText(n.slice(0, 18), 32 + (i % 2) * 64, 20 + ((i / 2) | 0) * 11); }); mt.needsUpdate = true; };
    pintaMural(); R.naParede('n', 0, 1.6, 3.4, 1.7, mt);
    E.interact(R.hit(3.4, 1.7, .3, 0, 1.6, -3.35), { mp: true, label: () => S.dlg ? '' : '[E] Mural dos visitantes', act: () => { pintaMural(); E.conversa([['VOCÊ', `(Um mural com o nome de todo mundo que está no passeio agora. ${aqui().length ? 'Os nomes de vocês, escritos com giz colorido.' : 'Só o meu nome, por enquanto. Cabe mais gente.'})`], ['PLACA', '“SALA DOS FUNDOS · só abre quando o Clubex vem junto. Não conte pro dono da Pobresa.”']]); } });
    // a jukebox do Clubex: a música toca pra todo mundo da sala (o anfitrião manda)
    R.caixa(1, 1.8, .7, E.lam({ color: 0x8a2a5a }), R.cx + 3.6, .9, R.cz - 2.6);
    const faixas = ['Portões Abertos do Clubex', 'O Davy escorregou', 'Derrote o Pássaro', 'Batida dos Acerolitos'];
    E.interact(R.hit(1.1, 1.8, .9, 3.6, .9, -2.6), { mp: true, label: () => S.dlg ? '' : '[E] Jukebox do Clubex', act: () => { if (NET && NET.ativo) NET.toHost('xp.juke', { i: (Math.random() * 4) | 0 }); else X.on['xp.jukeOk']({ i: (Math.random() * 4) | 0, id: me() && me().id }); } });
    X.on['xp.jukeOk'] = d => { const n = [[523, 659, 784, 659, 523, 392, 523], [392, 330, 262, 330, 392, 392, 392], [220, 262, 330, 440, 330, 262, 220], [262, 392, 330, 523, 392]][d.i] || []; n.forEach((f, i) => E.tone(f, .18, .045, 'square', null, i * .19)); NET && NET.msg(`♪ ${faixas[d.i]}`, `${nomeDe(NET.players.get(d.id))} escolheu na jukebox`); };
    // um fliperama de dois (o placar é o de quem está aqui)
    R.mesa(-2.6, 1.4, { w: 1.6, d: .9, cor: 0x2a2a34 });
    E.interact(R.hit(1.6, 1, 1, -2.6, .9, 1.4), { mp: true, label: () => S.dlg ? '' : '[E] Mesa de botão', act: () => { const o = aqui(); E.conversa([['VOCÊ', o.length ? `(Um futebol de botão. O placar está ${(Math.random() * 7) | 0} a ${(Math.random() * 7) | 0}. Do lado escrito: “${nomeDe(o[0])} roubou”.)` : '(Um futebol de botão. Precisa de dois. Chama alguém.)']]); } });
    return { tick: () => {}, sai: () => {} };
  }
  // o coreto: com duas pessoas ou mais em cima, o show do El Rosengo toca pra todo mundo
  function montaCoreto() {
    let dentroT = 0;
    X.on['xp.showOk'] = d => { E.somGravado && E.somGravado('rosengo_show', .55); NET.msg('🎤 ¡EL ROSENGO! (ao vivo)', `${nomeDe(NET.players.get(d.id))} chamou o show no coreto`); for (let k = 0; k < 10; k++) E.later(k * .35, () => NET.reacao && Math.random() < .3 && NET.reacao('🎉')); };
    return { tick: dt => {
      const p = E.player.pos; if (Math.hypot(p.x, p.z) > 2.6) { dentroT = 0; return; }
      const juntos = aqui().filter(q => Math.hypot(q.x, q.z) < 2.8).length;
      if (juntos < 1) return;
      dentroT += dt; if (dentroT > 2) { dentroT = -30; NET.toHost('xp.show', {}); }
    }, sai: () => {} };
  }
  // o caldeirão da amizade (floresta): cada um coloca um ingrediente; com 2–3 pessoas, a poção estoura em bolhas pra todos
  function montaCaldeirao() {
    let pos = new THREE.Vector3(-3.4, 1.2, -4);
    E.interact(E.hitbox(1.2, 1, 1.2, pos.x, .6, pos.z), { mp: true, label: () => S.dlg ? '' : '[E] Colocar um ingrediente no caldeirão', act: () => { E.tone(300, .2, .05, 'triangle', null, 0, 0, 600); if (NET && NET.ativo) NET.toHost('xp.cald', {}); else E.say('(O caldeirão borbulha... mas a poção da amizade precisa de mais de uma pessoa.)', 3.5); } });
    X.on['xp.caldN'] = d => { E.noiseHit(.3, .1, 800, null, 'bandpass'); NET.msg(`🧪 Caldeirão da amizade: ${d.n}/${d.precisa}`, `${nomeDe(NET.players.get(d.id))} colocou um ingrediente`); };
    X.on['xp.pocao'] = () => { L.glitchT = .2; [523, 659, 784, 1047, 1319].forEach((f, i) => E.tone(f, .3, .04, 'triangle', null, i * .1)); NET.msg('🧪 POÇÃO DA AMIZADE!', 'a floresta inteira ficou cheia de bolhas · +3 fichas'); NET.stats('fichas', 3); E.conquista('passeio'); for (let k = 0; k < 6; k++) E.later(k * .3, () => NET.reacao && NET.reacao(['🫧', '✨', '💜'][k % 3])); };
    return { tick: () => {}, sai: () => {} };
  }
  // a fogueira das histórias (Matagalé, na vila): alguém pede uma história e o Acerolito conta pra todo mundo
  function montaFogueira() {
    const CONTOS = [
      'O primeiro Acerolito plantou a Acerola Mãe com uma semente que ninguém pediu. Por isso ela dá fruta pra todo mundo.',
      'Uma vez o TED passou na vila e todas as acerolas amadureceram de uma vez. O Seu Ceroldo chorou.',
      'O Rosengo e o Larenjo apostaram quem falava o próprio nome mais alto. A vila ficou surda três dias.',
      'Dizem que o Passarex já foi pedir um espeto pro Serjão. Mas não pediu. Ficou só olhando. Até hoje ninguém sabe o que ele queria.',
      'A Dona Acerolinda fez um bolo tão grande que precisou de cinco Acerolitos pra carregar. Comeram em quatro.',
      'O quinto requisito não está escrito em lugar nenhum. Só aparece quando tem amigo junto. Igual a esta fogueira.',
    ];
    X.on['xp.contoOk'] = d => { E.conversa([['ACEROLITO ANCIÃO', CONTOS[d.i], '#ffd23a'], ['VOCÊ', `(${nomeDe(NET.players.get(d.id))} pediu essa história. Todo mundo em volta da fogueira ouviu junto.)`]]); E.conquista('passeio'); };
    E.interact(E.hitbox(2.2, 1.2, 2.2, 38, .6, -5), { mp: true, label: () => S.dlg ? '' : '[E] Pedir uma história na fogueira', act: () => { if (NET && NET.ativo && aqui().length) NET.toHost('xp.conto', {}); else E.conversa([['ACEROLITO ANCIÃO', 'História de fogueira é pra contar em roda. Traga alguém do Clubex.', '#ffd23a']]); } });
    return { tick: () => {}, sai: () => {} };
  }

  /* ---------- laço do passeio ---------- */
  const upd = L.update;
  L.update = dt => {
    upd && upd(dt);
    cao && cao.tick(dt);
    for (const x of extras) x.tick(dt);
    const p = E.player.pos;
    for (const q of goiabas) { if (!q.ok || !q.g.visible) continue; q.g.position.y = E.ground(q.x, q.z) + .9 + Math.sin(L.t * 2 + q.i) * .1; q.g.children[1].intensity = 2 + Math.sin(L.t * 4) * .6;
      if (!q.pedida && Math.hypot(p.x - q.x, p.z - q.z) < 1.1) { q.pedida = true; if (NET && NET.ativo) NET.toHost('xp.pega', { f: F, i: q.i }); else X.on['xp.ok']({ f: F, i: q.i, id: me() && me().id }); E.later(3, () => { q.pedida = false; }); } }
    if (NET) NET.pExtra.mo = cao ? (cao.montado() ? 'orelha' : undefined) : (L.montado && ['orelha', 'ted', 'mari'].includes(L.montado()) ? L.montado() : undefined);
    if (L.interactables.some(o => o.userData.it && !o.userData.it._mp)) ajusta();   // algo novo entrou (o boné de Matagalé refaz a lista)
  };
  L.enter = () => {
    E.later(.4, () => E.toast('Passeio com amigos<small>os NPCs conversam · [C] chama o Orelha · 3 goiabas douradas escondidas · 🏠 volta pro Clubex</small>'));
    mostraVolta(E, true);
  };
  const ex = L.exit; L.exit = () => { ex && ex(); cao && cao.sai(); for (const x of extras) x.sai(); if (NET) NET.pExtra.mo = undefined; L.xp = null; mostraVolta(E, false); };
}
