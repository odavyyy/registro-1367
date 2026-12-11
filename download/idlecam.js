// CÂMERA DE CINEMA (v2.20) · se você fica parado um tempo, a câmera sai de você e faz takes em volta: órbita, aproximação,
// guindaste e panorâmicas do cenário, com faixas de cinema e sem HUD. Qualquer tecla, clique, toque ou movimento do mouse
// devolve a câmera na hora (com uma voltinha suave). Só roda quando nada está acontecendo (sem diálogo, cutscene, menu, perigo)
// e nunca no Clubex online. Dá pra desligar em Opções.
export function instalarIdleCam(E, { state: S, player, camera, OPT, post }) {
  const T = E.THREE;
  const ESPERA = 14;                       // segundos parado até a câmera começar
  let parado = 0, ativo = false, w = 0, shot = null, shotT = 0, ultimoTipo = '', corte = 0;
  let ult = null;
  let shotMin = 99;
  const ease = u => u * u * (3 - 2 * u);
  const ray = new T.Raycaster(), head = new T.Vector3(), dir = new T.Vector3(), alvo = new T.Vector3();
  const realPos = new T.Vector3(), realQ = new T.Quaternion(), shotPos = new T.Vector3(), shotQ = new T.Quaternion();

  const css = document.createElement('style');
  css.textContent = `body.idleCam .cenaPula,body.idleCam .cenaTit{display:none!important}
    body.idleCam #toast,body.idleCam #say{opacity:0!important}
    body.idleCam .cenaFx{transition:height 1.2s ease}`;
  document.head.appendChild(css);
  // o "mergulho" entre takes é um preto (o fade do jogo é branco, de transição de fase)
  const dip = document.createElement('div'); dip.style.cssText = 'position:absolute;inset:0;background:#000;opacity:0;pointer-events:none;z-index:3';
  (document.getElementById('wrap') || document.body).appendChild(dip);

  const mexeu = () => { parado = 0; };
  for (const ev of ['keydown', 'mousedown', 'pointerdown', 'touchstart', 'wheel']) addEventListener(ev, mexeu, { passive: true, capture: true });
  addEventListener('mousemove', e => { if (Math.abs(e.movementX || 0) + Math.abs(e.movementY || 0) > 2) mexeu(); }, { passive: true, capture: true });
  addEventListener('blur', mexeu);

  // só entra em cena quando o jogo está realmente "sem fazer nada"
  const pode = () => {
    const L = E.L;
    if (!L || OPT.idleCam === false) return false;
    if (!S.started || S.paused || S.ended || S.dead || S.cine || S.trans || S.noteOpen || S.dlg || S.choosing || S.exerc || S.painting || S.clubex || S.foto) return false;
    if (L.noIdle || (L.glitch || 0) > .05 || (L.pull || 0) > 0 || L.vert) return false;
    if (document.body.classList.contains('menuAberto') || document.querySelector('.overlay:not(.hidden)')) return false;
    return true;
  };

  const chao = () => E.L.vert ? E.L.vert.y : E.ground(player.pos.x, player.pos.z);
  // distância livre (até uma parede) numa direção horizontal, a partir da cabeça
  const livre = (ang, max) => {
    dir.set(Math.sin(ang), 0, Math.cos(ang)); ray.set(head, dir); ray.far = max;
    const h = ray.intersectObjects(E.L.occluders, false)[0]; return h ? h.distance : max;
  };

  // sorteia um take e só aceita se a câmera tem espaço o caminho todo (senão tenta outro; em sala pequena cai no panorâmico)
  function novoShot() {
    for (let t = 0; t < 8; t++) { sorteia(t >= 6); if (!shot.apertado) return; }
  }
  function sorteia(forcaCenario) {
    const tipos = ['orbita', 'dolly', 'guindaste', 'cenario', 'ombro', 'cenario'].filter(t => t !== ultimoTipo);
    const tipo = forcaCenario ? 'cenario' : tipos[(Math.random() * tipos.length) | 0]; ultimoTipo = tipo;
    const by = chao(); head.set(player.pos.x, by + 1.05, player.pos.z);
    const sinal = Math.random() < .5 ? 1 : -1, a0 = Math.random() * Math.PI * 2, f = player.yaw;
    const S0 = { tipo, dur: 7 + Math.random() * 3, sinal, a0, by, fov: 58, avatar: 2, r: 4, h0: 1.4, h1: 1.8 };
    if (tipo === 'orbita') { S0.r = 3.4 + Math.random() * 2; S0.h0 = 1 + Math.random() * .7; S0.h1 = S0.h0 + .5 + Math.random() * .9; S0.sweep = 1.1 + Math.random() * .6; }
    if (tipo === 'dolly') { const dentro = Math.random() < .5; S0.r0 = dentro ? 7 : 3; S0.r1 = dentro ? 3 : 7; S0.h0 = S0.h1 = 1.3 + Math.random() * .5; S0.fov = 54; }
    if (tipo === 'guindaste') { S0.r = 4.6; S0.h0 = .35; S0.h1 = 3.6; S0.fov = 60; }
    if (tipo === 'cenario') {
      // olha pro lado com mais espaço livre (a câmera "mostra o cenário") e vai varrendo devagar
      let best = f, bd = -1; for (let k = 0; k < 8; k++) { const a = f + k * Math.PI / 4, d = livre(a, 30); if (d > bd) { bd = d; best = a; } }
      S0.yaw0 = best - sinal * .6; S0.sweep = 1.2; S0.fov = 50; S0.avatar = 0; S0.altura = 1.5 + Math.random() * 1.2;
    }
    if (tipo === 'ombro') { S0.fov = 56; S0.avatar = 1; S0.sweep = .7; }
    shot = S0; shotT = 0;
    if (tipo !== 'cenario') for (const u of [0, .35, .7, 1]) { pose(u); if (shotMin < 2.3) { S0.apertado = true; break; } }
  }

  // pose do shot no instante u (0..1): preenche shotPos e alvo
  function pose(u) {
    const s = shot, e = ease(u), by = s.by, p = player.pos;
    head.set(p.x, by + 1.05, p.z);
    alvo.copy(head);
    if (s.tipo === 'orbita' || s.tipo === 'dolly' || s.tipo === 'guindaste') {
      const ang = s.tipo === 'orbita' ? s.a0 + s.sinal * s.sweep * e : s.a0 + s.sinal * .35 * e;
      const r = s.tipo === 'dolly' ? s.r0 + (s.r1 - s.r0) * e : s.r;
      const h = s.h0 + (s.h1 - s.h0) * e;
      shotPos.set(p.x + Math.sin(ang) * r, by + h, p.z + Math.cos(ang) * r);
    } else if (s.tipo === 'cenario') {
      const yaw = s.yaw0 + s.sinal * s.sweep * e;
      shotPos.set(p.x - Math.sin(yaw) * .35, by + s.altura, p.z - Math.cos(yaw) * .35);
      alvo.set(p.x + Math.sin(yaw) * 20, by + s.altura * .9 + e * .3, p.z + Math.cos(yaw) * 20);   // yaw=0 olha pro +z
    } else {   // ombro: atrás de você, um pouco de lado, olhando pra frente
      const fx = -Math.sin(player.yaw), fz = -Math.cos(player.yaw), rx = -fz, rz = fx;
      const lado = .55 + .3 * e;
      shotPos.set(p.x - fx * 1.6 + rx * lado * s.sinal, by + 1.7, p.z - fz * 1.6 + rz * lado * s.sinal);
      alvo.set(p.x + fx * 14 + rx * s.sinal * s.sweep * (e - .5) * 8, by + 1.3, p.z + fz * 14 + rz * s.sinal * s.sweep * (e - .5) * 8);
    }
    // a câmera não atravessa parede nem entra no chão
    dir.copy(shotPos).sub(head); const d = dir.length(); shotMin = d;
    if (d > .01) { dir.divideScalar(d); ray.set(head, dir); ray.far = d + .3; const h = ray.intersectObjects(E.L.occluders, false)[0]; if (h && h.distance < d + .3) { shotPos.copy(head).addScaledVector(dir, Math.max(.5, h.distance - .35)); shotMin = Math.min(shotMin, h.distance); } }
    shotPos.y = Math.max(shotPos.y, by + .25);
    // teto baixo (casas): a câmera fica abaixo dele
    dir.set(0, 1, 0); ray.set(shotPos, dir); ray.far = 6; const teto = ray.intersectObjects(E.L.occluders, false)[0];
    if (teto && teto.distance < 2.5) shotPos.y = Math.max(by + .3, Math.min(shotPos.y, shotPos.y + teto.distance - .4));
  }

  function limpa() {
    document.body.classList.remove('idleCam', 'cine');
    E.idleAvatar = 0;
    dip.style.opacity = 0;
  }
  function acabaJa() { if (!ativo && w === 0) return; ativo = false; w = 0; shot = null; parado = 0; limpa(); }
  E.idleFimJa = acabaJa;

  function tick(dt) {
    const ok = pode(), p = player.pos;
    if (ult && Math.hypot(p.x - ult.x, p.z - ult.z) > .004) parado = 0;   // andou (ou foi empurrado)
    ult = { x: p.x, z: p.z };
    if (!ok) { parado = 0; if (w > 0 || ativo) acabaJa(); return; }
    parado += dt;
    if (!ativo && parado >= ESPERA) { ativo = true; novoShot(); corte = 0; }
    if (ativo && parado < .5) ativo = false;   // mexeu: a câmera volta (suave)
    w += ((ativo ? 1 : 0) - w) * Math.min(1, dt * (ativo ? 1.4 : 7));
    if (!ativo && w < .02) { w = 0; shot = null; limpa(); return; }
    if (!shot) return;

    // guarda a pose normal do jogo e mistura com a do shot
    realPos.copy(camera.position); realQ.copy(camera.quaternion);
    shotT += dt;
    if (ativo && shotT > shot.dur) { novoShot(); }
    pose(Math.min(1, shotT / shot.dur));
    camera.position.copy(shotPos); camera.lookAt(alvo); shotQ.copy(camera.quaternion);
    camera.position.lerpVectors(realPos, shotPos, w); camera.quaternion.slerpQuaternions(realQ, shotQ, w);
    const fov = camera.fov + (shot.fov - camera.fov) * w; if (Math.abs(fov - camera.fov) > .05) { camera.fov = fov; camera.updateProjectionMatrix(); }

    // faixas de cinema + HUD escondido (reaproveita o visual das cutscenes)
    document.body.classList.add('cine', 'idleCam');
    // corte com "mergulho" rápido no preto entre um take e outro
    const resta = shot.dur - shotT; let fade = 0;
    if (ativo && resta < .35) fade = 1 - resta / .35; else if (ativo && shotT < .35 && shotT > 0 && w > .95) fade = 1 - shotT / .35;
    dip.style.opacity = fade * .95;

    // o boneco aparece nos takes em que ele está em quadro (de frente ou de costas, conforme o lado da câmera)
    if (shot.avatar && (ativo || w > .3)) {
      const fx = -Math.sin(player.yaw), fz = -Math.cos(player.yaw);
      const atras = (camera.position.x - p.x) * fx + (camera.position.z - p.z) * fz < 0;
      E.idleAvatar = shot.avatar === 1 ? 1 : atras ? 1 : 2;
      const av = E.avatarObj && E.avatarObj(); if (av) av.rotation.y = Math.atan2(camera.position.x - p.x, camera.position.z - p.z);
    } else E.idleAvatar = 0;
    for (const b of E.L.billboards) b.rotation.y = Math.atan2(camera.position.x - b.position.x, camera.position.z - b.position.z);
  }
  E.idleCam = { tick, ativo: () => ativo || w > 0, forca: () => { parado = ESPERA; }, espera: ESPERA, proximo: (t) => { if (!ativo) return; if (t) ultimoTipo = ''; novoShot(); if (t) { shot.tipo === t || Object.assign(shot, {}); } }, debugTipo: () => shot && shot.tipo };
}
