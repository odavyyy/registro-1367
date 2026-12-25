// Modo ALMA DE FERRO (v1.0): uma vida só. Qualquer derrota encerra a campanha de vez.
//
// Permanente (fica): 'registro1367-meta' (conquistas, skins, moedas, inventário), -fases, -finais, -recordes, -opcoes.
// Da campanha (acaba): 'registro1367-save' inteiro, apagado NO INSTANTE da derrota, antes do susto. Recarregar não salva ninguém.
//
//   E.ferro()                  → true se a campanha atual é Alma de Ferro
//   E.derrota('motivo')        → chame quando a derrota é decidida. true = a campanha acabou (não ofereça "tentar de novo")
//   E.perigo('motivo' | null)  → perseguição ou luta em curso. Fechar o jogo no meio conta como derrota
export function instalarFerro(E, { state, repetindo, apagaSave, voltarMenu }) {
  const $ = id => document.getElementById(id);
  const MOTIVO = { pego: 'O Passarex te pegou.', arvore: 'A fuga da árvore falhou.', luta: 'Você caiu na luta.', plantao: 'O Plantão terminou antes das seis.', naval: 'O seu navio foi a pique.', fechou: 'Você fechou a fita no meio do perigo.' };
  E.ferro = () => !!state.flags.ferro && !repetindo() && !state.clubex;
  const selo = document.createElement('div'); selo.id = 'seloFerro'; selo.textContent = '⛓ ALMA DE FERRO';
  selo.style.cssText = "position:fixed;left:50%;bottom:2px;transform:translateX(-50%);z-index:60;font:13px VT323,monospace;letter-spacing:.18em;color:#c8d0d8;opacity:.6;pointer-events:none;display:none;text-shadow:0 1px 0 #000";
  document.body.appendChild(selo);
  E.ferroTick = () => { const v = state.started && !state.ended && E.ferro() ? 'block' : 'none'; if (selo.style.display !== v) selo.style.display = v; };

  E.perigo = motivo => {
    if (!E.ferro() || state.fitaMorta) return;
    const novo = motivo || undefined; if (state.flags.perigo === novo) return;
    if (novo) state.flags.perigo = novo; else delete state.flags.perigo;
    E.salvaFlags();
  };
  let tela = null;
  function mostra(motivo) {
    if (tela || !state.fitaMorta) return;
    document.exitPointerLock && document.exitPointerLock();
    state.ended = true; E.setMusic && E.setMusic(null); E.cortaVoz && E.cortaVoz();
    tela = document.createElement('div'); tela.className = 'overlay'; tela.id = 'fimFerro'; tela.style.zIndex = 90;
    const t = state.flags.t || 0;
    tela.innerHTML = `<h1>■ A FITA ACABOU</h1><p>${MOTIVO[motivo] || MOTIVO.pego}</p><p>Na Alma de Ferro não existe rebobinar.</p>
      <p class="dim">Tempo de campanha: ${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')} · Tentativas perdidas: ${E.META.ferroQuedas || 1}</p>
      <p class="dim">Suas conquistas, skins e moedas continuam guardadas.</p><button type="button" data-fim="1" style="margin-top:14px;font:26px VT323,monospace;letter-spacing:.08em;color:#241a12;background:#ffe9a8;border:0;border-radius:6px;padding:8px 22px;cursor:pointer">⌂ VOLTAR AO MENU</button>`;
    document.body.appendChild(tela);
    const volta = () => { if (tela) { tela.remove(); tela = null; } voltarMenu(); };
    tela.querySelector('button').addEventListener('click', e => { e.stopPropagation(); volta(); }); tela.querySelector('button').focus();
  }
  E.ferroLimpa = () => { if (tela) { tela.remove(); tela = null; } };
  E.derrota = (motivo = 'pego', espera = 1900) => {
    if (state.fitaMorta) return true;
    if (!E.ferro()) return false;
    state.fitaMorta = motivo; apagaSave();
    E.META.ferroQuedas = (E.META.ferroQuedas || 0) + 1; E.salvarMeta();
    setTimeout(() => mostra(motivo), espera);
    return true;
  };
  // a campanha carregada foi fechada no meio do perigo: acabou
  E.ferroConfere = () => { if (E.ferro() && state.flags.perigo) { E.derrota('fechou', 0); return true; } return false; };
}
