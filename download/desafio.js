// Dificuldade (v1.7.0: escolhida ao começar cada campanha e guardada nela, em flags.modo; a Alma de Ferro é sempre Pesadelo) e modo speedrun: cronômetro, tempo por capítulo e recordes.
export const DIFS = {
  facil: { nome: 'FÁCIL', info: 'Você mais rápido, chefes com pouca vida e muito mais coração. Plantão lento e bateria sobrando.', vel: 1.25, vida: 6, chefe: .6, ia: .6, dreno: .6 },
  normal: { nome: 'MÉDIO', info: 'Do jeito que a fita foi gravada.', vel: 1, vida: 0, chefe: 1, ia: 1, dreno: 1 },
  dificil: { nome: 'DIFÍCIL', info: 'Chefes mais fortes, menos vida, visitantes mais apressados.', vel: .95, vida: -2, chefe: 1.3, ia: 1.3, dreno: 1.15 },
  pesadelo: { nome: 'PESADELO', info: 'Sempre noite, só você e a lanterna. Dez dicas por fase, três corações, chefes enormes. E ele olhando.', vel: .92, vida: -4, chefe: 1.5, ia: 1.6, dreno: 1.3 },
};
const KEY = 'registro1367-recordes';
export const fmt = s => `${Math.floor(s / 60)}:${(s % 60).toFixed(2).padStart(5, '0')}`;

export function instalarDesafio(E, { state, OPT, nomes, repetindo }) {
  let rec = { jogo: [], cap: {} };
  try { rec = Object.assign(rec, JSON.parse(localStorage.getItem(KEY)) || {}); } catch (e) {}
  const guarda = () => { try { localStorage.setItem(KEY, JSON.stringify(rec)); } catch (e) {} };
  const chave = () => {
    const F = state.flags || {}; if (!repetindo() && !state.clubex) { if (F.ferro) return 'pesadelo'; if (DIFS[F.modo]) return F.modo; }
    return DIFS[OPT.dif] ? OPT.dif : 'normal';   // capítulos avulsos, Clubex e saves de antes da v1.7.0
  };
  E.dif = () => DIFS[chave()];
  E.difId = chave;

  const hud = document.createElement('div'); hud.id = 'crono'; document.body.appendChild(hud);
  const css = document.createElement('style');
  css.textContent = `#crono{position:fixed;left:50%;top:8px;transform:translateX(-50%);z-index:65;pointer-events:none;font:26px 'VT323',monospace;color:#fff;background:rgba(0,0,0,.62);border:1px solid #ffd94a;border-radius:6px;padding:2px 12px;text-align:center;display:none;line-height:1}
  #crono small{display:block;font-size:16px;color:#ffd94a} #crono.melhor small{color:#9fe3aa}`;
  document.head.appendChild(css);

  let cap = null, capT = 0, capVale = false, aviso = '', avisoT = 0, melhor = false;
  function fechaCap() {
    if (!cap || !capVale || capT < 3) return;
    const antes = rec.cap[cap]; melhor = antes === undefined || capT < antes;
    if (melhor) { rec.cap[cap] = Math.round(capT * 100) / 100; guarda(); }
    aviso = `${nomes[cap] || cap}: ${fmt(capT)}${melhor ? ' · RECORDE' : ' · melhor ' + fmt(antes)}`; avisoT = 6; capVale = false;
  }
  E.sr = {
    rec: () => rec,
    // entrou numa fase: fecha o tempo da anterior (só vale se ela foi jogada desde o começo)
    entrou(id, doComeco = true) { if (cap && cap !== id) fechaCap(); if (cap !== id || !doComeco) { cap = id; capT = 0; capVale = doComeco; } },
    sair() { cap = null; capVale = false; avisoT = 0; },
    fimCapitulo() { fechaCap(); },
    // zerou: guarda a corrida inteira
    zerou() {
      fechaCap(); const t = state.flags.t;
      if (repetindo() || !t || state.flags.semRecorde) return null;
      const r = { t: Math.round(t * 100) / 100, dif: state.flags.dif || chave(), data: new Date().toLocaleDateString('pt-BR') };
      const novo = !rec.jogo.some(x => x.dif === r.dif && x.t <= r.t);
      rec.jogo = [...rec.jogo, r].sort((a, b) => a.t - b.t).slice(0, 10); guarda();
      return Object.assign({ novo }, r);
    },
    tick(dt) {
      const jogando = state.started && !state.paused && !state.ended;
      if (jogando) {
        state.flags.t = (state.flags.t || 0) + dt; capT += dt; if (avisoT > 0) avisoT -= dt;
        // a corrida vale pela dificuldade mais fácil usada nela
        const ordem = Object.keys(DIFS), d = chave(); if (!state.flags.dif || ordem.indexOf(d) < ordem.indexOf(state.flags.dif)) state.flags.dif = d;
      }
      const ver = OPT.speedrun && state.started && !state.ended && !state.foto && !state.paused;
      hud.style.display = ver ? 'block' : 'none'; if (!ver) return;
      hud.classList.toggle('melhor', melhor);
      const total = repetindo() ? capT : state.flags.t || 0;
      hud.innerHTML = `${fmt(total)}<small>${avisoT > 0 ? aviso : repetindo() ? 'capítulo' + (rec.cap[cap] ? ' · melhor ' + fmt(rec.cap[cap]) : '') : state.flags.semRecorde ? 'sem recorde (save antigo)' : 'capítulo ' + fmt(capT)}</small>`;
    },
  };
}
