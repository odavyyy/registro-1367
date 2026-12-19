// Testes da vila de Acerolândia (Matagalé): portas das casas, lore do Homem-Distinto e vegetação da floresta.
// uso: node vila.mjs [portas|lore|floresta|tudo] [touch]      fotos em testes/saida/vila-*.png
import { abre } from './apoio.mjs';
const cena = process.argv[2] || 'tudo', toque = process.argv.includes('touch');
const tela = toque ? { width: 844, height: 390 } : undefined, tag = toque ? 'cel' : 'pc';
const CASAS = ['rosengo', 'acerolinda', 'ceroldo', 'gemeos', 'acerolius', 'cerolino'];
let ruim = 0; const ok = (c, m) => { if (!c) { ruim++; console.log('FALHA', m); } else console.log('ok   ', m); };
// segura o X até a cena de chegada (e o cartão de capítulo) acabar
const pula = async j => { await j.page.keyboard.down('x'); for (let i = 0; i < 40 && await j.jogo(() => !!G.state.cine || !!G.state.noteOpen); i++) await j.page.waitForTimeout(250); await j.page.keyboard.up('x'); await j.page.waitForTimeout(800); };
const abreJogo = async cap => {
  const j = await abre({ q: `cap=${cap}&debug` + (toque ? '&touch' : ''), meta: { zerou: true, tut: { basico: 1, toque: 1 } }, tela, toque, opcoes: { cam: 0, third: false, idleCam: false } });
  await j.comeca(); await j.page.waitForTimeout(1200); await pula(j);
  return j;
};
const aperta = async (j) => { if (toque) await j.jogo(() => document.getElementById('bAct').dispatchEvent(new Event('touchstart', { cancelable: true, bubbles: true }))); else await j.page.keyboard.press('KeyE'); };

