// Final C, a sequência nova (v1.4.0): a batalha do Piado Supremo com vários grupos de amigos, jogada por um piloto que mira com erro e desvia com atraso.
//   node piado.mjs luta   → balanço: solo, um, três e todos os amigos, nas dificuldades   ·   node piado.mjs rota → do café até o arquivo 1368
import { abre } from './apoio.mjs'; import { conversa, usa, andaAte } from './piloto.mjs';
let ruim = 0; const diz = (c, t) => { console.log((c ? 'ok    ' : 'FALHA ') + t); if (!c) ruim++; };
const Q = { st: 3, found: { praca: 1, pobreza: 1, if: 1 }, plano: 1, doces: 1, azedas: 1, armas: 1, mata: 6, boneRos: 'devolvido' }, meta = { zerou: true, tut: { basico: 1, centro: 1 }, tutor: { basico: 1 }, cenas: 1 }, tela = { width: 640, height: 360 }, opcoes = { qualidade: 'leve' };
// flags que dão cada grupo
const GRUPOS = {
  sozinho: { fl: { rotaSala: 'navio', douradexIgnorou: true, dec: { a: { v: -1, q: 'mago' }, b: { v: -1, q: 'macaco' }, upper_acerolito: { v: -1, q: 'upper' } }, centro: { ...Q, boneRos: 'ficou', abandonou: 1 } }, n: 0 },
  um: { fl: { rotaSala: 'bicho', dec: { bicho_batalha: { v: -3, q: 'bicho' }, a: { v: -1, q: 'mago' }, b: { v: -1, q: 'macaco' }, upper_acerolito: { v: -1, q: 'upper' } }, centro: { ...Q, boneRos: 'ficou' } }, n: 1 },
  tres: { fl: { rotaSala: 'bicho', dec: { bicho_batalha: { v: -3, q: 'bicho' }, upper_acerolito: { v: -1, q: 'upper' } }, centro: { ...Q, boneRos: 'ficou' } }, n: 3 },
  todos: { fl: { rotaSala: 'navio', dec: { navio_rumo: { v: 1, q: 'douradex' }, vila_distinto: { v: 1, q: 'distinto' }, cida_terco: { v: 1, q: 'cida' } }, centro: Q }, n: 9, vila: { larenjo: 1 } },
};
export async function piloto(j, { erro = .035, atraso = .35, max = 900 } = {}) {   // roda dentro do jogo, sem desenhar cada quadro
  return j.jogo(async ({ erro, atraso, max, semBlaster }) => {
    const R = G.L.debug, P = G.player.pos, E = G.E, fila = []; let t = 0, ex = 0, ey = 0, n = 0, quedas = 0, vivo = true, cai = 0, fase2 = 0, lado = 1; const L = G.L;
    const raf = window.requestAnimationFrame, des = G.renderer.render; let volta = null; window.requestAnimationFrame = f => { volta = f; return 0; }; G.renderer.render = () => {};   // sem desenhar e sem o laço da tela: só a regra do jogo, bem mais rápido
    while (t < max && G.L === L && R.PI.st < 2) {
      if (!R.luta || G.state.cine || G.state.dead) { if (vivo && G.state.dead) { quedas++; vivo = false; } if (G.state.dlg) E.dlgNext(); G.step(1, 1 / 30); await new Promise(r => setTimeout(r, 4)); if (R.luta && !G.state.dead) vivo = true; if (R.PI.st >= 2) break; continue; }
      const dt = 1 / 30; t += dt; if (n++ % 12 === 0) { ex = (Math.random() + Math.random() - 1) * erro * 2; ey = (Math.random() + Math.random() - 1) * erro * 2; if (Math.random() < .06) lado *= -1; await new Promise(r => setTimeout(r, 0)); }
      const c = E.camera.position, a = R.vB, dx = a.x - c.x, dz = a.z - c.z; G.player.yaw = Math.atan2(-dx, -dz) + ex; G.player.pitch = Math.atan2(a.y - c.y, Math.hypot(dx, dz)) + ey; R.fogo = true; if (!semBlaster && R.bl.cartas >= 1 && n % 40 === 0 && (R.bl.cartas >= 5 || R.b.st === 'tonto' || R.b.st === 'pousa' || Math.random() < .2)) R.bl.usa();
      let f = R.foge(P), v = 3.3 * E.dif().vel * (f ? 1.5 : 1); const cd = R.aliados.find(k => k.cai); if (!f && cd) { const q = cd.g.position; f = [q.x - P.x, q.z - P.z]; if (Math.hypot(...f) < 1.6) { if (!R.rean) R.rean = { a: cd, t: 0 }; f = [0, 0]; } }
      if (!f) { const l = Math.hypot(P.x - R.b.x, P.z - R.b.z), rx = (P.x - R.b.x) / l, rz = (P.z - R.b.z) / l; f = [rz * lado + rx * (10 - l) * .4, -rx * lado + rz * (10 - l) * .4]; }
      fila.push(f); f = fila.length > atraso * 30 ? fila.shift() : [0, 0]; const l = Math.hypot(...f); if (l > .05) { const nx = P.x + f[0] / l * v * dt, nz = P.z + f[1] / l * v * dt; let ok = 0; if (!E.blocked(nx, P.z)) { P.x = nx; ok = 1; } if (!E.blocked(P.x, nz)) { P.z = nz; ok = 1; } if (!ok) lado *= -1; }
      G.step(1, dt); cai = Math.max(cai, R.aliados.filter(k => k.cai).length); if (R.b.fase && !fase2) fase2 = t;
    }
    window.requestAnimationFrame = raf; G.renderer.render = des; if (volta) raf(volta);
    R.fogo = false; return { venceu: R.PI.st === 2, t: Math.round(t), fase2: Math.round(fase2), quedas, vida: R.hp, amigos: R.aliados.length, caidos: cai, blaster: [R.bl.usos, R.bl.supers, R.bl.dano], erro: !!L.erroLogado };
  }, { erro, atraso, max, semBlaster: !!process.env.SEM_BLASTER });
}
const q = process.argv[2] || 'luta';
if (q === 'luta') for (const [nome, dif] of (process.argv[3] ? [[process.argv[3], process.argv[4] || 'normal']] : [['sozinho', 'normal'], ['um', 'normal'], ['tres', 'normal'], ['todos', 'normal'], ['sozinho', 'facil'], ['todos', 'pesadelo']])) {
  const g = GRUPOS[nome], j = await abre({ q: 'debug', tela, opcoes: { ...opcoes, dif }, meta: { ...meta, vila: g.vila }, save: { fase: 'ruinas', noticed: 0, clues: {}, penas: 0, flags: { ...g.fl, final: 'C', piado: { st: 1, viu: 1 }, t: 1 } } });
  await j.continua(); await j.espera(() => G.L.id === 'ruinas' && G.L.debug.luta, 30000); const ids = await j.jogo(() => G.L.debug.ids); diz(ids.length === g.n, `${nome}: ${ids.length} amigo(s) ${ids.join(' ')}`);
  const r = await piloto(j); diz(r.venceu && !r.erro, `${nome} (${dif}) ${JSON.stringify(r)}`); diz(!j.erros.length, 'sem erros ' + [...new Set(j.erros)].slice(0, 3).join(' | ')); await j.fecha();
}
if (q === 'rota') {   // tudo, como uma pessoa: entregar o café, a cena, a sala, a chegada, a luta, as conversas, o portal, a janela e o arquivo
  const j = await abre({ q: 'debug', tela: { width: 960, height: 540 }, opcoes, meta: { ...meta, vila: GRUPOS.todos.vila }, save: { fase: 'centro', noticed: 1, clues: {}, penas: 0, flags: { ...GRUPOS.todos.fl, dec: { ...GRUPOS.todos.fl.dec, x: { v: -1, q: 'x' } }, t: 1 } } });
  await j.continua(); await j.espera(() => G.L.id === 'centro' && G.L.t > 1, 40000); diz(await j.jogo(() => G.E.calculaFinal()) === 'C', 'a campanha dá o final C');
  await j.jogo(() => G.player.pos.set(-20.2, 0, 2)); await usa(j, [-21.2, 1.25, 2]); await j.page.waitForTimeout(500); await j.jogo(() => G.player.pos.set(17.8, 0, 0)); await usa(j, [19.3, 1.2, 0]); diz(await j.espera(() => G.state.cine, 8000).then(() => 1, () => 0), 'entregar o café começa a cena');
  for (let i = 0; i < 9; i++) { await j.page.waitForTimeout(1500); await j.foto('r-cafe' + i); } diz(await j.espera(() => G.L.id === 'ruinas', 60000).then(() => 1, () => 0), 'a tela apaga e abre a sala escura'); await j.espera(() => G.L.t > 2.5 && !G.state.trans, 20000); await j.foto('r-sala0'); diz(await j.jogo(() => G.state.flags.final === 'C' && G.L.debug.onde === 'sala' && !document.getElementById('escuro')), 'na sala, final C, cortina recolhida');
  diz(await andaAte(j, () => G.state.cine ? null : { x: 300, z: -24 }, { perto: .5, max: 90000 }), 'andou até o fim da sala'); await j.page.waitForTimeout(5500); await j.foto('r-telao'); diz(await j.jogo(() => document.querySelector('#dlg .t').textContent.length > 3), 'o telão fala'); diz(await j.jogo(() => G.E.vozAtiva()), 'com voz');
  const c = await conversa(j, () => G.L.debug.onde === 'ruinas', { max: 60000 }); diz(c.ok, 'o cenário vira Naviraí em ruínas'); for (let i = 0; i < 6; i++) { await j.page.waitForTimeout(1600); await j.foto('r-chega' + i); if (await j.jogo(() => G.state.dlg)) break; }
  diz((await conversa(j, () => G.L.debug.luta, { max: 90000 })).ok, 'os amigos chegam e a batalha começa'); diz(await j.jogo(() => JSON.parse(localStorage.getItem('registro1367-save-1')).flags.piado.st) === 1, 'ponto de controle gravado antes da batalha'); await j.page.waitForTimeout(1200); await j.foto('r-luta'); diz(await j.jogo(() => /^batalha\//.test(G.E.MUS.name || '')), 'tema da batalha');
  const r = await piloto(j); diz(r.venceu, 'venceu ' + JSON.stringify(r)); await j.page.waitForTimeout(2600); await j.foto('r-derrota'); const d = await conversa(j, () => G.L.debug.portal && !G.state.cine && !G.state.dlg, { max: 90000 }); diz(d.ok && d.falas.length >= 3, `último diálogo (${d.falas.length})`); await j.page.waitForTimeout(1500); await j.foto('r-depois'); diz(await j.jogo(() => G.E.MUS.name) === 'proc:saudade', 'música calma');
  const n = await j.jogo(() => G.L.debug.aliados.map(a => [a.g.position.x, a.g.position.z])); let ok = 0; for (const [x, z] of n) { await j.jogo(([x, z]) => { const l = Math.hypot(x, z); G.player.pos.set(x / l * (l - 1.7), 0, z / l * (l - 1.7)); }, [x, z]); await usa(j, [x, 1, z]); if (await j.jogo(() => G.state.dlg)) ok++; await conversa(j, () => !G.state.dlg, { max: 15000 }); } diz(ok === n.length, `conversou com ${ok} de ${n.length}`);
  await j.jogo(() => { G.player.pos.set(0, 0, 2.6); }); await usa(j, [0, 1.6, 0]); diz(await j.espera(() => G.L.id === 'casa', 20000).then(() => 1, () => 0), 'o portal leva à cena original (a janela)'); diz(await j.espera(() => G.L.id === 'arquivo', 50000).then(() => 1, () => 0), 'e ela leva ao arquivo 1368'); diz(!j.erros.length, 'sem erros ' + [...new Set(j.erros)].slice(0, 3).join(' | ')); await j.fecha();
}
console.log(ruim ? ruim + ' falha(s)' : 'tudo certo'); process.exit(ruim ? 1 : 0);
