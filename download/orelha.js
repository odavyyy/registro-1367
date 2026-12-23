// O Cachorro Orelha "de bolso" (v2.18): no passeio com amigos (Clubex › Arquivo), o Orelha vai junto em qualquer fase.
// No centro de Naviraí ele já existe de verdade (centro.js, com o TED, o patinete e as marchas): lá o passeio usa o de lá.
// Aqui é o mesmo jeito de usar: [C] chama, [E] nele monta, [1] [2] [3] marchas, [E] sem mirar em nada desce.
// Montado, os outros jogadores te veem em cima dele (net.js manda "mo" junto da posição).
export function criaOrelha(E, L, o = {}) {
  const { THREE } = E, S = E.state;
  const MARCHAS = [3.4, 6, 9.5];
  const cao = E.add(E.club('orelha', .95)); cao.visible = false;
  const C = { modo: 'longe', t: 0, montado: false, marcha: 1, alvo: new THREE.Vector3(), camAntes: undefined, base: null };
  const anda = (x, z) => !E.blocked(x, z);
  const latido = () => { E.tone(520, .12, .06, 'square'); E.tone(420, .14, .06, 'square', null, .14); };
  // aparece logo atrás de você (ou do lado, se atrás tiver parede)
  function chama() {
    if (C.montado) return; E.gesto && E.gesto('chama', .9);
    const p = E.player.pos, yaw = E.player.yaw, fx = -Math.sin(yaw), fz = -Math.cos(yaw);
    for (const [a, r] of [[0, 1.6], [.7, 1.6], [-.7, 1.6], [1.57, 1.3], [-1.57, 1.3], [0, .9]]) {
      const bx = -fx * Math.cos(a) + fz * Math.sin(a), bz = -fx * Math.sin(a) - fz * Math.cos(a), x = p.x + bx * r, z = p.z + bz * r;
      if (anda(x, z)) { cao.position.set(x, E.ground(x, z), z); cao.visible = true; C.modo = 'parado'; C.t = 5; latido(); E.say('(Você assobia. O Orelha chegou correndo, tá logo atrás de você.)', 3); return; }
    }
    cao.position.set(p.x, E.ground(p.x, p.z), p.z); cao.visible = true; C.modo = 'parado'; C.t = 4; latido();
  }
  function monta() {
    if (C.montado || !cao.visible) return;
    C.montado = true; C.base = L.speed; cao.visible = false; L.montada = cao;
    // v2.19: montar NÃO troca mais a câmera sozinho: quem joga em 1ª pessoa continua em 1ª (a nuca do cachorro aparece na tela)
    L.montaria = { kind: 'orelha', obj: cao }; E.conquista && E.conquista('orelha');
    E.say('ORELHA: Au!', 2, 'npc'); latido(); hud.style.display = 'block';
    E.toast('Montado no Orelha<small>' + (E.isTouch ? 'MARCHA troca a velocidade · ✋ sem mirar em nada desce' : '[1] [2] [3] marchas · [E] sem mirar em nada desce') + '</small>');
    o.aoMontar && o.aoMontar(true);
  }
  function desce() {
    if (!C.montado) return;
    C.montado = false; L.montaria = null; L.desceuDe = cao; hud.style.display = 'none';
    if (C.base !== null) L.speed = C.base;
    const p = E.player.pos; cao.position.set(p.x + Math.sin(E.player.yaw) * .9, E.ground(p.x, p.z), p.z + Math.cos(E.player.yaw) * .9); if (!anda(cao.position.x, cao.position.z)) cao.position.set(p.x, 0, p.z);
    cao.visible = true; cao.scale.setScalar(1); C.modo = 'livre'; C.t = 1.5;
    if (C.camAntes === 0 && E.OPT.cam === 1) E.OPT.cam = 0; C.camAntes = undefined;
    o.aoMontar && o.aoMontar(false);
  }
  E.interact(E.hitbox(1, 1.1, 1, 0, .55, 0, cao), { mp: true, label: () => C.montado || !cao.visible || S.dlg ? '' : '[E] Montar no Orelha', act: () => monta() });
  // HUD simples em 1ª pessoa (a nuca e as orelhas), atrás das legendas
  const hud = document.createElement('div');
  hud.style.cssText = "position:absolute;left:50%;bottom:0;transform:translateX(-50%);animation:sobeMont .45s ease-out;width:calc(var(--u,1vw)*40);height:16%;pointer-events:none;display:none;z-index:1;background:radial-gradient(ellipse at 50% 120%,#7a4a28 0 45%,transparent 46%),radial-gradient(ellipse at 22% 70%,#5a3418 0 22%,transparent 23%),radial-gradient(ellipse at 78% 70%,#5a3418 0 22%,transparent 23%)";
  E.$('wrap').appendChild(hud);
  L.montado = () => C.montado ? 'orelha' : null; L.marchaMont = () => C.marcha;
  const marcaEl = document.createElement('div'); marcaEl.style.cssText = "position:absolute;left:max(2.4%,env(safe-area-inset-left));bottom:max(3%,env(safe-area-inset-bottom));font-family:'VT323',monospace;font-size:2.8vmin;color:#ffd23a;text-shadow:1px 1px 0 #000;z-index:4;pointer-events:none;display:none"; E.$('wrap').appendChild(marcaEl);
  return {
    chama, monta, desce, obj: cao,
    marcha(n) { if (!C.montado) return; C.marcha = Math.max(0, Math.min(2, n)); latido(); },
    montado: () => C.montado,
    tick(dt) {
      marcaEl.style.display = C.montado ? 'block' : 'none'; if (C.montado) marcaEl.textContent = `🐕 MARCHA ${C.marcha + 1}`;
      hud.style.visibility = E.third && E.third() ? 'hidden' : 'visible';
      if (C.montado) { L.speed = MARCHAS[C.marcha]; L.montaria = E.third && E.third() ? { kind: 'orelha', obj: cao } : null; cao.visible = !!L.montaria && !!(E.avatarPlano && E.avatarPlano()); return; }   // em 3ª pessoa: o cachorro 3D com o boneco 3D, a figurinha com quem é figurinha (avatar-mundo.js)
      if (!cao.visible) return;
      const p = E.player.pos, d = Math.hypot(cao.position.x - p.x, cao.position.z - p.z);
      C.t -= dt;
      let alvo = null, vel = 2;
      if (C.modo === 'parado') { if (C.t <= 0) C.modo = 'livre'; }
      else if (d > 12) { alvo = p; vel = 5; }
      else if (C.t <= 0) { C.t = 3 + Math.random() * 4; const a = Math.random() * 6.28, r = 2 + Math.random() * 3; C.alvo.set(p.x + Math.sin(a) * r, 0, p.z + Math.cos(a) * r); }
      else alvo = C.alvo;
      if (alvo) { const dx = alvo.x - cao.position.x, dz = alvo.z - cao.position.z, l = Math.hypot(dx, dz); if (l > .3) { const nx = cao.position.x + dx / l * vel * dt, nz = cao.position.z + dz / l * vel * dt; if (anda(nx, nz)) cao.position.set(nx, E.ground(nx, nz) + Math.abs(Math.sin(L.t * 12)) * .06, nz); else C.t = 0; } }
      if (d > 30) { cao.visible = false; }   // ficou muito pra trás (outra sala): chame de novo
    },
    sai() { hud.remove(); marcaEl.remove(); if (C.montado) desce(); },
  };
}
