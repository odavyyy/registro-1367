// Modo foto: o jogo congela, a câmera fica solta, escolhe moldura e salva a imagem (pensado pro Instagram).
const MOLDURAS = [['vhs', 'FITA VHS'], ['tv', 'TV DE TUBO'], ['pola', 'POLAROID'], ['nada', 'SEM MOLDURA']];
import { medida } from './grafico.js';
const FORMATOS = [['16:9', 16 / 9], ['4:5', 4 / 5], ['1:1', 1], ['9:16', 9 / 16]];
const FILTROS = [['NORMAL', 'none'], ['P&B', 'grayscale(1) contrast(1.15)'], ['SÉPIA', 'sepia(.8) contrast(1.05)'], ['VIVO', 'saturate(1.6) contrast(1.1)'], ['GELADO', 'hue-rotate(190deg) saturate(.7)']];

function moldura(g, w, h, tipo, texto) {
  const u = Math.min(w, h) / 100;
  const escreve = (t, x, y, tam, cor = '#fff', al = 'left') => { g.font = `${tam * u}px VT323, monospace`; g.textAlign = al; g.textBaseline = 'middle'; g.fillStyle = 'rgba(0,0,0,.75)'; g.fillText(t, x + u * .4, y + u * .4); g.fillStyle = cor; g.fillText(t, x, y); };
  if (tipo === 'vhs') {
    g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = u * .55; const m = 4 * u, l = 8 * u;
    for (const [x, y, sx, sy] of [[m, m, 1, 1], [w - m, m, -1, 1], [m, h - m, 1, -1], [w - m, h - m, -1, -1]]) { g.beginPath(); g.moveTo(x, y + l * sy); g.lineTo(x, y); g.lineTo(x + l * sx, y); g.stroke(); }
    g.fillStyle = '#ff3b30'; g.beginPath(); g.arc(9 * u, 10 * u, 1.7 * u, 0, 7); g.fill();
    escreve('REC', 12.5 * u, 10 * u, 6.5); escreve('SP ▶', w - 8 * u, 10 * u, 6, '#fff', 'right');
    escreve('OUT. 24 1997', 8 * u, h - 15 * u, 5.5); escreve(texto, 8 * u, h - 9 * u, 5.5); escreve('REGISTRO 1367', w - 8 * u, h - 9 * u, 5.5, '#ffd94a', 'right');
    g.fillStyle = 'rgba(0,0,0,.16)'; for (let y = 0; y < h; y += Math.max(3, u * .8)) g.fillRect(0, y, w, 1);
    g.fillStyle = 'rgba(255,255,255,.14)'; g.fillRect(0, h * .78, w, u * .9);
  }
  if (tipo === 'tv') {
    const b = 6 * u; g.fillStyle = '#2a1c14'; g.beginPath(); g.rect(0, 0, w, h); g.roundRect(b, b, w - 2 * b, h - 2.6 * b, 8 * u); g.fill('evenodd');
    g.strokeStyle = '#0c0806'; g.lineWidth = u * 1.4; g.beginPath(); g.roundRect(b, b, w - 2 * b, h - 2.6 * b, 8 * u); g.stroke();
    escreve('REGISTRO 1367', w / 2, h - b * .85, 5.4, '#ffd94a', 'center');
    for (let i = 0; i < 2; i++) { g.fillStyle = '#c8b080'; g.beginPath(); g.arc(w - (7 + i * 6) * u, h - b * .85, 1.8 * u, 0, 7); g.fill(); }
  }
  if (tipo === 'pola') {
    const b = 4.5 * u; g.fillStyle = '#f4efe2'; g.beginPath(); g.rect(0, 0, w, h); g.rect(b, b, w - 2 * b, h - b - 17 * u); g.fill('evenodd');
    g.font = `${7 * u}px VT323, monospace`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#241726'; g.fillText('Registro 1367 · fiu fiu', w / 2, h - 10.5 * u); g.font = `${4 * u}px VT323, monospace`; g.fillText(texto, w / 2, h - 4.8 * u);
  }
}