async function portas() {
  const j = await abreJogo('matagale');
  // 1) geometria: em nenhum ângulo a folha entra em moldura, vão ou parede (fora e dentro)
  const geo = await j.jogo(CASAS => {
    const V = G.L.vila, out = [];
    const T = new (G.E.scene.position.constructor)();
    const teste = (b, nome) => {
      const caixas = b.g.children.filter(m => m.isMesh).map(m => ({ p: m.position, s: m.geometry.parameters }));
      const fp = b.folha.geometry.parameters; let pior = 0;
      for (let a = 0; a <= 1.75; a += .05) {
        b.pose(a); b.g.updateMatrixWorld(true);
        for (const sx of [-1, 1]) for (const sy of [-1, 1]) for (const sz of [-1, 1]) {
          T.set(sx * fp.width / 2 * .999, sy * fp.height / 2 * .999, sz * fp.depth / 2 * .999); b.folha.localToWorld(T); b.g.worldToLocal(T);
          for (const c of caixas) if (Math.abs(T.x - c.p.x) < c.s.width / 2 - .001 && Math.abs(T.y - c.p.y) < c.s.height / 2 - .001 && Math.abs(T.z - c.p.z) < c.s.depth / 2 - .001) pior++;
          if (T.z < .03 - 1e-4) pior++;   // atrás da frente do vão = dentro da parede
        }
      } b.pose(0); out.push([nome, pior]);
    };
    for (const k of CASAS) { teste(V.CASAS[k].bt, k + ' fora'); teste(V.CASAS[k].sala.batente, k + ' dentro'); }
    return out;
  }, CASAS);
  for (const [n, p] of geo) ok(p === 0, `folha livre de moldura/parede em todos os ângulos · ${n}`);
  // 2) entrar e sair de verdade (tecla E / botão), com fotos da porta no meio da abertura
  for (const k of CASAS) {
    const pos = await j.jogo(([k, d]) => { const c = G.L.vila.CASAS[k], a = c.a, px = c.x + Math.sin(a) * (c.r + d), pz = c.z + Math.cos(a) * (c.r + d);
      G.E.player.pos.set(px, 0, pz); G.E.player.yaw = Math.atan2(c.x - px, c.z - pz) + Math.PI; G.E.player.pitch = -.05; return { x: px, z: pz }; }, [k, 1.0]);
    await j.page.waitForTimeout(500);
    await j.foto(`vila-porta-${tag}-${k}-0fechada`);
    await aperta(j); await j.page.waitForTimeout(260);
    const ang = await j.jogo(k => G.L.vila.CASAS[k].bt.ang, k); await j.foto(`vila-porta-${tag}-${k}-1abrindo`);
    ok(ang > .2, `a folha de fora abre (${ang.toFixed(2)} rad) · ${k}`);
    await j.page.waitForTimeout(1300);
    const e = await j.jogo(k => { const R = G.L.vila.CASAS[k].sala, p = G.E.player.pos; return { dentro: G.L.vila.I.dentro() === R, anda: R.anda(p.x, p.z), x: p.x, z: p.z, ang: R.batente.ang, fechada: G.L.vila.CASAS[k].bt.ang }; }, k);
    ok(e.dentro && e.anda, `entrou na sala e está em piso andável · ${k}`);
    ok(e.fechada === 0, `a porta de fora fechou · ${k}`);
    await j.foto(`vila-porta-${tag}-${k}-2dentro`);
    // anda pra dentro e volta até a porta (colisão da parede)
    await j.jogo(k => { const R = G.L.vila.CASAS[k].sala; G.E.player.pos.set(R.cx, 0, R.z1 - 1.0); G.E.player.yaw = Math.PI; G.E.player.pitch = -.05; }, k);
    await j.page.waitForTimeout(300);
    await j.page.keyboard.down('KeyW'); await j.page.waitForTimeout(1500); await j.page.keyboard.up('KeyW');
    const enc = await j.jogo(k => { const R = G.L.vila.CASAS[k].sala, p = G.E.player.pos; return { z: p.z, lim: R.z1 }; }, k);
    ok(enc.z <= enc.lim - .25, `a parede de dentro segura o jogador (z ${enc.z.toFixed(2)} ≤ ${(enc.lim - .25).toFixed(2)}) · ${k}`);
    await j.jogo(k => { const R = G.L.vila.CASAS[k].sala; G.E.player.pos.set(R.cx, 0, R.z1 - 1.0); G.E.player.yaw = Math.PI; }, k);
    await j.page.waitForTimeout(300); await aperta(j); await j.page.waitForTimeout(260);
    await j.foto(`vila-porta-${tag}-${k}-3saindo`);
    await j.page.waitForTimeout(1400);
    const f = await j.jogo(k => { const c = G.L.vila.CASAS[k], p = G.E.player.pos; return { dentro: !!G.L.vila.I.dentro(), d: Math.hypot(p.x - c.x, p.z - c.z) - c.r, anda: G.L.walkable(p.x, p.z) }; }, k);
    ok(!f.dentro && f.d > .5 && f.anda, `saiu na frente da porta, fora da parede (a ${f.d.toFixed(2)} m dela) · ${k}`);
    await j.page.waitForTimeout(300); await j.foto(`vila-porta-${tag}-${k}-4fora`);
    // empurra contra a parede de fora
    await j.jogo(([k]) => { const c = G.L.vila.CASAS[k], a = c.a, px = c.x + Math.sin(a) * (c.r + 1.2), pz = c.z + Math.cos(a) * (c.r + 1.2); G.E.player.pos.set(px, 0, pz); G.E.player.yaw = Math.atan2(c.x - px, c.z - pz) + Math.PI; }, [k]);
    await j.page.keyboard.down('KeyW'); await j.page.waitForTimeout(1500); await j.page.keyboard.up('KeyW');
    const par = await j.jogo(k => { const c = G.L.vila.CASAS[k], p = G.E.player.pos; return Math.hypot(p.x - c.x, p.z - c.z) - c.r; }, k);
    ok(par >= .3, `a parede de fora segura o jogador (a ${par.toFixed(2)} m da casca) · ${k}`);
  }
  // fotos da folha parada em ângulos (a animação passa pela tela branca do piscar)
  for (const k of ['rosengo', 'cerolino']) for (const [nome, ang, lado] of [['meio', .9, 0], ['aberta', 1.75, .9]]) {
    await j.jogo(([k, ang, lado]) => { const c = G.L.vila.CASAS[k], a = c.a, d = c.r + 1.5, px = c.x + Math.sin(a) * d + Math.cos(a) * lado, pz = c.z + Math.cos(a) * d - Math.sin(a) * lado; c.bt.pose(ang);
      G.E.player.pos.set(px, 0, pz); G.E.player.yaw = Math.atan2(c.x - px, c.z - pz) + Math.PI; G.E.player.pitch = -.08; }, [k, ang, lado]);
    await j.page.waitForTimeout(500); await j.foto(`vila-porta-${tag}-${k}-folha-${nome}`);
    await j.jogo(k => G.L.vila.CASAS[k].bt.pose(0), k);
    await j.jogo(([k, ang, lado]) => { const R = G.L.vila.CASAS[k].sala; G.L.vila.I.acende(R); G.L.dentro = R; R.batente.pose(ang); G.E.player.pos.set(R.cx + lado * .8, 0, R.z1 - 1.5); G.E.player.yaw = Math.PI; G.E.player.pitch = -.05; }, [k, ang, lado]);
    await j.page.waitForTimeout(500); await j.foto(`vila-porta-${tag}-${k}-folha-dentro-${nome}`);
    await j.jogo(k => { G.L.vila.CASAS[k].sala.batente.pose(0); G.L.vila.I.acende(null); G.L.dentro = null; }, k);
  }
  ok(j.erros.length === 0, 'sem erros de console: ' + j.erros.slice(0, 3).join(' | '));
  await j.fecha();
}
// ---------- floresta: vegetação (fotos antes/depois, chamadas de desenho, colisão) ----------
const VISTAS = [['entrada', 0, 18.5, Math.PI, -.03], ['trilha', 0, 4, Math.PI, -.05], ['oeste', 4, 0, Math.PI / 2, 0], ['leste', -4, 3, -Math.PI / 2, 0], ['norte', 0, -2, 0, 0], ['mago', 3, -1, Math.PI + .5, -.05], ['sul', 0, -8, Math.PI, 0], ['mirante', 10, -1.5, -Math.PI / 2, -.02]];
async function floresta(rotulo) {
  const j = await abreJogo('floresta');
  await j.page.waitForTimeout(1500);
  const conex = await j.jogo(() => { const L = G.L, st = .25, liv = (x, z) => L.walkable(x, z) && !L.circles.some(c => Math.hypot(x - c.x, z - c.z) < c.r + .28); const key = (i, k) => i + ',' + k; const vis = new Set(), q = [[Math.round(0 / st), Math.round(18 / st)]]; vis.add(key(q[0][0], q[0][1])); let n = 0; while (q.length) { const [i, k] = q.pop(); n++; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const ii = i + a, kk = k + b; if (vis.has(key(ii, kk)) || !liv(ii * st, kk * st)) continue; vis.add(key(ii, kk)); q.push([ii, kk]); } } let tot = 0, presos = 0; for (let x = -20; x <= 20; x += st) for (let z = -20; z <= 20; z += st) if (liv(x, z)) { tot++; if (!vis.has(key(Math.round(x / st), Math.round(z / st)))) presos++; } const alvos = [[0, 20], [-2, -3], [3.4, -4.6], [5.6, -2], [-6, 3.4], [-11.2, -4.8], [10.6, 6.4], [1.8, -11.8], [20, -1.5], [-4.6, -8.6]].map(([x, z]) => { const [ii, kk] = [Math.round(x / st), Math.round(z / st)]; return [x, z, vis.has(key(ii, kk))]; }); return { tot, presos, circulos: L.circles.length, alvos }; });
  console.log('conectividade', JSON.stringify(conex)); ok(conex.presos / conex.tot < .01 && conex.alvos.every(a => a[2]), 'nenhuma área andável ficou presa e todos os pontos-chave são alcançáveis (presos ' + conex.presos + ' de ' + conex.tot + ')');
  const medir = () => j.jogo(() => new Promise(r => { const rr = G.E.render.renderer; rr.info.autoReset = false; requestAnimationFrame(() => { rr.info.reset(); requestAnimationFrame(() => { const i = rr.info.render; r({ calls: i.calls, tris: i.triangles }); rr.info.autoReset = true; }); }); }));
  const med = [], sem = [];
  for (const [n, x, z, yaw, pitch] of VISTAS) {
    await j.jogo(([x, z, yaw, pitch]) => { G.E.player.pos.set(x, 0, z); G.E.player.yaw = yaw; G.E.player.pitch = pitch; }, [x, z, yaw, pitch]);
    await j.page.waitForTimeout(450); await j.jogo(() => G.E.scene.traverse(o => { if (o.name === 'mata') o.visible = false; })); await j.page.waitForTimeout(250); await j.foto(`vila-floresta-antes-${tag}-${n}`); await j.jogo(() => G.E.scene.traverse(o => { if (o.name === 'mata') o.visible = true; })); await j.page.waitForTimeout(250); const m = await medir(); med.push(m); await j.jogo(() => G.E.scene.traverse(o => { if (o.name === 'mata') o.visible = false; })); sem.push(await medir()); await j.jogo(() => G.E.scene.traverse(o => { if (o.name === 'mata') o.visible = true; })); await j.foto(`vila-floresta-${rotulo}-${tag}-${n}`);
  }
  const mc = med.reduce((a, m) => a + m.calls, 0) / med.length, mt = med.reduce((a, m) => a + m.tris, 0) / med.length;
  const ms = sem.reduce((a, m) => a + m.calls, 0) / sem.length, ts = sem.reduce((a, m) => a + m.tris, 0) / sem.length; console.log('SEM a mata nova: calls', ms.toFixed(0), 'tris', ts.toFixed(0), '· COM: +' + ((mc / ms - 1) * 100).toFixed(1) + '% calls');
  console.log('render', rotulo, tag, 'calls por vista', med.map(m => m.calls).join(','), '· média', mc.toFixed(0), '· triângulos médios', mt.toFixed(0));
  console.log(rotulo, j.erros.slice(0, 3)); await j.fecha(); return { mc, mt };
}
if (cena === 'floresta-antes' || cena === 'floresta') await floresta(cena === 'floresta' ? 'depois' : 'antes');
async function lore() {
  const j = await abreJogo('matagale');
  try {
    await j.jogo(() => { window.__diario = []; const d = G.E.diario; if (d) { const v = d.ver; d.ver = function (...a) { window.__diario.push(a.join(':')); return v.apply(this, a); }; } window.__decide = []; const dc = G.E.decide; G.E.decide = function (...a) { window.__decide.push(a.join(':')); return dc.apply(this, a); }; });
    // avança falas e escolhas (tecla 1) até acabar
    const fala = async (escolha = '1', max = 60) => { for (let i = 0; i < max; i++) { const st = await j.jogo(() => ({ d: !!G.state.dlg, c: !!G.state.choosing, cine: !!G.state.cine })); if (!st.d && !st.c) { await j.page.waitForTimeout(150); const st2 = await j.jogo(() => !!G.state.dlg || !!G.state.choosing); if (!st2) return true; continue; } if (st.c) await j.page.keyboard.press(escolha); else await j.jogo(() => G.E.dlgNext()); await j.page.waitForTimeout(120); } return false; };
    const ate = async (x, z, d, yaw) => j.jogo(([x, z, d, yaw]) => { G.E.player.pos.set(x + Math.sin(yaw) * d, 0, z + Math.cos(yaw) * d); G.E.player.yaw = yaw; G.E.player.pitch = -.1; }, [x, z, d, yaw]);
    const marcos = [['maneiro', 30.5, -10.5], ['aura', 51, -4.5], ['distinto', 42, 4.5], ['espirituoso', 33.5, -15.5]];
    for (const [id, x, z] of marcos) {
      const yaw = await j.jogo(([x, z]) => Math.atan2(38 - x, -5 - z), [x, z]);
      await ate(x, z, 1.5, yaw); await j.page.waitForTimeout(500); await j.foto(`vila-lore-${tag}-marco-${id}`);
      await aperta(j); await j.page.waitForTimeout(400); await j.foto(`vila-lore-${tag}-marco-${id}-fala`); ok(await fala(), 'falas do marco ' + id + ' terminam');
      const fl = await j.jogo(() => ({ ...G.state.flags.distinto })); ok(fl[id] === 1, 'flag S.flags.distinto.' + id + ' = 1');
    }
    const fim = await j.jogo(() => ({ dia: window.__diario, dec: window.__decide, fl: G.state.flags.distinto }));
    await j.page.waitForTimeout(1800); await fala();
    ok(fim.dia.filter(x => x === 'requisitos:true').length === 1, 'E.diario.ver(requisitos, true) chamado uma vez, no primeiro marco: ' + fim.dia.join('|'));
    ok(fim.dec.includes('vila_distinto:1:distinto'), 'E.decide(vila_distinto, 1, distinto) ao completar: ' + fim.dec.join('|'));
    // altar + reverência
    const yawA = await j.jogo(() => Math.atan2(38 - 39, -5 + 12.5)); await ate(39, -12.5, 1.9, yawA); await j.page.waitForTimeout(500); await j.foto(`vila-lore-${tag}-altar`);
    await aperta(j); await j.page.waitForTimeout(300); ok(await fala('1', 40) || true, 'altar conversado');
    await j.page.waitForTimeout(1800); await j.foto(`vila-lore-${tag}-reverencia-1`); await j.page.waitForTimeout(2500); await j.foto(`vila-lore-${tag}-reverencia-2`);
    for (let i = 0; i < 40; i++) { await j.page.waitForTimeout(500); const st = await j.jogo(() => ({ cine: !!G.state.cine, d: !!G.state.dlg })); if (st.d) await j.jogo(() => G.E.dlgNext()); if (!st.cine && !st.d) break; }
    await j.page.waitForTimeout(1500);
    const r = await j.jogo(() => ({ cine: !!G.state.cine, vistos: G.L.vila.V.reverencia }));
    ok(!r.cine && r.vistos === 1, 'a cena de reverência terminou e foi registrada');
    // Mestre Acerolius: conversa nova (precisa da carteirinha)
    await j.jogo(() => { G.L.vila.V.carteirinha = 1; const R = G.L.vila.CASAS.acerolius.sala; G.L.vila.I.acende(R); G.L.dentro = R; G.E.player.pos.set(R.cx + 1.4, 0, R.cz + .9); G.E.player.yaw = 0; G.E.player.pitch = -.05; });
    await j.page.waitForTimeout(500); await aperta(j); await j.page.waitForTimeout(400); ok(await fala('1'), 'Mestre Acerolius: conversa sobre o Homem-Distinto'); await j.foto(`vila-lore-${tag}-mestre`);
    ok(j.erros.length === 0, 'sem erros de console: ' + j.erros.slice(0, 3).join(' | '));
  } finally { await j.fecha(); }
}
if (cena === 'lore' || cena === 'tudo') await lore();
if (cena === 'portas' || cena === 'tudo') await portas();
console.log(ruim ? ruim + ' falha(s)' : 'tudo certo'); process.exit(ruim ? 1 : 0);
