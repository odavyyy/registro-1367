// PULO E PLATAFORMAS (v1.5.0): física vertical pra qualquer fase da campanha (o parkour do Clubex tem a dele, ligada ao multiplayer).
//   const V = criaVertical(E, L, { base: (x, z) => bool, aoCair(), quedaMax });
//   V.plat({ k: 'c', x, z, r, top, th, mesh, mola, cai, mov, liso }) ou { k: 'b', w, d, ry }
//     mola: velocidade pra cima ao pisar · cai: segundos até desabar (volta sozinha) · mov: { x, y, z, per, ph } vai e volta
//   V.liga(true) quando o jogador entra na área · V.tick(dt) no L.update · V.walk(x, z) no L.walkable · V.sai() no L.exit
// Pular: Espaço, A no controle (gamepad.js pergunta L.podePular) ou o botão PULAR no celular.
const G = 20, PULO = 7.6, DEGRAU = .62, CORPO = 1.7, RAIO = .24;

export function criaVertical(E, L, o = {}) {
  const S = E.state, PL = [], v = { y: 0, vy: 0, g: true, on: null, ar: 0 };
  let ativo = false, pediu = 0;
  const local = (p, x, z) => { const dx = x - p.x, dz = z - p.z; if (!p.ry) return [dx, dz]; const c = Math.cos(p.ry), s = Math.sin(p.ry); return [dx * c - dz * s, dx * s + dz * c]; };
  const dentro = (p, x, z, f = 0) => { const [a, b] = local(p, x, z); return p.k === 'c' ? Math.hypot(a, b) <= p.r + f : Math.abs(a) <= p.w / 2 + f && Math.abs(b) <= p.d / 2 + f; };
  function plat(p) {
    p.th = p.th ?? .4; p.x0 = p.x; p.y0 = p.top; p.z0 = p.z; p.dx = p.dy = p.dz = 0; p.ativa = true; p.pisou = -1; p.fora = 0; p.amassa = 0;
    if (p.mesh) p.my = p.mesh.position.y - p.top;
    PL.push(p); return p;
  }
  // a beirada perdoa um pouco: o pé inteiro não precisa estar em cima
  function suporte(x, z, y) { let best = -1e9, q = null; for (const p of PL) { if (!p.ativa || p.top > y + DEGRAU || p.top <= best) continue; if (dentro(p, x, z, .16)) { best = p.top; q = p; } } return { top: best, p: q }; }
  const bate = (x, z) => { const a = E.player.pos; for (const p of PL) { if (!p.ativa || p.liso || p.top <= v.y + DEGRAU || p.top - p.th >= v.y + CORPO) continue; if (dentro(p, x, z, RAIO) && !dentro(p, a.x, a.z, RAIO - .02)) return true; } return false; };
  const pular = () => { pediu = .16; };
  const tecla = e => { if (e.code === 'Space' && ativo && S.started && !S.paused) { e.preventDefault(); if (!e.repeat) pular(); } };
  addEventListener('keydown', tecla);
  /* celular: botão próprio, logo acima do botão da mão */
  let bt = null;
  if (E.isTouch) {
    bt = document.createElement('button'); bt.id = 'bPulo'; bt.textContent = window.I18N ? I18N.T('PULAR') : 'PULAR';
    bt.style.cssText = "position:absolute;z-index:22;width:78px;height:78px;border-radius:50%;font:20px 'VT323',monospace;color:#ffe9a8;background:rgba(22,18,36,.78);border:2px solid #7affd8;display:none;touch-action:none;pointer-events:auto";
    bt.addEventListener('touchstart', e => { e.preventDefault(); e.stopPropagation(); pular(); }, { passive: false }); E.$('touch').appendChild(bt);
  }
  const arruma = () => { if (!bt || !ativo) return; const a = document.getElementById('bAct'), r = a && a.getBoundingClientRect(); const x = r && r.width > 20 ? r.left + r.width / 2 - 39 : innerWidth - 110, y = r && r.width > 20 ? r.top - 90 : innerHeight - 200; bt.style.left = Math.max(4, Math.min(innerWidth - 84, x)) + 'px'; bt.style.top = Math.max(50, y) + 'px'; };
  addEventListener('resize', arruma);

  const V = {
    v, PL, plat, suporte, dentro, pular, get ativo() { return ativo; },
    liga(on) { ativo = on; L.vert = on ? v : null; if (bt) { bt.style.display = on ? '' : 'none'; arruma(); } if (!on) { v.y = 0; v.vy = 0; v.g = true; } },
    poe(x, y, z, yaw) { E.player.pos.set(x, 0, z); v.y = y; v.vy = 0; v.g = true; v.on = null; if (yaw !== undefined) E.player.yaw = yaw; E.player.pitch = 0; E.player.camY = y + L.eye; },
    walk: (x, z) => (o.base ? o.base(x, z) : true) && !bate(x, z),
    zera() { for (const p of PL) { p.pisou = -1; p.fora = 0; p.ativa = true; if (p.mesh) p.mesh.visible = true; } },
    tick(dt, t = L.t) {
      for (const p of PL) {
        const nx = p.mov ? p.x0 + (p.mov.x || 0) * Math.sin((t / p.mov.per + (p.mov.ph || 0)) * 6.2832) : p.x0, nz = p.mov ? p.z0 + (p.mov.z || 0) * Math.sin((t / p.mov.per + (p.mov.ph || 0)) * 6.2832) : p.z0;
        const ny = p.mov ? p.y0 + (p.mov.y || 0) * Math.sin((t / p.mov.per + (p.mov.ph || 0)) * 6.2832) : p.y0;
        p.dx = nx - p.x; p.dz = nz - p.z; p.dy = ny - p.top; p.x = nx; p.z = nz; p.top = ny;
        let ty = 0, tx = 0;
        if (p.cai) {
          if (p.pisou >= 0) { p.pisou += dt; tx = Math.sin(t * 60) * .04 * Math.min(1, p.pisou / p.cai); if (p.pisou > p.cai) { p.pisou = -1; p.fora = 1e-3; p.ativa = false; E.noiseHit(.35, .16, 420); } }
          if (p.fora > 0) { p.fora += dt; ty = -9 * p.fora * p.fora; if (p.mesh) p.mesh.visible = p.fora < 1; if (p.fora > 2.6) { p.fora = 0; p.ativa = true; if (p.mesh) p.mesh.visible = true; ty = 0; } }
        }
        if (p.amassa > 0) p.amassa = Math.max(0, p.amassa - dt * 3);
        if (p.mesh) { p.mesh.position.set(p.x + tx, p.top + p.my + ty, p.z); if (p.mola) { const k = p.amassa; p.mesh.scale.set(1 + k * .18, 1 - k * .45, 1 + k * .18); } }
      }
      if (!ativo) return;
      const pos = E.player.pos;
      if (v.on && v.g && v.on.ativa) { pos.x += v.on.dx; pos.z += v.on.dz; v.y += v.on.dy; }
      pediu -= dt; v.ar = v.g ? 0 : v.ar + dt;
      if (pediu > 0 && (v.g || (v.ar < .13 && v.vy <= 0)) && !S.dlg && !S.cine && !S.dead) { v.vy = PULO; v.g = false; v.ar = 1; v.on = null; pediu = 0; E.noiseHit(.08, .06, 900, null, 'bandpass'); E.tone(190, .1, .03, 'triangle', null, 0, 0, 320); }
      const s = suporte(pos.x, pos.z, v.y);
      if (v.g && s.top < v.y - .06) { v.g = false; v.ar = 0; v.vy = 0; }
      if (!v.g) {
        const antes = v.y; v.vy = Math.max(-24, v.vy - G * dt); v.y += v.vy * dt;
        if (v.vy > 0) for (const p of PL) { const b = p.top - p.th; if (p.ativa && !p.liso && b > antes + CORPO - .05 && v.y + CORPO >= b && dentro(p, pos.x, pos.z)) { v.y = b - CORPO; v.vy = 0; break; } }
        const c = v.vy <= 0 ? suporte(pos.x, pos.z, antes) : s;   // queda rápida não atravessa plataforma fina: confere de onde veio
        if (v.vy <= 0 && c.top > -1e8 && v.y <= c.top) pousa(c, antes);
      } else { if (s.top > -1e8) v.y = s.top; if (v.on !== s.p) { v.on = s.p; pisa(s.p); } }
      if (o.quedaMax !== undefined && v.y < (typeof o.quedaMax === 'function' ? o.quedaMax() : o.quedaMax)) o.aoCair && o.aoCair();
    },
    sai() { removeEventListener('keydown', tecla); removeEventListener('resize', arruma); if (bt) bt.remove(); L.vert = null; },
  };
  function pisa(p) {
    if (!p) return; v.ult = p;
    if (p.cai && p.pisou < 0 && !p.fora) { p.pisou = 0; E.sfx.creak && E.sfx.creak(); }
    if (p.mola) { v.vy = p.mola; v.g = false; v.ar = 1; v.on = null; p.amassa = 1; E.tone(160, .35, .08, 'sine', null, 0, 0, 640); E.noiseHit(.12, .08, 700, null, 'lowpass'); E.vibra && E.vibra(.25, 90); }
    p.aoPisar && p.aoPisar(p);
  }
  function pousa(c) { const forte = v.vy < -9; v.y = c.top; v.g = true; v.vy = 0; v.on = c.p; if (!c.p.mola) E.noiseHit(forte ? .16 : .08, forte ? .12 : .05, 260, null, 'lowpass'); pisa(c.p); }
  L.podePular = () => ativo;
  return V;
}
