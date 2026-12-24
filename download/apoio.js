// Apoio ao projeto (tipa.ai): cartazes escondidos, um aviso pequeno que aparece e some, e os colaboradores.
// Regras: nunca dá vantagem no jogo, nunca aparece em susto, luta, conversa ou cena, e no máximo uma vez por dia.
// Os nomes ficam em colaboradores.json: { "mes": "janeiro de 2027", "nomes": [{ "nome": "Fulano", "msg": "fiu fiu" }] } (só com o ok da pessoa)
export const LINK = 'https://tipa.ai/oDavyy';
const CALMAS = ['colinas', 'avenida', 'centro', 'escola', 'pizzaria', 'ilha', 'matagale', 'vilarejo'], DIA = 864e5, ESPERA = 240, DURA = 6;
const limpa = t => String(t || '').slice(0, 120).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
let lista = { mes: '', nomes: [] };
export const colaboradores = () => lista;
export const colabHTML = () => lista.nomes.length ? lista.nomes.map(n => `<p data-no-tr><b>${limpa(n.nome)}</b>${n.msg ? `<br>“${limpa(n.msg)}”` : ''}</p>`).join('') : '<p class="dim">Ainda não tem ninguém aqui. O primeiro nome pode ser o seu.</p>';

export function instalarApoio(E) {
  const S = E.state, { THREE } = E;
  const css = document.createElement('style');
  css.textContent = `#apoioAviso{position:absolute;left:max(3.5%,env(safe-area-inset-left));top:36%;display:flex;align-items:center;gap:.5em;padding:.3em .7em;background:rgba(8,5,12,.72);border-left:3px solid #ffd94a;color:#ece6cf;font-size:2.5vmin;line-height:1.15;text-align:left;opacity:0;transform:translateX(-12px);transition:opacity .8s,transform .8s;pointer-events:none;z-index:3}
  #apoioAviso.on{opacity:.85;transform:none} #apoioAviso b{font-weight:400;color:#ffd94a}
  #note .paper .qrApoio{float:right;width:24vmin;height:24vmin;margin:0 0 1vmin 3vmin;image-rendering:pixelated} #note .paper a.apoioLink{color:#9b2a22;font-size:3.4vmin;font-weight:bold;pointer-events:auto}
  .apoioCred img{width:min(26vmin,150px);image-rendering:pixelated}`;
  document.head.appendChild(css);
  // tocar no link não pode fechar o papel nem a pausa
  for (const ev of ['touchstart', 'touchend', 'mousedown', 'pointerdown', 'click']) document.addEventListener(ev, e => { if (e.target.closest && e.target.closest('.apoioLink')) e.stopPropagation(); }, { capture: true, passive: true });
  fetch('colaboradores.json').then(r => r.json()).then(j => { lista = { mes: j.mes || '', nomes: Array.isArray(j.nomes) ? j.nomes.slice(0, 40) : [] }; }).catch(() => {});

  const papel = () => E.note(`<img class="qrApoio" src="img/qr-apoio.png" alt="QR Code do apoio"><small>CARTAZ</small><h2>Curtiu a fita?</h2><p>O jogo é grátis e sem anúncio. Se quiser ajudar a gente a continuar, qualquer valor vale. Só ajuda quem quer.</p><p>Quem programa é o Davy, um dos Bacanos, junto com o Claude.</p><p><a class="apoioLink" href="${LINK}" target="_blank" rel="noopener">tipa.ai/oDavyy</a></p>`);
  // o: { poste: true } põe num poste de madeira; sem isso, é papel colado na parede
  E.cartazApoio = (linhas, x, z, ry, o = {}) => {
    const g = E.add(new THREE.Group()); g.position.set(x, 0, z); g.rotation.y = ry;
    const tex = E.canvasTex(64, 84, c => {
      c.fillStyle = '#e9dcb4'; c.fillRect(0, 0, 64, 84); c.fillStyle = 'rgba(90,60,30,.18)'; c.fillRect(0, 0, 64, 2); c.fillRect(0, 60, 64, 1); c.fillRect(0, 82, 64, 2);
      c.textAlign = 'center'; c.fillStyle = '#9b2a22'; c.font = 'bold 10px monospace'; c.fillText(linhas[0], 32, 13);
      c.fillStyle = '#2b241c'; c.font = '7px monospace'; linhas.slice(1).forEach((l, i) => c.fillText(l, 32, 25 + i * 9));
      c.font = '6px monospace'; for (let i = 0; i < 6; i++) { if (i === 2) { c.clearRect(i * 11, 62, 10, 22); continue; } c.save(); c.translate(i * 11 + 7, 81); c.rotate(-Math.PI / 2); c.textAlign = 'left'; c.fillText('tipa', 0, 0); c.restore(); }   // tirinhas pra arrancar (já levaram uma)
    });
    if (o.poste) { const p = new THREE.Mesh(new THREE.BoxGeometry(.09, 1.9, .09), E.lam({ color: 0x5a3a22 })); p.position.set(0, .95, -.06); g.add(p); E.circle(x, z, .2); }
    const m = new THREE.Mesh(new THREE.PlaneGeometry(.46, .6), E.basic({ map: tex, transparent: true, side: THREE.DoubleSide })); m.position.y = o.y || 1.45; m.rotation.z = .05; g.add(m);
    E.interact(m, { label: () => S.dlg ? '' : '[E] Ler o cartaz', act: papel });
  };

  /* aviso no cantinho */
  const av = document.createElement('div'); av.id = 'apoioAviso'; av.innerHTML = '<span>curtiu a fita? <b>ajude o projeto</b><br>o link está nos créditos do menu</span>'; document.getElementById('wrap').appendChild(av);
  const $ = id => document.getElementById(id), tem = id => $(id).classList.contains('on');
  const calmo = () => { const L = E.L; return !!L && S.started && CALMAS.includes(L.id) && !(S.paused || S.ended || S.dead || S.cine || S.trans || S.noteOpen || S.dlg || S.choosing || S.exerc || S.painting || S.clubex || S.foto)
    && !((L.glitch || 0) > .05 || (L.glitchT || 0) > 0 || (L.pull || 0) > 0) && !S.flags.final && !(L.id === 'centro' && ((S.flags.centro || {}).st || 0) >= 2) && !tem('toast') && !$('sub').textContent.trim() && !document.querySelector('.overlay:not(.hidden)'); };
  let jogado = 0, resta = 0;
  setInterval(() => {
    if (resta > 0) { resta--; if (!resta || !calmo()) { resta = 0; av.classList.remove('on'); } return; }
    if (!calmo()) return;
    if (++jogado < ESPERA || Date.now() - (E.META.apoioVisto || 0) < DIA) return;
    E.META.apoioVisto = Date.now(); E.salvarMeta(); resta = DURA; av.classList.add('on');
  }, 1000);
  E.apoio = { papel, quase: () => { jogado = ESPERA - 1; E.META.apoioVisto = 0; } };
}