export function instalarFoto(E, { state, player, nomes }) {
  const { THREE } = E;
  const css = document.createElement('style');
  css.textContent = `#foto{position:fixed;inset:0;z-index:68;font-family:'VT323',monospace;color:#f4efdc;touch-action:none;user-select:none;-webkit-user-select:none;cursor:grab}
  #foto canvas.q{position:absolute;pointer-events:none;box-shadow:0 0 0 100vmax rgba(0,0,0,.72)}
  #foto button{font:inherit;font-size:clamp(15px,2.8vmin,20px);color:#f4efdc;background:rgba(20,15,36,.92);border:2px solid #4a3f78;border-radius:9px;padding:7px 11px;min-height:40px;cursor:pointer;touch-action:none}
  #foto button.sel{border-color:#ffd94a;color:#ffd94a}
  #foto .cima{position:absolute;left:calc(8px + env(safe-area-inset-left));right:calc(8px + env(safe-area-inset-right));top:calc(8px + env(safe-area-inset-top));display:flex;gap:6px;flex-wrap:wrap;justify-content:center}
  #foto .baixo{position:absolute;left:calc(8px + env(safe-area-inset-left));right:calc(8px + env(safe-area-inset-right));bottom:calc(8px + env(safe-area-inset-bottom));display:flex;gap:6px;justify-content:center;align-items:flex-end;flex-wrap:wrap}
  #foto .salvar{background:#ffd94a;color:#191200;border-color:#ffd94a;font-size:clamp(19px,3.8vmin,27px);padding:9px 24px}
  #foto .aviso{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);background:rgba(0,0,0,.85);padding:10px 18px;border-radius:8px;font-size:22px;pointer-events:none;text-align:center}
  #foto.limpo .cima,#foto.limpo .baixo{display:none}
  body.fotografando #fsBtn,body.fotografando #touch,body.fotografando #hud,body.fotografando #obj,body.fotografando #note{display:none!important}`;
  document.head.appendChild(css);
  let ov = null;
  E.modoFoto = () => {
    if (ov || !state.started || state.ended || state.painting) return;
    const { renderer, scene, camera, rt, postScene, postCam, postU } = E.render;
    const veioDaPausa = state.paused;
    state.paused = true; state.foto = true; document.exitPointerLock && document.exitPointerLock();
    document.getElementById('pause').classList.add('hidden');
    document.body.classList.add('fotografando');
    const antes = { pos: camera.position.clone(), rot: camera.rotation.clone(), fov: camera.fov, fade: postU.fade.value, red: postU.red.value, glitch: postU.glitch.value, pull: postU.pull.value };
    Object.assign(postU.pull, { value: 0 }); postU.fade.value = postU.red.value = postU.glitch.value = 0;
    const fino = !E.isTouch && E.OPT.grafico !== 'fita' && E.grafico.qualidade() === 'alta'; const tamanho = () => { const [w, h] = medida(fino ? 1920 : 1280, fino ? 1080 : 720, camera.aspect, true); if (rt.width !== w || rt.height !== h) rt.setSize(w, h); }; tamanho();   // a foto sai nítida, na forma da tela
    let yaw = camera.rotation.y, pitch = camera.rotation.x, roll = 0, fov = antes.fov, mol = 0, fmtI = 0, fil = 0, raf = 0, arr = null;
    const aperta = {};
    ov = document.createElement('div'); ov.id = 'foto';
    ov.innerHTML = `<canvas class="q"></canvas><div class="cima"><button data-a="mol"></button><button data-a="fmt"></button><button data-a="fil"></button><button data-a="limpo">ESCONDER BOTÕES</button></div>
      <div class="baixo"><button data-h="KeyW">▲ FRENTE</button><button data-h="KeyS">▼ TRÁS</button><button data-h="KeyA">◀</button><button data-h="KeyD">▶</button><button data-h="KeyE">SOBE</button><button data-h="KeyQ">DESCE</button><button data-h="Minus">ZOOM −</button><button data-h="Equal">ZOOM +</button><button data-h="KeyZ">⟲</button><button data-h="KeyC">⟳</button><button class="salvar" data-a="salvar">SALVAR FOTO</button><button data-a="sair">SAIR</button></div>`;
    document.body.appendChild(ov);
    const q = ov.querySelector('canvas.q'), $a = a => ov.querySelector(`[data-a="${a}"]`);
    const texto = () => (nomes[E.L.id] || '').replace(/^./, c => c.toUpperCase());
    let area = { x: 0, y: 0, w: 1, h: 1 };
    function layout() {
      tamanho();
      const r = renderer.domElement.getBoundingClientRect(), asp = FORMATOS[fmtI][1];
      let h = r.height, w = h * asp; if (w > r.width) { w = r.width; h = w / asp; }
      area = { x: (r.width - w) / 2 / r.width, y: (r.height - h) / 2 / r.height, w: w / r.width, h: h / r.height };
      q.style.left = r.left + (r.width - w) / 2 + 'px'; q.style.top = r.top + (r.height - h) / 2 + 'px'; q.style.width = w + 'px'; q.style.height = h + 'px';
      q.width = Math.round(w * 2); q.height = Math.round(h * 2); const g = q.getContext('2d'); moldura(g, q.width, q.height, MOLDURAS[mol][0], texto());
      renderer.domElement.style.filter = FILTROS[fil][1];
      $a('mol').textContent = 'MOLDURA: ' + MOLDURAS[mol][1]; $a('fmt').textContent = 'FORMATO: ' + FORMATOS[fmtI][0]; $a('fil').textContent = 'FILTRO: ' + FILTROS[fil][0];
    }
    function aviso(t) { ov.querySelector('.aviso')?.remove(); const d = document.createElement('div'); d.className = 'aviso'; d.textContent = t; ov.appendChild(d); setTimeout(() => d.remove(), 2200); }
    function salvar() {
      const r = renderer.domElement;
      renderer.setRenderTarget(rt); renderer.render(scene, camera); renderer.setRenderTarget(null);
      const css = { w: r.style.width, h: r.style.height }, tam = new THREE.Vector2(); renderer.getSize(tam);
      const [OW, OH] = medida(1920, 1080, camera.aspect, true); renderer.setSize(OW, OH, false); renderer.render(postScene, postCam);
      const sw = Math.round(OW * area.w), sh = Math.round(OH * area.h), k = 1920 / Math.max(sw, sh) * (FORMATOS[fmtI][1] === 16 / 9 ? 1 : .75);
      const c = document.createElement('canvas'); c.width = Math.round(sw * k); c.height = Math.round(sh * k); const g = c.getContext('2d');
      if ('filter' in g) g.filter = FILTROS[fil][1];
      g.drawImage(r, OW * area.x, OH * area.y, sw, sh, 0, 0, c.width, c.height); g.filter = 'none';
      renderer.setSize(tam.x, tam.y, false); r.style.width = css.w; r.style.height = css.h;
      moldura(g, c.width, c.height, MOLDURAS[mol][0], texto());
      E.sfx && E.sfx.click(); E.fotoUltima = c;
      c.toBlob(async b => {
        const nome = `registro1367-${Date.now()}.png`;
        try { const f = new File([b], nome, { type: 'image/png' }); if (E.isTouch && navigator.canShare && navigator.canShare({ files: [f] })) { await navigator.share({ files: [f] }); return; } } catch (e) { if (e.name === 'AbortError') return; }
        const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = nome; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
        aviso('Foto salva nos downloads');
      }, 'image/png');
    }
    function sair() {
      cancelAnimationFrame(raf); removeEventListener('keydown', desce, true); removeEventListener('keyup', sobe, true); removeEventListener('resize', layout);
      ov.remove(); ov = null; document.body.classList.remove('fotografando'); renderer.domElement.style.filter = '';
      camera.position.copy(antes.pos); camera.rotation.copy(antes.rot); camera.fov = antes.fov; camera.updateProjectionMatrix();
      postU.fade.value = antes.fade; postU.red.value = antes.red; postU.glitch.value = antes.glitch; postU.pull.value = antes.pull;
      state.foto = false; E.grafico.aplica();
      if (veioDaPausa) document.getElementById('pause').classList.remove('hidden'); else { state.paused = false; E.lockPtr(); }
    }
    const desce = e => {
      if (e.code === 'KeyG') return; e.stopImmediatePropagation(); e.preventDefault();
      if (e.code === 'Escape' || e.code === 'KeyO' || e.code === 'KeyP') return void (!e.repeat && sair());
      if (e.code === 'Enter' || e.code === 'Space') return void (!e.repeat && salvar());
      if (e.code === 'KeyH') return void ov.classList.toggle('limpo');
      aperta[e.code] = true;
    };
    const sobe = e => { aperta[e.code] = false; };
    addEventListener('keydown', desce, true); addEventListener('keyup', sobe, true); addEventListener('resize', layout);
    ov.addEventListener('pointerdown', e => {
      e.stopPropagation(); const b = e.target.closest('button');
      if (!b) { if (ov.classList.contains('limpo')) ov.classList.remove('limpo'); arr = { x: e.clientX, y: e.clientY, id: e.pointerId }; ov.setPointerCapture(e.pointerId); return; }
      if (b.dataset.h) { aperta[b.dataset.h] = true; const solta = () => { aperta[b.dataset.h] = false; removeEventListener('pointerup', solta); removeEventListener('pointercancel', solta); }; addEventListener('pointerup', solta); addEventListener('pointercancel', solta); }
    });
    ov.addEventListener('click', e => {
      e.stopPropagation(); const a = e.target.dataset.a; if (!a) return;
      if (a === 'mol') mol = (mol + 1) % MOLDURAS.length; if (a === 'fmt') fmtI = (fmtI + 1) % FORMATOS.length; if (a === 'fil') fil = (fil + 1) % FILTROS.length;
      if (a === 'limpo') return void ov.classList.add('limpo'); if (a === 'salvar') return salvar(); if (a === 'sair') return sair();
      layout();
    });
    ov.addEventListener('pointermove', e => { if (!arr || e.pointerId !== arr.id) return; yaw += (e.clientX - arr.x) * .004 * fov / 62; pitch = Math.max(-1.45, Math.min(1.45, pitch + (e.clientY - arr.y) * .004 * fov / 62)); arr.x = e.clientX; arr.y = e.clientY; });
    ov.addEventListener('pointerup', () => { arr = null; });
    ov.addEventListener('wheel', e => { fov = Math.max(20, Math.min(95, fov + Math.sign(e.deltaY) * 3)); }, { passive: true });
    let ant = performance.now();
    function laco(t) {
      raf = requestAnimationFrame(laco); const dt = Math.min(.05, (t - ant) / 1000); ant = t;
      if (!state.started || !state.foto) return;
      const v = dt * 2.2, f = (aperta.KeyW ? 1 : 0) - (aperta.KeyS ? 1 : 0), s = (aperta.KeyD ? 1 : 0) - (aperta.KeyA ? 1 : 0);
      const p = camera.position; p.x += (-Math.sin(yaw) * f + Math.cos(yaw) * s) * v; p.z += (-Math.cos(yaw) * f - Math.sin(yaw) * s) * v; p.y += ((aperta.KeyE ? 1 : 0) - (aperta.KeyQ ? 1 : 0)) * v;
      // não deixa a câmera passear longe demais de quem está jogando
      const d = Math.hypot(p.x - player.pos.x, p.z - player.pos.z); if (d > 6) { p.x = player.pos.x + (p.x - player.pos.x) * 6 / d; p.z = player.pos.z + (p.z - player.pos.z) * 6 / d; }
      p.y = Math.max(antes.pos.y - 1.4, Math.min(antes.pos.y + 3, p.y));
      fov = Math.max(20, Math.min(95, fov + ((aperta.Minus ? 1 : 0) - (aperta.Equal ? 1 : 0)) * dt * 30));
      roll += ((aperta.KeyZ ? 1 : 0) - (aperta.KeyC ? 1 : 0)) * dt * .8;
      camera.rotation.set(pitch, yaw, roll); camera.fov = fov; camera.updateProjectionMatrix();
      for (const b of E.L.billboards) b.rotation.y = Math.atan2(p.x - b.position.x, p.z - b.position.z);
    }
    layout(); raf = requestAnimationFrame(laco);
    aviso('Arraste pra olhar · Enter salva · H esconde botões');
  };
  addEventListener('keydown', e => { if (e.code === 'KeyO' && !e.repeat && e.target.tagName !== 'INPUT') E.modoFoto(); });
}
