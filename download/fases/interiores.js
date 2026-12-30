// Interiores (v2.18): salas que existem "longe" do mapa (x ≥ 300) e uma porta que te leva até elas com um
// piscar de fita (cfg.x0 e cfg.z0 mudam o lugar delas). Feito pra Matagalé (as casas dos Acerolitos e a casa do Rosengo), mas serve pra qualquer fase.
//
//   const I = criaInteriores(E, L, { aoEntrar(sala), aoSair(sala), occ: lista, ponto(obj, label, fn) });
//   const sala = I.sala('rosengo', { w: 9, d: 7, parede: '#f7c8e0', piso: '#8a5a3a' });   // monta a sala
//   I.porta(sala, { x, z, yaw }, 'Entrar na casa do Rosengo');   // porta de fora → dentro (e a de dentro → fora)
//   sala.cama(...), sala.estante(...) ... móveis prontos (todos com colisão)
//   L.walkable = (x, z) => ... || I.anda(x, z)
// O jogador nunca vê a sala "de fora": ela fica a centenas de metros, a névoa e as paredes escondem.
export function criaInteriores(E, L, cfg = {}) {
  const { THREE } = E, S = E.state;
  const salas = [], occ = cfg.occ || L.occluders;
  let dentro = null, indo = false;
  const add = o => { E.add(o); return o; };
  const lamb = c => E.lam({ color: c });
  // parede/occluder: a lista de quem bloqueia a mira e a câmera de 3ª pessoa (Matagalé usa L.occExtra, que o boné respeita)
  const caixa = (w, h, d, mat, x, y, z, solido = true) => { const m = E.box(w, h, d, mat, x, y, z, { occ: false, solid: solido }); occ.push(m); return m; };
  const telaParede = (cor, cor2, tipo) => E.canvasTex(32, 32, (g, w, h) => {
    g.fillStyle = cor; g.fillRect(0, 0, w, h);
    if (tipo === 'listra') { g.fillStyle = cor2; for (let x = 0; x < w; x += 8) g.fillRect(x, 0, 3, h); }
    else if (tipo === 'bola') { g.fillStyle = cor2; for (let y = 2; y < h; y += 8) for (let x = (y / 8) % 2 ? 6 : 2; x < w; x += 8) g.fillRect(x, y, 2, 2); }
    else if (tipo === 'tabua') { g.fillStyle = cor2; for (let y = 0; y < h; y += 8) g.fillRect(0, y, w, 1); for (let y = 0; y < h; y += 8) g.fillRect(((y * 7) % 24) + 4, y, 1, 8); }
    else E.speckle(g, w, h, 60, [cor2]);
  });

  // v2.26: BATENTE = moldura de caixas + vão escuro + folha de caixa presa numa dobradiça. Espaço local: +z pra FORA da parede (z=0 é a face da parede),
  // +x à direita de quem olha de frente. A folha gira SEMPRE pra +z (pra longe da parede e da moldura), então não atravessa nada.
  // Folha fechada em z .06 a .11 (atrás da face da moldura, .12 ou .14); a frente do vão escuro fica em z=.03. Nada coplanar (z-fighting).
  function batente(o = {}) {
    const g = new THREE.Group(), cor = o.cor || '#5a3420', zf = o.zf ?? .14, zb = o.zb ?? -.3;
    const mold = lamb(o.moldura ?? new THREE.Color(cor).multiplyScalar(.55).getHex());
    const peca = (w, h, d, m, x, y, z) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); g.add(b); return b; };
    const jt = .13, W = 1.1, H = 2.0, prof = zf - zb;
    for (const s of [-1, 1]) peca(jt, H + .16, prof, mold, s * (W / 2 + jt / 2), (H + .16) / 2, (zf + zb) / 2);
    peca(W + jt * 2, .16, prof, mold, 0, H + .08, (zf + zb) / 2);
    peca(W, H, .1, lamb(0x0e0806), 0, H / 2, -.02);   // o vão escuro (atrás da folha): frente em z=.03
    const t = E.canvasTex(16, 32, c => { c.fillStyle = cor; c.fillRect(0, 0, 16, 32); c.fillStyle = 'rgba(0,0,0,.3)'; c.fillRect(2, 2, 12, 13); c.fillRect(2, 17, 12, 13); c.fillStyle = '#d8b040'; c.fillRect(12, 16, 2, 2); });
    const lado = lamb(new THREE.Color(cor).multiplyScalar(.5).getHex()), face = E.basic({ map: t });
    const fw = .98, fh = 1.92, piv = new THREE.Group(); piv.position.set(-fw / 2, 0, .085); g.add(piv);   // dobradiça à esquerda (a maçaneta fica à direita)
    const folha = new THREE.Mesh(new THREE.BoxGeometry(fw, fh, .05), [lado, lado, lado, lado, face, face]); folha.position.set(fw / 2, .04 + fh / 2, 0); piv.add(folha);
    let rodando = 0;
    const B = { g, folha, piv, ang: 0,
      pose(a) { B.ang = a; piv.rotation.y = -a; },
      // abre, segura e fecha (atraso em segundos); chamar de novo reinicia
      toca(atraso = 0, dur = 1.1) {
        const id = ++rodando; let t = -atraso;
        (L._anims || (L._anims = [])).push(dt => {
          if (id !== rodando) return false;
          t += dt; if (t < 0) return true;
          const ab = t < .28 ? t / .28 : t < dur - .4 ? 1 : Math.max(0, 1 - (t - (dur - .4)) / .4);
          B.pose(1.75 * ab * ab * (3 - 2 * ab)); if (t >= dur) { B.pose(0); return false; } return true;
        });
      } };
    return B;
  }

  function sala(id, o = {}) {
    const i = salas.length, cx = (cfg.x0 ?? 320) + (i % 4) * 40, cz = (cfg.z0 ?? -60) + Math.floor(i / 4) * 40;
    const w = o.w || 8, d = o.d || 6, h = o.h || 2.9;
    const R = { id, cx, cz, w, d, h, x0: cx - w / 2, x1: cx + w / 2, z0: cz - d / 2, z1: cz + d / 2, buracos: [], nome: o.nome || id };
    const pisoT = telaParede(o.piso || '#7a4e2e', o.piso2 || '#5a3820', 'tabua'); pisoT.wrapS = pisoT.wrapT = THREE.RepeatWrapping; pisoT.repeat.set(w / 2, d / 2);
    const chao = add(new THREE.Mesh(new THREE.PlaneGeometry(w, d), E.lam({ map: pisoT }))); chao.rotation.x = -Math.PI / 2; chao.position.set(cx, .01, cz);
    const teto = add(new THREE.Mesh(new THREE.PlaneGeometry(w, d), lamb(o.teto || 0x3a2a20))); teto.rotation.x = Math.PI / 2; teto.position.set(cx, h, cz); occ.push(teto);   // sem neve de Natal dentro de casa
    const parT = telaParede(o.parede || '#e8d0a0', o.parede2 || '#d8b880', o.papel || 'listra'); parT.wrapS = parT.wrapT = THREE.RepeatWrapping; parT.repeat.set(w / 2, h / 2);
    const pm = E.lam({ map: parT });
    caixa(w + .4, h, .2, pm, cx, h / 2, R.z0 - .1); caixa(w + .4, h, .2, pm, cx, h / 2, R.z1 + .1);
    caixa(.2, h, d, pm, R.x0 - .1, h / 2, cz); caixa(.2, h, d, pm, R.x1 + .1, h / 2, cz);
    // rodapé e uma luz quente no meio
    const rod = lamb(o.rodape || 0x4a2a18);
    E.box(w, .14, .04, rod, cx, .07, R.z0 + .03, { occ: false });
    for (const s2 of [-1, 1]) { const a0 = .55 + .13 - .03, a1 = w / 2; E.box(a1 - a0, .14, .04, rod, cx + s2 * (a0 + a1) / 2, .07, R.z1 - .03, { occ: false }); }   // o rodapé da parede da porta para na moldura
    for (const x of [R.x0 + .03, R.x1 - .03]) E.box(.04, .14, d, rod, x, .07, cz, { occ: false });
    // uma luz só pra todas as salas (cada luz a mais pesa em todo o mapa): ela vai pra sala onde você entrar
    R.luzCfg = { cor: o.luz ?? 0xffd8a0, forca: o.forca ?? 10, dist: Math.max(w, d) * 1.5, y: h - .4 };
    if (!o.semLampada) { const lampada = add(new THREE.Mesh(new THREE.SphereGeometry(.14, 8, 6), E.basic({ color: o.luz ?? 0xffe8c0 }))); lampada.position.set(cx, h - .25, cz);
    add(new THREE.Mesh(new THREE.CylinderGeometry(.01, .01, .25, 4), lamb(0x222222))).position.set(cx, h - .12, cz); }
    // a porta de saída fica sempre no meio da parede de baixo (z1)
    R.saida = { x: cx, z: R.z1 - .9, yaw: 0 };
    { const b = batente({ cor: o.porta || '#5a3420', zb: -.05, zf: .14 }); b.g.position.set(cx, 0, R.z1); b.g.rotation.y = Math.PI; add(b.g); R.batente = b; }   // a moldura entra .05 na parede; a folha abre pra dentro da sala
    R.anda = (x, z) => x > R.x0 + .3 && x < R.x1 - .3 && z > R.z0 + .3 && z < R.z1 - .3;

    /* ---------- móveis (colisão em círculo ou caixa) ---------- */
    const M = R;
    M.caixa = caixa;
    M.mesa = (x, z, o2 = {}) => { const g = new THREE.Group(); g.position.set(cx + x, 0, cz + z); add(g); const w2 = o2.w || 1.4, d2 = o2.d || .8, mt = lamb(o2.cor || 0x8a5a32);
      const tp = new THREE.Mesh(new THREE.BoxGeometry(w2, .08, d2), mt); tp.position.y = .78; g.add(tp);
      for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const p = new THREE.Mesh(new THREE.BoxGeometry(.07, .76, .07), mt); p.position.set(a * (w2 / 2 - .08), .38, b * (d2 / 2 - .08)); g.add(p); }
      E.solid(cx + x - w2 / 2, cx + x + w2 / 2, cz + z - d2 / 2, cz + z + d2 / 2); occ.push(tp); return g; };
    M.cadeira = (x, z, rot = 0, cor = 0x6a3a22) => { const g = new THREE.Group(); g.position.set(cx + x, 0, cz + z); g.rotation.y = rot; add(g); const mt = lamb(cor);
      const s = new THREE.Mesh(new THREE.BoxGeometry(.45, .06, .45), mt); s.position.y = .45; g.add(s); const c = new THREE.Mesh(new THREE.BoxGeometry(.45, .55, .06), mt); c.position.set(0, .75, -.2); g.add(c);
      for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const p = new THREE.Mesh(new THREE.BoxGeometry(.05, .45, .05), mt); p.position.set(a * .18, .22, b * .18); g.add(p); } E.circle(cx + x, cz + z, .28); return g; };
    M.cama = (x, z, o2 = {}) => { const g = new THREE.Group(); g.position.set(cx + x, 0, cz + z); g.rotation.y = o2.rot || 0; add(g);
      const base = new THREE.Mesh(new THREE.BoxGeometry(1.1, .4, 2), lamb(o2.madeira || 0x6a3a22)); base.position.y = .2; g.add(base);
      const col = new THREE.Mesh(new THREE.BoxGeometry(1.02, .16, 1.9), lamb(o2.lencol || 0xf0e8d8)); col.position.y = .48; g.add(col);
      const cob = new THREE.Mesh(new THREE.BoxGeometry(1.06, .1, 1.3), lamb(o2.coberta || 0xc84a6a)); cob.position.set(0, .58, .3); g.add(cob);
      const trav = new THREE.Mesh(new THREE.BoxGeometry(.7, .14, .35), lamb(o2.travesseiro || 0xfff8f0)); trav.position.set(0, .62, -.7); g.add(trav);
      const cab = new THREE.Mesh(new THREE.BoxGeometry(1.1, .9, .08), lamb(o2.madeira || 0x6a3a22)); cab.position.set(0, .45, -1); g.add(cab);
      const r = o2.rot || 0, ca = Math.abs(Math.cos(r)) > .5; E.solid(cx + x - (ca ? .55 : 1), cx + x + (ca ? .55 : 1), cz + z - (ca ? 1 : .55), cz + z + (ca ? 1 : .55)); occ.push(base); return g; };
    M.estante = (x, z, o2 = {}) => { const g = new THREE.Group(); g.position.set(cx + x, 0, cz + z); g.rotation.y = o2.rot || 0; add(g); const mt = lamb(o2.cor || 0x5a3420), w2 = o2.w || 1.4, h2 = o2.h || 2;
      const fundo = new THREE.Mesh(new THREE.BoxGeometry(w2, h2, .08), mt); fundo.position.set(0, h2 / 2, -.18); g.add(fundo);
      for (let k = 0; k <= 4; k++) { const pr = new THREE.Mesh(new THREE.BoxGeometry(w2, .05, .4), mt); pr.position.set(0, .05 + k * (h2 - .1) / 4, 0); g.add(pr); }
      for (const s of [-1, 1]) { const ld = new THREE.Mesh(new THREE.BoxGeometry(.05, h2, .4), mt); ld.position.set(s * w2 / 2, h2 / 2, 0); g.add(ld); }
      if (o2.livros !== false) for (let k = 0; k < 4; k++) { let lx = -w2 / 2 + .08; while (lx < w2 / 2 - .15) { const lw = .05 + E.rnd() * .06, lh = .2 + E.rnd() * .14; const lv = new THREE.Mesh(new THREE.BoxGeometry(lw, lh, .26), lamb([0x8a2a2a, 0x2a5a8a, 0x2a7a3a, 0xc8a030, 0x6a3a8a, 0xd8d0c0][(E.rnd() * 6) | 0])); lv.position.set(lx + lw / 2, .08 + k * (h2 - .1) / 4 + lh / 2, 0); g.add(lv); lx += lw + .01; } }
      const r = o2.rot || 0, ca = Math.abs(Math.cos(r)) > .5; E.solid(cx + x - (ca ? w2 / 2 : .25), cx + x + (ca ? w2 / 2 : .25), cz + z - (ca ? .25 : w2 / 2), cz + z + (ca ? .25 : w2 / 2)); occ.push(fundo); return g; };
    M.tapete = (x, z, w2, d2, desenho) => { const t = E.canvasTex(32, 32, desenho); const m = add(new THREE.Mesh(new THREE.PlaneGeometry(w2, d2), E.lam({ map: t }))); m.rotation.x = -Math.PI / 2; m.position.set(cx + x, .02, cz + z); return m; };
    // um quadro/cartaz na parede: lado 'n' (z0), 's' (z1), 'o' (x0), 'l' (x1), ao longo da parede em 'k' (metros do centro)
    M.naParede = (lado, k, y, w2, h2, tex, o2 = {}) => {
      const m = add(new THREE.Mesh(new THREE.PlaneGeometry(w2, h2), (o2.luz ? E.basic : E.lam)({ map: tex, transparent: !!o2.transp, alphaTest: o2.transp ? .4 : 0 })));
      if (lado === 'n') { m.position.set(cx + k, y, R.z0 + .02); } else if (lado === 's') { m.position.set(cx + k, y, R.z1 - .02); m.rotation.y = Math.PI; }
      else if (lado === 'o') { m.position.set(R.x0 + .02, y, cz + k); m.rotation.y = Math.PI / 2; } else { m.position.set(R.x1 - .02, y, cz + k); m.rotation.y = -Math.PI / 2; }
      return m; };
    M.janela = (lado, k, cor = '#2a4a7a') => M.naParede(lado, k, 1.65, 1, .9, E.canvasTex(24, 20, g => { g.fillStyle = '#4a2a18'; g.fillRect(0, 0, 24, 20); g.fillStyle = cor; g.fillRect(2, 2, 20, 16); g.fillStyle = '#4a2a18'; g.fillRect(11, 2, 2, 16); g.fillRect(2, 9, 20, 2); g.fillStyle = 'rgba(255,255,255,.7)'; g.fillRect(4, 4, 2, 2); g.fillRect(15, 13, 2, 2); }), { luz: true });
    M.bau = (x, z, rot = 0, cor = 0x7a4a22) => { const g = new THREE.Group(); g.position.set(cx + x, 0, cz + z); g.rotation.y = rot; add(g);
      const b = new THREE.Mesh(new THREE.BoxGeometry(.9, .5, .55), lamb(cor)); b.position.y = .25; g.add(b); const tampa = new THREE.Mesh(new THREE.CylinderGeometry(.28, .28, .9, 8, 1, false, 0, Math.PI), lamb(cor)); tampa.rotation.z = Math.PI / 2; tampa.position.y = .5; g.add(tampa);
      const f = new THREE.Mesh(new THREE.BoxGeometry(.12, .14, .04), E.basic({ color: 0xd8b040 })); f.position.set(0, .45, .29); g.add(f); E.circle(cx + x, cz + z, .45); occ.push(b); g.userData.tampa = tampa; return g; };
    M.planta = (x, z, s = 1) => { const vaso = add(new THREE.Mesh(new THREE.CylinderGeometry(.22 * s, .17 * s, .38 * s, 8), lamb(0xb8603a))); vaso.position.set(cx + x, .19 * s, cz + z);
      const f = add(new THREE.Mesh(new THREE.IcosahedronGeometry(.36 * s, 0), lamb(0x3a8a3a))); f.position.set(cx + x, .6 * s, cz + z); E.circle(cx + x, cz + z, .22 * s); return f; };
    M.objeto = (geo, cor, x, y, z) => { const m = add(new THREE.Mesh(geo, typeof cor === 'object' ? cor : lamb(cor))); m.position.set(cx + x, y, cz + z); return m; };
    M.npc = (nome, alt, x, z, o2 = {}) => { const a = add(E.club(nome, alt, o2)); a.position.set(cx + x, 0, cz + z); E.circle(cx + x, cz + z, .32); return a; };
    M.hit = (w2, h2, d2, x, y, z) => E.hitbox(w2, h2, d2, cx + x, y, cz + z);
    M.abs = (x, z) => ({ x: cx + x, z: cz + z });
    salas.push(R);
    return R;
  }

  const luzSala = new THREE.PointLight(0xffd8a0, 0, 12, 1.3); add(luzSala);
  function acende(R) { if (!R) { luzSala.intensity = 0; luzSala.position.set(0, -50, 0); return; } const c = R.luzCfg; luzSala.color.set(c.cor); luzSala.intensity = c.forca; luzSala.distance = c.dist; luzSala.position.set(R.cx, c.y, R.cz); }
  // anda com um piscar da fita (a tela clareia, troca de lugar, volta)
  function teleporta(x, z, yaw, meio) {
    if (indo) return; indo = true;
    E.soltarTeclas && E.soltarTeclas(); E.sfx && E.sfx.knob();
    let t = 0, trocou = false;
    (L._anims || (L._anims = [])).push(dt => {
      t += dt; E.post.fade.value = t < .22 ? t / .22 : Math.max(0, 1 - (t - .3) / .3);
      if (!trocou && t >= .22) { trocou = true; E.player.pos.set(x, 0, z); E.player.yaw = yaw; E.player.pitch = 0; meio && meio(); E.sfx && E.sfx.creak(); }
      if (t > .62) { E.post.fade.value = 0; indo = false; return false; }
    });
  }
  // liga uma porta de fora (pos no mundo) com a sala; a porta de dentro volta pro mesmo lugar
  function porta(R, fora, label, o = {}) {
    const ponto = cfg.ponto;
    const hb = E.hitbox(o.w || 1.3, 2.1, o.d || 1.1, fora.x, 1.05, fora.z);
    const rotulo = () => (o.pode && o.pode() !== true ? o.trancada || label : label);
    const entra = () => {
      const pode = o.pode ? o.pode() : true;
      if (pode !== true) { E.say(typeof pode === 'string' ? pode : '(Trancada.)', 3); E.sfx && E.sfx.knob(); return; }
      o.visual && o.visual.toca(0, 1.0);   // a porta de fora abre enquanto a tela pisca
      teleporta(R.saida.x, R.saida.z, 0, () => { dentro = R; acende(R); cfg.aoEntrar && cfg.aoEntrar(R); o.aoEntrar && o.aoEntrar(); });
    };
    ponto(hb, rotulo, entra);
    // v2.26: a mira (raio) só acerta caixa de fora pra dentro: quem encostava na porta ficava DENTRO da caixa grande e perdia o [E]. A laje fina cola na porta e fica na frente da parede.
    { const lj = E.hitbox(1.2, 2.1, .12, fora.x - Math.sin(fora.yaw) * .49, 1.05, fora.z - Math.cos(fora.yaw) * .49); lj.rotation.y = fora.yaw; ponto(lj, rotulo, entra); }
    const sf = o.volta || fora, volta = { x: sf.x + Math.sin(sf.yaw) * 1.3, z: sf.z + Math.cos(sf.yaw) * 1.3 };   // na frente da porta, olhando pra fora
    const sai = () => { if (o.antesSair && o.antesSair()) return; R.batente && R.batente.toca(0, 1.0); teleporta(volta.x, volta.z, sf.yaw + Math.PI, () => { const r = dentro; dentro = null; acende(null); cfg.aoSair && cfg.aoSair(r); o.aoSair && o.aoSair(); o.visual && o.visual.toca(0, 1.0); }); };
    ponto(E.hitbox(1.3, 2.1, .6, R.cx, 1.05, R.z1 - .3), () => 'Sair', sai);
    ponto(E.hitbox(1.2, 2.1, .12, R.cx, 1.05, R.z1 - .06), () => 'Sair', sai);   // laje fina: vale pra quem encosta na porta
    R.fora = fora;
  }
  // v1.19.0: sai sem piscar (uma cena já escureceu a tela): quem chama escolhe onde o jogador aparece
  function solta(x, z, yaw) { const r = dentro; dentro = null; indo = false; acende(null); E.player.pos.set(x, 0, z); E.player.yaw = yaw; E.player.pitch = 0; if (r && cfg.aoSair) cfg.aoSair(r); }
  return {
    solta, sala, porta, teleporta, salas, batente,
    anda: (x, z) => salas.some(R => R.anda(x, z)),
    dentro: () => dentro,
    acende,
    // entra numa sala por outra passagem (um quadro, um armário...): a porta de saída dela continua a mesma
    vai(R, x = 0, z = 0, yaw = 0) { teleporta(R.cx + x, R.cz + z, yaw, () => { dentro = R; acende(R); cfg.aoEntrar && cfg.aoEntrar(R); }); },
    // está numa sala agora? (pela posição: sobrevive a save/load e ao "voltar" da morte)
    onde: (x, z) => salas.find(R => x > R.x0 - 1 && x < R.x1 + 1 && z > R.z0 - 1 && z < R.z1 + 1) || null,
  };
}
