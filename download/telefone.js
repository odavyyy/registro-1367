// O telefone da sala também disca. Quase nenhum número existe.
// O que atende fica em cofre/ e só abre com o número certo: nada daqui diz qual é.
const CHAVE = 'r1367-linha', $ = id => document.getElementById(id);
const b64 = u => btoa(String.fromCharCode(...u)), de64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
let cabeca = null;
const pega = async n => { const r = await fetch('cofre/' + n, { cache: 'no-cache' }); if (!r.ok) throw Object.assign(new Error('sem linha'), { linha: 1 }); return new Uint8Array(await r.arrayBuffer()); };
const abreBlob = async (k, u) => new Uint8Array(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: u.subarray(0, 12) }, k, u.subarray(12)));

export function instalarTelefone(E, ctx) {
  const { state } = ctx, css = document.createElement('style');
  css.textContent = `#telP{position:fixed;inset:0;z-index:8999;display:flex;flex-direction:column;align-items:center}#telP.hidden{display:none}#telP .visor{font-size:7vmin;letter-spacing:.12em;min-height:1.2em;width:min(86%,420px);text-align:center;background:#0c1a10;color:#9fe3aa;border:2px solid #3a5a44;overflow:hidden;white-space:nowrap}
    #telP .teclas{display:grid;grid-template-columns:repeat(3,1fr);gap:1.2vmin;width:min(86%,420px);margin:1.6vmin 0}
    #telP .teclas button,#telP .acoes button{font:6vmin/1.2 'VT323',monospace;min-height:48px;color:#ece6cf;background:#7a241f;border:2px solid #b8564e;cursor:pointer}
    #telP .teclas button:hover,#telP .acoes button:hover,#telP button:focus-visible{border-color:#ffd94a;color:#ffd94a}
    #telP .acoes{display:flex;gap:1.2vmin;width:min(86%,420px)}#telP .acoes button{flex:1;margin:0;border-radius:0;min-width:0;padding:.2em;font-size:4.4vmin;background:rgba(255,255,255,.06);border-color:rgba(236,230,207,.35)}
    #telP .recado{min-height:1.3em;font-size:3.6vmin;margin:.4em;text-align:center}`;
  document.head.appendChild(css);
  const p = document.createElement('div'); p.id = 'telP'; p.className = 'full panel hidden';
  p.innerHTML = `<h2>TELEFONE</h2><div class="visor" aria-live="polite"></div><p class="recado"></p><div class="teclas">${[...'123456789*0#'].map(d => `<button data-d="${d}">${d}</button>`).join('')}</div>
    <div class="acoes"><button data-t="apaga">APAGAR</button><button data-t="liga">LIGAR</button><button class="back" data-t="sai">DESLIGAR</button></div>`;
  document.body.appendChild(p);
  const visor = p.querySelector('.visor'), recado = p.querySelector('.recado');
  let num = '', ocupado = false;
  const mostra = () => { visor.textContent = num.slice(-16); };
  const TOM = { 1: [697, 1209], 2: [697, 1336], 3: [697, 1477], 4: [770, 1209], 5: [770, 1336], 6: [770, 1477], 7: [852, 1209], 8: [852, 1336], 9: [852, 1477], '*': [941, 1209], 0: [941, 1336], '#': [941, 1477] };
  const aperta = d => { if (ocupado || num.length >= 32) return; num += d; recado.textContent = ''; for (const f of TOM[d]) E.tone(f, .12, .04, 'sine'); mostra(); };
  const fecha = () => { p.classList.add('hidden'); num = ''; ctx.resume(); };
  E.abrirTelefone = () => {
    if (!state.started || state.ended || state.paused) return;
    state.paused = true; num = ''; mostra(); recado.textContent = ''; p.classList.remove('hidden'); E.sfx.pick();
    try { document.exitPointerLock && document.exitPointerLock(); } catch (e) {}
  };
  async function liga() {
    if (ocupado || !num) return; ocupado = true; recado.textContent = 'Chamando…';
    for (const t of [0, .9]) E.tone(425, .5, .04, 'sine', null, t);
    try {
      cabeca = cabeca || await pega('linha.bin');
      const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(num), 'PBKDF2', false, ['deriveBits']);
      const it = new DataView(cabeca.buffer).getUint32(16), bits = new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: cabeca.subarray(0, 16), iterations: it }, base, 256));
      const k = await crypto.subtle.importKey('raw', bits, 'AES-GCM', false, ['decrypt']);
      await abreBlob(k, cabeca.subarray(20));   // número errado: o cofre não abre e cai no catch
      sessionStorage.setItem(CHAVE, b64(bits));
      // a partir daqui tudo acontece numa CÓPIA do progresso (ver o começo do index.html): o de verdade não é tocado
      const copia = []; for (let i = 0; i < localStorage.length; i++) { const c = localStorage.key(i); if (c.startsWith('registro1367')) copia.push([c.replace('registro1367', 'linha1367'), localStorage.getItem(c)]); }
      const ja = copia.some(([c]) => localStorage.getItem(c) !== null); if (!ja) for (const [c, v] of copia) localStorage.setItem(c, v);
      sessionStorage.setItem('r1367-abre', '1'); location.reload(); return;
    } catch (e) {
      for (const t of [0, .5, 1]) E.tone(425, .25, .04, 'sine', null, t);
      recado.textContent = e.linha || !window.crypto || !crypto.subtle ? 'Sem linha. Tente mais tarde.' : 'Este número não existe. Ou não quis atender.'; num = ''; mostra();
    }
    ocupado = false;
  }
  p.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.d) aperta(b.dataset.d); else if (b.dataset.t === 'apaga') { num = num.slice(0, -1); mostra(); } else if (b.dataset.t === 'liga') liga(); else if (!ocupado) fecha(); });
  addEventListener('keydown', e => {
    if (p.classList.contains('hidden') || !e.isTrusted && !e.code) return;
    if (/^[0-9*#]$/.test(e.key)) aperta(e.key); else if (e.key === 'Backspace') { num = num.slice(0, -1); mostra(); } else if (e.key === 'Enter' && !(e.target.closest && e.target.closest('#telP button'))) liga(); else if (e.key === 'Escape') { if (!ocupado) fecha(); } else return;
    e.stopImmediatePropagation(); if (e.key !== 'Enter') e.preventDefault();
  }, true);

  // linha já aberta nesta aba: atende sozinho
  const s = sessionStorage.getItem(CHAVE);
  if (s) (async () => {
    const k = await crypto.subtle.importKey('raw', de64(s), 'AES-GCM', false, ['decrypt']);
    const txt = await abreBlob(k, (await pega('linha.bin')).subarray(20)), u = URL.createObjectURL(new Blob([txt], { type: 'text/javascript' }));
    const m = await import(u); URL.revokeObjectURL(u);
    await m.default(E, { ...ctx, arquivo: async n => abreBlob(k, await pega(n)), sair: () => { sessionStorage.removeItem(CHAVE); sessionStorage.removeItem('r1367-abre'); location.href = location.pathname; } });
  })().catch(e => { console.error('linha', e); sessionStorage.removeItem(CHAVE); location.reload(); });
}
