// v1.2.0: pedidos no show do El Rosengo, rádio local, temas de batalha e cache sob demanda.   node musicas.mjs
import fs from 'fs'; import path from 'path';
import { abre, servidor, JOGO } from './apoio.mjs';
let ruim = 0; const diz = (c, t) => { console.log((c ? 'ok    ' : 'FALHA ') + t); if (!c) ruim++; };
const lista = JSON.parse(fs.readFileSync(path.join(JOGO, 'audio/radio/lista.json'), 'utf8'));
diz(lista.length === 19 && lista.every(m => fs.existsSync(path.join(JOGO, m.arquivo)) && m.titulo && m.seg > 30), 'lista.json tem 19 faixas e todos os MP3 existem');
// o cache offline NÃO leva as músicas da rádio nem o tema do Colombo, mas leva a lista e as 3 batalhas
const sw = fs.readFileSync(path.join(JOGO, 'sw.js'), 'utf8'), ARQ = JSON.parse(/const ARQUIVOS = (\[[^\n]*\]);/.exec(sw)[1]);
diz(!ARQ.some(f => /^audio\/radio\/.*\.mp3$/.test(f)), 'sw.js não lista audio/radio/*.mp3');
diz(!ARQ.includes('audio/batalha/krakens-wrath.mp3'), 'sw.js não lista krakens-wrath.mp3');
diz(ARQ.includes('audio/radio/lista.json') && ARQ.includes('audio/radio/suno.json'), 'sw.js lista os manifestos da rádio');
diz(['manto-sagrado-do-clubex', 'ele-sabe', 'uma-rata-destemida'].every(n => ARQ.includes(`audio/batalha/${n}.mp3`)), 'sw.js lista as 3 batalhas usadas');

const srv = await servidor();
const OPT = { opcoes: { music: .7, menuMusic: false } };
async function opcoes(j) { return j.jogo(() => [...document.querySelectorAll('#choice .opt')].map(e => e.textContent.replace(/^\[\d\]\s*/, ''))); }
async function abreCentro(meta, extra) {
  const j = await abre({ q: 'cap=centro&debug', srv, meta, save: { fase: 'centro', flags: { centro: { st: 0, found: {} } } }, ...OPT, ...extra });
  await j.comeca(); await j.espera(() => G.L.id === 'centro' && G.L.debug && G.L.debug.SHOW, 20000); return j;
}
const acha = j => j.jogo(() => { G.state.dlg = null; const it = G.L.interactables.map(o => o.userData.it).find(i => i && /Pedir uma música/.test(typeof i.label === 'function' ? i.label() : i.label)); G.state.dlg = null; window.__ped = it.act(); return true; });
const tecla = async (j, n) => { await j.page.keyboard.press('Digit' + n); await j.page.waitForTimeout(150); };

// 1) quem não zerou: só o repertório de antes (2 músicas + deixa tocando)
{ const j = await abreCentro({}); await j.page.waitForTimeout(800); await acha(j); await j.espera(() => G.state.choosing, 5000);
  const o = await opcoes(j); diz(o.length === 3 && !o.some(x => /Mais/.test(x)), 'sem zerar: repertório de sempre (' + o.length + ' opções)'); await tecla(j, 3);
  diz(await j.jogo(() => G.L.debug.SHOW.faixaI < 2), 'sem zerar: nenhuma faixa extra'); diz(!j.erros.length, 'sem erros: ' + j.erros[0]); await j.fecha(); }

