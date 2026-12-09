// CLUBEX · o MURAL: um lugar só pra configurar tudo do multiplayer, em passos (v2.15).
// Abre no portal dos Portões do Clubex, no mural da praça do Clubex e no menu. Sem códigos separados: existe UM código, o seu.
export function abrirMural(E, { dentro = false } = {}) {
  const N = E.net; if (!N) return;
  document.getElementById('cxMural')?.remove();
  try { document.exitPointerLock && document.exitPointerLock(); } catch (e) {}
  const D = N.dados, esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const link = () => `${location.origin}${location.pathname.replace(/[^/]*$/, '')}index.html?clubex=${D.code}`;
  const el = document.createElement('div'); el.id = 'cxMural';
  el.innerHTML = `<style>
    #cxMural{position:fixed;inset:0;z-index:90;background:rgba(6,4,16,.82);display:flex;align-items:center;justify-content:center;font-family:'Courier New',monospace;color:#f4efe0}
    #cxMural .cx{width:min(560px,96vw);max-height:94vh;overflow:auto;background:#1b1530;border:3px solid #ffd94a;border-radius:14px;padding:16px 18px 14px;box-shadow:0 0 40px #000}
    #cxMural h2{margin:0 0 4px;color:#ffd94a;font-size:20px}#cxMural h3{margin:14px 0 4px;font-size:15px;color:#9fe3aa}
    #cxMural p{margin:3px 0;font-size:13px;line-height:1.35;color:#d8d0ee}#cxMural .st{font-size:13px;margin:2px 0 6px}
    #cxMural .cod{font-size:38px;letter-spacing:8px;text-align:center;background:#0e0a1e;border:2px dashed #ffd94a;border-radius:10px;padding:6px 0;margin:6px 0;color:#fff;user-select:all}
    #cxMural button{font:inherit;font-size:14px;padding:9px 12px;border-radius:9px;border:2px solid #ffd94a;background:#2b2150;color:#fff;cursor:pointer;margin:3px 4px 3px 0}
    #cxMural button.g{background:#ffd94a;color:#1b1530;font-weight:bold}#cxMural button:active{transform:scale(.96)}
    #cxMural input{font:inherit;font-size:16px;padding:9px;border-radius:9px;border:2px solid #6a5aa8;background:#0e0a1e;color:#fff;width:100%;box-sizing:border-box}
    #cxMural .row{display:flex;gap:6px;align-items:center}#cxMural .row input{flex:1}
    #cxMural .am{display:flex;align-items:center;gap:6px;padding:5px 0;border-top:1px solid #3a2f66;font-size:13px}#cxMural .am span{flex:1}
    #cxMural .msg{min-height:18px;font-size:13px;color:#ff9f9f;margin-top:4px}#cxMural .ok{color:#9fe3aa}
  </style><div class="cx">
    <h2>🎪 MURAL DO CLUBEX</h2><p>Jogue com seus amigos em 3 passos. É só um código.</p>
    <div class="st" id="mrSt">⏳ Verificando o servidor...</div>
    <h3>1 · Seu código</h3>
    <div class="cod" id="mrCod">${esc(D.code)}</div>
    <p>Mande este código (ou o link) pro seu amigo. Quando ele colocar no passo 2, vocês ficam na <b>sua</b> sala.</p>
    <button class="g" data-m="copc">📋 Copiar código</button><button data-m="copl">🔗 Copiar link de convite</button><button data-m="comp" id="mrComp" hidden>📤 Compartilhar</button>
    <h3>2 · Entrar na sala de um amigo</h3>
    <div class="row"><input id="mrIn" maxlength="6" placeholder="código do amigo (6 letras)" autocomplete="off" autocapitalize="characters"><button class="g" data-m="entra">ENTRAR</button></div>
    <h3>3 · Seu nome</h3>
    <div class="row"><input id="mrNome" maxlength="20" placeholder="Jogador ${esc(D.code.slice(0, 3))}" value="${esc(D.nome || '')}"><button data-m="nome">SALVAR</button></div>
    <h3>👥 Amigos</h3>
    <div class="row"><input id="mrAm" maxlength="6" placeholder="adicionar amigo pelo código" autocomplete="off" autocapitalize="characters"><button data-m="add">+</button></div>
    <div id="mrLista"></div>
    <div class="msg" id="mrMsg"></div>
    <div style="margin-top:8px;text-align:center"><button class="g" data-m="${dentro ? 'fecha' : 'jogar'}" style="font-size:16px;padding:12px 20px">${dentro ? 'FECHAR' : '🎪 ENTRAR NO CLUBEX'}</button>${dentro ? '' : '<button data-m="fecha">voltar</button>'}</div>
  </div>`;
  document.body.appendChild(el);
  const $ = id => el.querySelector('#' + id), msg = (t, ok) => { $('mrMsg').textContent = t || ''; $('mrMsg').className = 'msg' + (ok ? ' ok' : ''); };
  el.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Escape') fecha(); if (e.key === 'Enter' && e.target.id === 'mrIn') entra(); }, true);
  el.addEventListener('keyup', e => e.stopPropagation(), true);
  const cod = s => String(s || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6);
  const fecha = () => { el.remove(); E.lockPtr && !E.isTouch && dentro && E.lockPtr(); };
  const entra = () => {
    const c = cod($('mrIn').value);
    if (c.length < 4) return msg('O código do amigo tem 6 letras e números. Peça pra ele olhar o passo 1 dele.');
    if (c === D.code) return msg('Esse é o SEU código. Cole o código do seu amigo aqui.');
    el.remove(); if (dentro) N.entrar(c); else E.clubexEntrar(c);
  };
  const lista = () => {
    $('mrLista').innerHTML = D.amigos.length ? D.amigos.map(a => `<div class="am"><span><b>${esc(a.nome)}</b> · ${a.code}<br><small id="s${a.code}">toque em ⟳</small></span><button data-m="chk" data-c="${a.code}">⟳</button><button class="g" data-m="vai" data-c="${a.code}">ENTRAR</button><button data-m="tira" data-c="${a.code}">✕</button></div>`).join('')
      : '<p>Ninguém ainda. Adicione o código de um amigo pra ver se ele está online.</p>';
  };
  lista();
  el.addEventListener('click', e => {
    if (e.target === el) return fecha();
    const b = e.target.closest('button'); if (!b) return; const m = b.dataset.m, c = b.dataset.c;
    if (m === 'fecha') fecha();
    else if (m === 'jogar') { el.remove(); E.clubexEntrar(); }
    else if (m === 'entra') entra();
    else if (m === 'copc' || m === 'copl') { const v = m === 'copc' ? D.code : link(); (navigator.clipboard ? navigator.clipboard.writeText(v) : Promise.reject()).then(() => msg(m === 'copc' ? 'Código copiado! Mande pro seu amigo.' : 'Link copiado! Quem abrir já entra na sua sala.', true), () => { prompt('Copie:', v); }); }
    else if (m === 'comp') navigator.share({ title: 'Clubex', text: 'Entra na minha sala do Clubex! Código: ' + D.code, url: link() }).catch(() => {});
    else if (m === 'nome') { const n = $('mrNome').value.trim(); if (N.ativo) N.mudaNome(n); else { D.nome = n.replace(/[<>]/g, '').slice(0, 20); N.me.n = D.nome || 'Jogador ' + D.code.slice(0, 3); N.salva(); } msg('Nome salvo: ' + N.me.n, true); }
    else if (m === 'add') { const c2 = cod($('mrAm').value); if (c2.length < 4 || c2 === D.code) return msg('Código inválido. O código do amigo tem 6 letras e números.'); N.addAmigo(c2); $('mrAm').value = ''; lista(); msg('Amigo adicionado. Toque em ⟳ pra ver se está online.', true); }
    else if (m === 'tira') { D.amigos = D.amigos.filter(x => x.code !== c); N.salva(); lista(); }
    else if (m === 'chk') { const s = el.querySelector('#s' + c); s.textContent = 'procurando...'; N.pingAmigo(c).then(r => { s.textContent = r ? (r.sala ? `🟢 online${r.n ? ' · ' + r.n : ''} · ${r.np} na sala` : '🟡 online, sem sala') : '⚫ offline (ele precisa estar no Clubex)'; }); }
    else if (m === 'vai') { msg('Procurando seu amigo...'); N.pingAmigo(c).then(r => { if (r && r.sala) { el.remove(); if (dentro) N.entrar(r.sala); else E.clubexEntrar(r.sala); } else msg('Seu amigo está offline. Ele precisa estar dentro do Clubex.'); }); }
  });
  if (navigator.share) $('mrComp').hidden = false;
  N.testa().then(ok => { const s = $('mrSt'); if (!s.isConnected) return; if (ok === true) { s.innerHTML = '🟢 Servidor online. Tudo certo pra jogar.'; } else if (ok === false) { s.innerHTML = '🔴 Sem conexão com o servidor de salas. Verifique sua internet e tente de novo.'; } else s.innerHTML = '🟡 Modo direto (sem servidor): pode falhar em algumas redes.'; });
}
