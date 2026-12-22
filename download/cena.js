// Cutscenes (v2.18): a câmera sai do jogador e conta o que aconteceu, com faixas pretas de cinema.
// Enquanto a cena roda o jogador não anda nem interage; conversas (E.conversa) funcionam normalmente por cima.
//
//   await E.cena(async c => {
//     await c.camera({ x, y, z }, { x, y, z }, 1.2);   // vai até a posição olhando pro alvo em 1,2 s (suave)
//     c.segue(() => alvo3D, { dist: 4, alt: 2 });     // a câmera acompanha alguma coisa que se mexe
//     await c.espera(.8);
//     await E.conversa([...]);
//   }, { titulo: 'texto opcional na faixa de baixo' });
//
// No fim a câmera volta sozinha pra você (com um corte suave). Uma cena por vez.
//
// v1.0: PULAR agora é SEGURAR ~0,8 s (botão com anel de progresso, tecla X/Backspace ou B/○ do controle). O botão só aparece depois do
// primeiro toque/tecla/botão durante a cena e some sozinho; soltar antes cancela. Um toque comum continua avançando a fala.
//   E.aoCena(fn)             → fn(true) no começo e fn(false) no fim de TODA cena (inclusive se der erro ou a fase mudar no meio); devolve quem cancela
//   E.cenaSegurar(on, fonte) → o controle (gamepad.js) segura/solta o pulo ('pad')
//   E.cenaMostrar()          → mostra o botão (qualquer botão do controle durante a cena)
//   E.cenaPulando()          → true enquanto a cena está sendo pulada (o tempo da fase corre 6x pra tudo terminar logo)
// Se a fase muda no meio da cena (E.L troca) ela é encerrada: antes o S.cine ficava preso e o jogo congelava.
export function instalarCena(E) {
  const { THREE } = E, S = E.state;
  const SEGURA = .8;   // segundos segurando pra pular
  const css = document.createElement('style');
  css.textContent = `
  .cenaFx{position:absolute;left:0;right:0;height:0;background:#000;z-index:7;pointer-events:none;transition:height .45s ease}
  .cenaFx.cima{top:0}.cenaFx.baixo{bottom:0}
  body.cine .cenaFx{height:11.5%}
  body.cine #toast,body.cine #sub,body.cine #prompt,body.cine #cross,body.cine #obj,body.cine #hkey,body.cine #objFx,body.cine #dogHint,body.cine #tl,body.cine #tr,body.cine #bl,body.cine #saved{opacity:0!important}
  body.cine #touch button,body.cine #touch #stick{opacity:0!important;pointer-events:none}
  .cenaTit{position:absolute;left:0;right:0;top:3.4%;text-align:center;z-index:8;font-family:'VT323',monospace;font-size:clamp(14px,3vmin,24px);letter-spacing:.3em;color:#ffe9a8;opacity:0;transition:opacity .6s;pointer-events:none}
  body.cine .cenaTit.on{opacity:.85}
  /* v1.0: canto de cima à direita, logo abaixo da faixa preta (a caixa de diálogo fica embaixo); só aparece depois do 1º toque/tecla */
  .cenaPula{position:fixed;right:max(2.2%,env(safe-area-inset-right));top:calc(env(safe-area-inset-top,0px) + 11.5vh + 8px);z-index:60;display:flex;align-items:center;gap:10px;
    min-width:48px;min-height:48px;box-sizing:border-box;padding:4px 16px 4px 8px;touch-action:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;-webkit-tap-highlight-color:transparent;
    font-family:'VT323',monospace;font-size:clamp(16px,3vmin,22px);line-height:1;letter-spacing:.1em;color:#ffe9a8;background:rgba(13,10,22,.78);border:2px solid #ffe9a8;border-radius:26px;cursor:pointer;
    opacity:0;visibility:hidden;pointer-events:none;transition:opacity .35s,visibility .35s}
  body.cine .cenaPula.ver{opacity:.9;visibility:visible;pointer-events:auto}
  .cenaPula svg{flex:none;width:34px;height:34px;transform:rotate(-90deg)}
  .cenaPula circle{fill:none;stroke-width:4}
  .cenaPula .fundo{stroke:rgba(255,233,168,.28)} .cenaPula .arco{stroke:#ffe9a8;stroke-dasharray:81.7;stroke-dashoffset:81.7}
  .cenaPula small{display:block;font-size:.62em;opacity:.75;letter-spacing:.08em;margin-top:2px}
  .cenaPula.seg{background:rgba(60,48,18,.9);opacity:1}`;
  document.head.appendChild(css);
  const wrap = document.getElementById('wrap');
  const cima = document.createElement('div'); cima.className = 'cenaFx cima';
  const baixo = document.createElement('div'); baixo.className = 'cenaFx baixo';
  const tit = document.createElement('div'); tit.className = 'cenaTit';
  const pula = document.createElement('button'); pula.type = 'button'; pula.className = 'cenaPula'; pula.setAttribute('aria-label', 'Segure para pular a cena');
  pula.innerHTML = '<svg viewBox="0 0 32 32" aria-hidden="true"><circle class="fundo" cx="16" cy="16" r="13"/><circle class="arco" cx="16" cy="16" r="13"/></svg><span class="txt">PULAR<small></small></span>';
  const arco = pula.querySelector('.arco'), peq = pula.querySelector('small');
  wrap.append(cima, baixo, tit); document.body.appendChild(pula);   // fora do #wrap: nada cobre o botão (nem a camada de toque)

  const cam = { pos: new THREE.Vector3(), alvo: new THREE.Vector3(), de: null, para: null, t: 0, dur: 0, res: null, segue: null, treme: 0 };
  const ease = k => k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
  const v3 = o => new THREE.Vector3(o.x, o.y ?? 1.6, o.z);
  let ativa = null;
  let cur = null;   // a cena que está rodando: { pulou, morta, skipFns, L0 }
  const ouvintes = new Set();
  E.aoCena = fn => { ouvintes.add(fn); return () => ouvintes.delete(fn); };
  const avisa = on => { for (const f of [...ouvintes]) { try { f(on); } catch (e) { console.error('aoCena', e); } } };

  /* ---------- pular segurando ---------- */
  const fontes = new Set();   // quem está segurando agora: 'ponteiro', 'KeyX', 'Backspace', 'pad'
  let t0 = 0, raf = 0, esconde = 0;
  const dica = () => {
    if (E.entrada === 'pad') return 'segure ' + (E.padRotulo ? E.padRotulo('PadVoltar') : 'B');
    if (E.entrada === 'toque' || (E.isTouch && E.entrada !== 'teclado')) return 'segure';
    return 'segure X';
  };
  function mostra() {
    if (!S.cine || !cur) return;
    peq.textContent = dica();
    pula.classList.add('ver'); clearTimeout(esconde);
    esconde = setTimeout(() => { if (fontes.size) mostra(); else pula.classList.remove('ver'); }, 3500);
  }
  E.cenaMostrar = mostra;
  function zera() { fontes.clear(); cancelAnimationFrame(raf); raf = 0; pula.classList.remove('seg'); arco.style.strokeDashoffset = '81.7'; }
  function progresso() {
    const k = fontes.size ? Math.min(1, (performance.now() - t0) / (SEGURA * 1000)) : 0;
    arco.style.strokeDashoffset = String(81.7 * (1 - k));
    if (fontes.size && k >= 1) { zera(); pular(); return; }
    raf = fontes.size ? requestAnimationFrame(progresso) : 0;
  }
  function segurar(on, fonte) {
    if (on) {
      if (!S.cine || !cur || cur.pulou) return;
      mostra();
      if (fontes.has(fonte)) return;
      if (!fontes.size) { t0 = performance.now(); pula.classList.add('seg'); }
      fontes.add(fonte); if (!raf) raf = requestAnimationFrame(progresso);
    } else {
      fontes.delete(fonte);
      if (!fontes.size) zera();
    }
  }
  E.cenaSegurar = segurar;
  function pular() {
    if (!S.cine || !cur || cur.pulou) return;
    cur.pulou = true; cur.skipFns.forEach(f => f()); cur.skipFns.clear();
    E.dlgFechar && E.dlgFechar();
    if (cam.res) { const r = cam.res; cam.res = null; r(); }
    pula.classList.remove('ver', 'seg');
  }
  // toque / mouse no botão: só vale segurando; soltar antes cancela
  pula.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); try { pula.setPointerCapture(e.pointerId); } catch (er) {} segurar(true, 'ponteiro'); });
  for (const ev of ['pointerup', 'pointercancel', 'lostpointercapture']) pula.addEventListener(ev, e => { e.stopPropagation(); segurar(false, 'ponteiro'); });
  pula.addEventListener('click', e => { e.stopPropagation(); e.preventDefault(); });
  pula.addEventListener('contextmenu', e => e.preventDefault());
  pula.addEventListener('touchstart', e => { e.preventDefault(); e.stopPropagation(); }, { passive: false });
  pula.addEventListener('touchend', e => { e.preventDefault(); e.stopPropagation(); }, { passive: false });
  pula.addEventListener('mousedown', e => e.stopPropagation());
  // o primeiro toque/tecla durante a cena mostra o botão (o toque em si continua valendo: avança a fala)
  for (const ev of ['pointerdown', 'touchstart', 'keydown']) addEventListener(ev, () => { if (S.cine) mostra(); }, { capture: true, passive: true });
  // PC: segurar X ou Backspace (soltar cancela)
  addEventListener('keydown', e => {
    if (!S.cine || (e.code !== 'KeyX' && e.code !== 'Backspace')) return;
    e.preventDefault(); e.stopImmediatePropagation(); if (!e.repeat) segurar(true, e.code);
  }, true);
  addEventListener('keyup', e => {
    if (e.code !== 'KeyX' && e.code !== 'Backspace') return;
    if (S.cine) { e.preventDefault(); e.stopImmediatePropagation(); }
    segurar(false, e.code);
  }, true);
  addEventListener('blur', zera);

  /* ---------- a cena ---------- */
  // cada cena tem a sua ctrl e o seu estado (c): uma cena encerrada de fora que ainda esteja rodando em segundo plano fica inerte e não mexe na seguinte
  const novaCtrl = c => ({
    // corta direto pra uma posição
    corta(pos, alvo) { if (c.morta) return; cam.pos.copy(v3(pos)); cam.alvo.copy(v3(alvo)); cam.para = null; cam.segue = null; },
    // vai suave até a posição, olhando pro alvo
    camera(pos, alvo, dur = 1) {
      if (c.morta) return new Promise(() => {});
      cam.segue = null;
      if (c.pulou) { cam.pos.copy(v3(pos)); cam.alvo.copy(v3(alvo)); cam.para = null; return Promise.resolve(); }
      cam.de = { pos: cam.pos.clone(), alvo: cam.alvo.clone() }; cam.para = { pos: v3(pos), alvo: v3(alvo) }; cam.t = 0; cam.dur = Math.max(.01, dur);
      return new Promise(r => { cam.res = r; });
    },
    // acompanha um objeto que anda (função que devolve a posição)
    segue(fn, o = {}) { if (c.morta) return; cam.para = null; cam.segue = { fn, dist: o.dist ?? 4, alt: o.alt ?? 1.8, lado: o.lado ?? 0, olhaY: o.olhaY ?? 1.2, suave: o.suave ?? 3 }; },
    espera: s => c.morta ? new Promise(() => {}) : c.pulou ? Promise.resolve() : new Promise(r => { let ok = false; const fim = () => { if (!ok) { ok = true; r(); } }; E.later(s, fim); c.skipFns.add(fim); }),
    get pulou() { return c.pulou; },
    treme(k = .3) { if (!c.morta) cam.treme = Math.max(cam.treme, k * E.calma()); },
    titulo(t) { if (c.morta) return; tit.textContent = t || ''; tit.classList.toggle('on', !!t); },
    get pos() { return cam.pos; },
  });

  E.cena = async (fn, o = {}) => {
    if (ativa) await ativa;   // uma cena por vez
    let fim;
    ativa = new Promise(r => { fim = r; });
    const c = cur = { pulou: false, morta: false, skipFns: new Set(), L0: E.L, comecou: !!S.started };
    const ctrl = novaCtrl(c);
    S.cine = true; document.body.classList.add('cine');
    zera(); pula.classList.remove('ver'); clearTimeout(esconde);
    E.soltarTeclas && E.soltarTeclas();
    avisa(true);
    cam.pos.copy(E.camera.position); E.camera.getWorldDirection(cam.alvo); cam.alvo.multiplyScalar(4).add(cam.pos);
    ctrl.titulo(o.titulo || '');
    // a fase mudou (ou o jogo voltou pro menu) no meio da cena: encerra, senão o S.cine fica preso (L.events e L._anims da fase velha morreram)
    let aborta, abortou = false; const abortada = new Promise(r => { aborta = r; });
    const vigia = setInterval(() => { if (E.L !== c.L0 || (c.comecou && !S.started)) { abortou = true; aborta(); } }, 100);
    try { await Promise.race([Promise.resolve().then(() => fn(ctrl)), abortada]); } catch (e) { console.error('cena', e); }
    clearInterval(vigia);
    c.morta = true; c.pulou = true;   // o que sobrar da função fica inerte
    if (abortou) { c.skipFns.forEach(f => f()); E.dlgFechar && E.dlgFechar(); }
    // volta pro jogador: um "piscar" de fita e a câmera de sempre
    try { E.post && (E.post.fade.value = .6); } catch (e) {}
    S.cine = false; document.body.classList.remove('cine');
    tit.textContent = ''; tit.classList.remove('on');
    cam.segue = null; cam.para = null; cam.treme = 0; cam.res = null; cam.de = null;
    zera(); pula.classList.remove('ver'); clearTimeout(esconde);
    try { E.later(.05, () => { E.post && (E.post.fade.value = 0); }); } catch (e) { try { E.post && (E.post.fade.value = 0); } catch (er) {} }
    c.skipFns.clear(); cur = null; ativa = null;
    avisa(false);
    fim();
  };
  E.emCena = () => !!S.cine;
  E.cenaPulando = () => !!(S.cine && cur && cur.pulou && !cur.morta);

  const tmp = new THREE.Vector3();
  // chamado pelo main.js a cada quadro, depois da fase: é ele quem manda na câmera durante a cena
  E.cenaTick = dt => {
    if (!S.cine) return;
    if (cur && cur.pulou && !cur.morta) {
      if (E.dlgAberto && E.dlgAberto()) E.dlgFechar();   // fala aberta por uma cena que está sendo pulada
      // pulando: o relógio da fase corre mais rápido pras animações e os E.later que a cena deixou pendentes terminarem logo (nada se perde)
      const L = E.L; if (L) { L.t += dt * 5; for (let i = 0; i < 5 && L._anims; i++) L._anims = L._anims.filter(f => { try { return f(dt) !== false; } catch (e) { return false; } }); }
    }
    if (cam.para) {
      cam.t += dt; const k = ease(Math.min(1, cam.t / cam.dur));
      cam.pos.lerpVectors(cam.de.pos, cam.para.pos, k); cam.alvo.lerpVectors(cam.de.alvo, cam.para.alvo, k);
      if (cam.t >= cam.dur) { const r = cam.res; cam.res = null; cam.de = null; const p = cam.para; cam.para = null; cam.pos.copy(p.pos); cam.alvo.copy(p.alvo); r && r(); }
    } else if (cam.segue) {
      const s = cam.segue, q = s.fn(); if (q) {
        tmp.set(q.x, q.y || 0, q.z);
        const dx = cam.pos.x - tmp.x, dz = cam.pos.z - tmp.z, l = Math.hypot(dx, dz) || 1;
        const quer = new THREE.Vector3(tmp.x + dx / l * s.dist, tmp.y + s.alt, tmp.z + dz / l * s.dist);
        cam.pos.lerp(quer, Math.min(1, dt * s.suave)); cam.alvo.lerp(tmp.clone().setY(tmp.y + s.olhaY), Math.min(1, dt * s.suave * 2));
      }
    }
    E.camera.position.copy(cam.pos);
    if (cam.treme > 0) { cam.treme = Math.max(0, cam.treme - dt * .8); E.camera.position.x += (Math.random() - .5) * cam.treme * .3; E.camera.position.y += (Math.random() - .5) * cam.treme * .3; }
    E.camera.lookAt(cam.alvo);
    // o seu boneco aparece na cena (em 1ª pessoa ele não existe; aqui a câmera está fora de você)
    const av = E.avatarMesh && E.avatarMesh();
    if (av) { const p = E.player.pos; av.visible = true; av.position.set(p.x, E.ground(p.x, p.z) + .8, p.z); av.rotation.set(0, Math.atan2(E.camera.position.x - p.x, E.camera.position.z - p.z), 0); av.scale.set(1, 1, 1); }
  };
}