// 2) quem zerou (ou usou o código 1367, que marca META.zerou): 19 pedidos em páginas, pelo teclado
let jz;
{ const j = jz = await abreCentro({ zerou: true }); await j.page.waitForTimeout(1200); await acha(j); await j.espera(() => G.state.choosing, 5000);
  let o = await opcoes(j); diz(o.length === 4 && /Mais/.test(o[2]), 'zerou: menu com "Mais músicas" (' + o.join(' | ') + ')'); await tecla(j, 3);
  const vistos = []; let pag = 0, achouFim = false;
  for (; pag < 6; pag++) { await j.espera(() => G.state.choosing, 5000); o = await opcoes(j); const n = o.length - 2; vistos.push(...o.slice(0, n)); if (pag < 3) await tecla(j, n + 1); else { achouFim = true; break; } }
  const titulos = lista.map(m => m.titulo);
  diz(achouFim && vistos.length === 19 && titulos.every(t => vistos.some(v => v.replace(/^♪ /, '') === t)), 'zerou: as 19 músicas aparecem em 4 páginas (' + vistos.length + ')');
  diz(o.length === 6 && /Voltar/.test(o[o.length - 1]), 'zerou: a última página tem Voltar e termina sem erro');
  await tecla(j, o.length); await j.espera(() => G.state.choosing, 5000);   // Voltar → menu inicial
  o = await opcoes(j); diz(o.length === 4, 'Voltar leva ao menu da banda');
  await tecla(j, 3); await j.espera(() => G.state.choosing, 5000); await tecla(j, 2);   // página 1, 2ª faixa
  await j.espera(() => G.L.debug.SHOW.faixaI >= 2, 5000); const t = lista[1].titulo;
  diz(await j.jogo(() => G.L.debug.SHOW.faixaI) === 3, 'pedir a 2ª da lista toca a faixa certa');
  await j.page.waitForTimeout(2500);
  const el = await j.jogo(() => { const s = G.L.debug.SHOW; return !!s.src; }); diz(el, 'o pedido está tocando (sem erro)');
  diz(await j.jogo(() => document.querySelector('#hud, body') && true), 'jogo segue vivo'); diz(!j.erros.length, 'sem erros: ' + j.erros[0]);
  // sair da fase para o show de vez
  const antes = await j.jogo(() => !!G.L.debug.SHOW.src); await j.jogo(() => G.load('casa')); await j.page.waitForTimeout(500);
  diz(antes, 'havia faixa antes de sair'); await j.fecha(); }

// 3) no Clubex (state.clubex) também libera
{ const j = await abre({ q: 'cap=centro&debug', srv, meta: {}, save: { fase: 'centro', flags: { centro: { st: 0, found: {} } } }, ...OPT }); await j.comeca();
  await j.jogo(() => { G.state.clubex = true; G.load('casa'); }); await j.page.waitForTimeout(2500); await j.jogo(() => { G.load('centro'); }); await j.page.waitForTimeout(2500); await j.espera(() => G.L.id === 'centro' && G.L.debug && G.L.debug.SHOW, 20000); await j.page.waitForTimeout(1000);
  await acha(j); await j.espera(() => G.state.choosing, 5000); const o = await opcoes(j); diz(o.length === 4, 'no Clubex: menu com "Mais músicas"'); await tecla(j, 4); await j.fecha(); }

