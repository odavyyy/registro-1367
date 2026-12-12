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
export function instalarCena(E) {
  const { THREE } = E, S = E.state;
  const css = document.createElement('style');
  css.textContent = `
  .cenaFx{position:absolute;left:0;right:0;height:0;background:#000;z-index:7;pointer-events:none;transition:height .45s ease}
  .cenaFx.cima{top:0}.cenaFx.baixo{bottom:0}
  body.cine .cenaFx{height:11.5%}
  body.cine #toast,body.cine #sub,body.cine #prompt,body.cine #cross,body.cine #obj,body.cine #hkey,body.cine #objFx,body.cine #dogHint,body.cine #tl,body.cine #tr,body.cine #bl,body.cine #saved{opacity:0!important}
  body.cine #touch button,body.cine #touch #stick{opacity:0!important;pointer-events:none}
  .cenaTit{position:absolute;left:0;right:0;top:3.4%;text-align:center;z-index:8;font-family:'VT323',monospace;font-size:clamp(14px,3vmin,24px);letter-spacing:.3em;color:#ffe9a8;opacity:0;transition:opacity .6s;pointer-events:none}
  body.cine .cenaTit.on{opacity:.85}
  .cenaPula{position:fixed;right:max(2.2%,env(safe-area-inset-right));bottom:max(3%,env(safe-area-inset-bottom));z-index:60;display:none;touch-action:manipulation;font-family:'VT323',monospace;font-size:clamp(14px,3vmin,24px);letter-spacing:.14em;color:#ffe9a8;background:rgba(13,10,22,.78);border:2px solid #ffe9a8;padding:.15em .7em;cursor:pointer;opacity:.82}
  body.touch .cenaPula .cenaTecla{display:none}
  body.touch .cenaPula{font-size:22px;padding:.45em 1.1em;min-width:96px;min-height:46px}   /* v2.21: no celular o #touch (z 20) cobria o botão; agora ele fica por cima de tudo e é grande */
  body.cine .cenaPula{display:block}.cenaPula:hover{opacity:1;background:#ffe9a8;color:#0d0a16}`;
  document.head.appendChild(css);
  const wrap = document.getElementById('wrap');
  const cima = document.createElement('div'); cima.className = 'cenaFx cima';
  const baixo = document.createElement('div'); baixo.className = 'cenaFx baixo';
  const tit = document.createElement('div'); tit.className = 'cenaTit';
  const pula = document.createElement('button'); pula.type = 'button'; pula.className = 'cenaPula'; pula.innerHTML = 'PULAR ▶<small class="cenaTecla"> [X]</small>';   // no PC o botão mostra a tecla
  wrap.append(cima, baixo, tit); document.body.appendChild(pula);   // fora do #wrap: nada cobre o botão (nem a camada de toque)
  let pulou = false;   // o jogador pediu pra pular: esperas e câmeras terminam na hora e as falas fecham sozinhas
  const skipFns = new Set();   // esperas pendentes que o "pular" libera
  const pular = () => { if (!S.cine || pulou) return; pulou = true; skipFns.forEach(f => f()); skipFns.clear(); E.dlgFechar && E.dlgFechar(); if (cam.res) { const r = cam.res; cam.res = null; r(); } };
  pula.addEventListener('click', e => { e.stopPropagation(); pular(); });
  pula.addEventListener('touchstart', e => { e.preventDefault(); e.stopPropagation(); pular(); }, { passive: false });
  pula.addEventListener('touchend', e => { e.preventDefault(); e.stopPropagation(); }, { passive: false });
  pula.addEventListener('pointerdown', e => e.stopPropagation());
  // PC: X ou Backspace (ou o botão PULAR com o mouse)
  addEventListener('keydown', e => { if (S.cine && (e.code === 'KeyX' || e.code === 'Backspace')) { e.preventDefault(); e.stopImmediatePropagation(); pular(); } }, true);

  const cam = { pos: new THREE.Vector3(), alvo: new THREE.Vector3(), de: null, para: null, t: 0, dur: 0, res: null, segue: null, treme: 0 };
  const ease = k => k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
  const v3 = o => new THREE.Vector3(o.x, o.y ?? 1.6, o.z);
  let ativa = null;

  const ctrl = {
    // corta direto pra uma posição
    corta(pos, alvo) { cam.pos.copy(v3(pos)); cam.alvo.copy(v3(alvo)); cam.para = null; cam.segue = null; },
    // vai suave até a posição, olhando pro alvo
    camera(pos, alvo, dur = 1) {
      cam.segue = null;
      if (pulou) { cam.pos.copy(v3(pos)); cam.alvo.copy(v3(alvo)); cam.para = null; return Promise.resolve(); }
      cam.de = { pos: cam.pos.clone(), alvo: cam.alvo.clone() }; cam.para = { pos: v3(pos), alvo: v3(alvo) }; cam.t = 0; cam.dur = Math.max(.01, dur);
      return new Promise(r => { cam.res = r; });
    },
    // acompanha um objeto que anda (função que devolve a posição)
    segue(fn, o = {}) { cam.para = null; cam.segue = { fn, dist: o.dist ?? 4, alt: o.alt ?? 1.8, lado: o.lado ?? 0, olhaY: o.olhaY ?? 1.2, suave: o.suave ?? 3 }; },
    espera: s => pulou ? Promise.resolve() : new Promise(r => { let ok = false; const fim = () => { if (!ok) { ok = true; r(); } }; E.later(s, fim); skipFns.add(fim); }),
    get pulou() { return pulou; },
    treme(k = .3) { cam.treme = Math.max(cam.treme, k); },
    titulo(t) { tit.textContent = t || ''; tit.classList.toggle('on', !!t); },
    get pos() { return cam.pos; },
  };

  E.cena = async (fn, o = {}) => {
    if (ativa) await ativa;   // uma cena por vez
    let fim;
    ativa = new Promise(r => { fim = r; });
    pulou = false; skipFns.clear();
    S.cine = true; document.body.classList.add('cine');
    E.soltarTeclas && E.soltarTeclas();
    cam.pos.copy(E.camera.position); E.camera.getWorldDirection(cam.alvo); cam.alvo.multiplyScalar(4).add(cam.pos);
    ctrl.titulo(o.titulo || '');
    try { await fn(ctrl); } catch (e) { console.error('cena', e); }
    // volta pro jogador: um "piscar" de fita e a câmera de sempre
    E.post && (E.post.fade.value = .6);
    S.cine = false; document.body.classList.remove('cine'); ctrl.titulo('');
    cam.segue = null; cam.para = null; cam.treme = 0;
    E.later(.05, () => { E.post && (E.post.fade.value = 0); });
    pulou = false; skipFns.clear(); ativa = null; fim();
  };
  E.emCena = () => !!S.cine;

  const tmp = new THREE.Vector3();
  // chamado pelo main.js a cada quadro, depois da fase: é ele quem manda na câmera durante a cena
  E.cenaTick = dt => {
    if (!S.cine) return;
    if (pulou && E.dlgAberto && E.dlgAberto()) E.dlgFechar();   // fala aberta por uma cena que está sendo pulada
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