// 4) rádio: lista junto do Suno, toca do jogo (preload none), pausa, próxima, para
{ const j = await abre({ q: 'debug', srv, meta: { zerou: true }, ...OPT });
  await j.jogo(() => { G.E.radio(); }); await j.page.waitForTimeout(1200);
  const info = await j.jogo(() => ({ botoes: document.querySelectorAll('#radioList button').length, au: G.E.radioAudio ? { pre: G.E.radioAudio.preload, src: G.E.radioAudio.getAttribute('src') } : null, iframe: !!document.querySelector('#radioEmbed iframe') }));
  diz(info.botoes === 20, 'rádio lista 1 do Suno + 19 locais (' + info.botoes + ')');
  await j.jogo(() => document.querySelectorAll('#radioList button')[1].click()); await j.page.waitForTimeout(2500);
  let s = await j.jogo(() => { const a = G.E.radioAudio; return { pre: a.preload, src: a.getAttribute('src'), t: a.currentTime, p: a.paused, iframe: !!document.querySelector('#radioEmbed iframe'), on: G.E.MUS.name, err: a.error && a.error.code }; });
  diz(s.pre === 'none' && /^audio\/radio\//.test(s.src) && !s.iframe && !s.err, 'faixa local toca do próprio jogo, sem iframe (' + s.src + ' t=' + s.t.toFixed(1) + ')');
  diz(s.t > 0.3 && !s.p, 'o áudio avança');
  diz(await j.jogo(() => G.E.MUS.name === null || !G.E.MUS.src), 'música de fundo calada com a rádio ligada');
  await j.jogo(() => document.getElementById('rPlay').click()); await j.page.waitForTimeout(300); diz(await j.jogo(() => G.E.radioAudio.paused), 'pausa');
  await j.jogo(() => document.getElementById('rPlay').click()); await j.page.waitForTimeout(300); diz(await j.jogo(() => !G.E.radioAudio.paused), 'continua');
  const s0 = s.src; await j.jogo(() => document.getElementById('rNext').click()); await j.page.waitForTimeout(500); s = await j.jogo(() => G.E.radioAudio.getAttribute('src')); diz(/radio\//.test(s) && s !== s0, 'próxima faixa (' + s + ')');
  await j.jogo(() => { G.E.radioAudio.dispatchEvent(new Event('ended')); }); await j.page.waitForTimeout(2200);
  const s2 = await j.jogo(() => G.E.radioAudio.getAttribute('src')); diz(s2 !== s && /radio\//.test(s2), 'ao terminar passa pra próxima (' + s2 + ')');
  await j.jogo(() => document.getElementById('rStop').click()); await j.page.waitForTimeout(300);
  diz(await j.jogo(() => !G.E.radioAudio.getAttribute('src') && G.E.radioAudio.paused), 'parar a rádio solta o áudio');
  const er = j.erros.filter(e => !/suno\.com/.test(e)); diz(!er.length, 'sem erros (fora o player externo do Suno): ' + er[0]); await j.fecha(); }

// 5) temas de batalha, pelas batalhas de verdade: carregam, tocam em loop e param ao sair
async function tema(cap, nome, ini, fim, espera = 3500) {
  const j = await abre({ q: `cap=${cap}&debug`, srv, meta: { zerou: true }, ...OPT }); await j.comeca(); await j.page.waitForTimeout(800);
  const antes = await j.jogo(() => G.E.MUS.name);
  await j.jogo(ini); await j.page.waitForTimeout(espera);
  const d = await j.jogo(() => ({ n: G.E.MUS.name, loop: !!(G.E.MUS.src && G.E.MUS.src.loop) }));
  diz(d.n === 'batalha/' + nome && d.loop, `${cap}: tema ${nome} toca em loop na batalha (antes: ${antes})`);
  if (fim) { await j.jogo(fim); await j.page.waitForTimeout(2500); const e = await j.jogo(() => G.E.MUS.name); diz(e !== 'batalha/' + nome, `${cap}: ao acabar a batalha volta a música (${e})`); await j.jogo(ini); await j.page.waitForTimeout(2500); }
  await j.jogo(() => G.load('casa')); await j.page.waitForTimeout(2500);
  const f = await j.jogo(() => G.E.MUS.name); diz(f !== 'batalha/' + nome, `${cap}: sair da fase não deixa o tema vivo (${f})`);
  diz(!j.erros.length, `${cap}: sem erros ${j.erros[0] || ''}`); await j.fecha();
}
await tema('upperflags', 'manto-sagrado-do-clubex', () => { G.L.debug.comecaBatalha(); });
await tema('bicho', 'ele-sabe', () => { G.E.conversa = async () => {}; const c = G.E.choice; G.E.choice = async () => { G.E.choice = c; return 0; }; G.L.debug.fecho(); }, null, 9000);
await tema('arvore', 'uma-rata-destemida', () => { window.__lut = import('./fases/boss.js').then(m => m.lutar(G.E, { chefe: 'rata' })); }, () => { G.E.bossDebug.fechar(); });
await new Promise(r => setTimeout(r, 200)); srv.fecha(); console.log(ruim ? ruim + ' falha(s)' : 'tudo certo'); process.exit(ruim ? 1 : 0);
