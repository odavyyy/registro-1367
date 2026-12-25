// Créditos: os dados (os mesmos do site) e a rolagem do fim do jogo, com música própria e o elenco aprontando.
export const SECOES = [
  ['PERSONAGENS E CRIAÇÃO', [
    ['El Rosengo', 'Personagem: Gustavo · Nome: Davy', 'rosengo', 'Cadê meu boné?'],
    ['Acerolitos', 'Criação de José Cícero', 'acerolito', 'Que isso? Meu nome subindo!'],
    ['Homem-Distinto', 'Criação de Gustavo', 'homemDistinto', 'Eu sei.'],
    ['RataBrumga', 'Criação de Gustavo', 'ratabrumga', 'Passei pelo duto dos créditos.'],
    ['Passarex', 'Criação de Gustavo · Rosto de Luís Eduardo', 'passarex', 'fiu fiu.'],
    ['Mago e Macaco', 'Criação de Gustavo e José Cícero', 'mago macaco', 'Abracadabra! | Uh uh, cadê a banana?'],
    ['Pássaro das Esferas', 'Criação de Gustavo', 'passaroEsferas', 'Já ganhei prêmio, tá?'],
    ['Orelha', 'Criação de Davy', 'orelha', 'Au au!'],
    ['Fungurururururusususuup (UpperFlags)', 'Design: Gustavo · Idealização: Davy · Nome “UpperFlags”: Marcão da Calçaria', 'uperFleguis', 'Fala meu nome três vezes. Duvido.'],
    ['Douradex', 'Personagem: Gustavo · Base visual: Luís Eduardo', 'douradex', 'Confia: o nome maior é o meu.'],
    ['Carambufa Bibilulu', 'Criação de Gustavo', 'bibilulu', 'Bibilulú! (clica em mim)'],
    ['Bicho que Sabe', 'Criação de Gustavo e Davy', 'bicho', 'Eu sabia que você ia ler até aqui.'],
  ]],
  ['DESENVOLVIMENTO E PRODUÇÃO', [
    ['Roteiro, ideia e atmosfera', 'Davy e Gustavo (vídeo do Passarex original)'],
    ['Direção e arte', 'Davy'],
    ['Desenvolvimento com Claude Code', 'Davy'],
    ['Level design, polimento, atualizações e bugs', 'Davy', 'serjao', 'Bug? Que bug?'],
    ['Site e hospedagem', 'Davy'],
    ['Iniciativa, investimento e marketing', 'Davy'],
    ['Vozes', 'Sintéticas, geradas localmente no VoiceStudio'],
    ['Voz do Prof. Victor Hugo e do Prof. Edy', 'A deles mesmos, com autorização'],
    ['Agradecimento', 'Ao Claude', null, null],
  ]],
  ['AGRADECIMENTOS ESPECIAIS', [
    ['Guilherme (Rosinha) e Kaiky', 'Pela bênção para adicionar o Ted', 'ted', 'Valeu, Rosinha! Valeu, Kaiky!'],
    ['Eduardo Yamanaka', 'Primeiro speedrunner do jogo', 'acerolito', 'Ele passou correndo!', 'corre'],
    ['Luís Eduardo', 'Por ceder seu rosto para o Passarex e o Douradex', 'passarex douradex', 'Belo rosto. | Confia, belo mesmo.'],
    ['Prof. Victor Hugo e Prof. Edy', 'Por não processarem a gente por usar a voz deles e, de quebra, por às vezes transmitirem seus conhecimentos aos Bacanos durante as aulas', 'profVictor profEdy', 'É Victor! | Próxima pergunta.'],
  ]],
];

import { colabHTML, colaboradores } from './apoio.js';
export const listaHTML = () => SECOES.map(([t, itens]) => `<h3>${t}</h3>` + itens.map(i => `<p><b>${i[0]}</b><br>${i[1]}</p>`).join('')).join('');

function bolha() {
  const c = document.createElement('canvas'); c.width = c.height = 96; const g = c.getContext('2d');
  g.fillStyle = 'rgba(160,230,255,.22)'; g.beginPath(); g.arc(48, 48, 45, 0, 7); g.fill();
  g.fillStyle = '#6a7a34'; g.beginPath(); g.ellipse(48, 72, 14, 18, 0, 0, 7); g.fill();
  g.fillStyle = '#8a9a44'; g.beginPath(); g.ellipse(48, 42, 25, 22, 0, 0, 7); g.fill();
  for (const x of [37, 59]) { g.fillStyle = '#e8d8a0'; g.beginPath(); g.arc(x, 44, 9.5, 0, 7); g.fill(); g.fillStyle = '#3a1410'; g.beginPath(); g.arc(x, 44, 8, 0, 7); g.fill(); g.fillStyle = '#fff'; g.fillRect(x - 4, 39, 3, 3); }
  g.strokeStyle = '#ff9cdc'; g.lineWidth = 2; g.beginPath(); g.arc(48, 48, 45, 0, 7); g.stroke();
  return c;
}

// música própria: valsinha de caixinha, composta aqui mesmo (sai o assobio de vez em quando)
function trilha(vol) {
  const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return () => {};
  const a = new AC(), m = a.createGain(); m.gain.value = vol; m.connect(a.destination); a.resume();
  const hz = n => 440 * Math.pow(2, (n - 69) / 12);
  const nota = (n, t, d, v, tipo, ate) => { const o = a.createOscillator(), g = a.createGain(); o.type = tipo; o.frequency.setValueAtTime(hz(n), t); if (ate) o.frequency.exponentialRampToValueAtTime(hz(ate), t + d * .8); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .02); g.gain.exponentialRampToValueAtTime(.0005, t + d); o.connect(g); g.connect(m); o.start(t); o.stop(t + d + .05); };
  const ACORDES = [[48, 64, 67], [45, 60, 64], [41, 60, 65], [43, 59, 62], [48, 64, 67], [40, 59, 64], [41, 60, 65], [43, 62, 65]];
  const MELODIA = [[76, 0, 79], [76, 74, 72], [77, 0, 81], [79, 0, 74], [76, 79, 84], [83, 0, 79], [81, 79, 77], [74, 76, 74], [72, 76, 79], [81, 0, 76], [77, 79, 81], [83, 81, 79], [84, 0, 83], [79, 0, 76], [77, 76, 74], [72, 0, 0]];
  const T = .34; let c = 0, prox = a.currentTime + .1;
  const id = setInterval(() => {
    while (prox < a.currentTime + .6) {
      const ac = ACORDES[c % 8], mel = MELODIA[c % 16];
      nota(ac[0], prox, T * 2.6, .22, 'triangle'); for (const k of [1, 2]) { nota(ac[1], prox + T * k, T * .8, .05, 'square'); nota(ac[2], prox + T * k, T * .8, .05, 'square'); }
      mel.forEach((n, k) => n && nota(n, prox + T * k, T * (mel[k + 1] === 0 ? 1.9 : 1), .13, 'triangle'));
      if (c % 16 === 15) { nota(88, prox + T, .22, .07, 'sine', 95); nota(88, prox + T * 1.9, .35, .07, 'sine', 84); }
      prox += T * 3; c++;
    }
  }, 150);
  return () => { clearInterval(id); m.gain.setTargetAtTime(0, a.currentTime, .2); setTimeout(() => a.close(), 700); };
}

export function abrirCreditos(E, { aoMenu, aoResultado } = {}) {
  if (document.getElementById('rolagem')) return;
  try { document.exitPointerLock && document.exitPointerLock(); } catch (e) {}
  const ov = document.createElement('div'); ov.id = 'rolagem';
  const arte = n => n.split(' ').map(k => `<canvas class="boneco" data-n="${k}" width="120" height="150"></canvas>`).join('');
  let lado = 0;
  const corpo = SECOES.map(([t, itens]) => `<h3>${t}</h3>` + itens.map(([nome, quem, art, fala, gag]) => {
    const l = art ? (lado++ % 2 ? 'dir' : 'esq') : '';
    return `<div class="cred ${l} ${gag || ''}">${art ? `<div class="arte">${arte(art)}<span class="fala">${(fala || '').split('|')[0]}</span></div>` : ''}<div class="txt"><b>${nome}</b><span>${quem}</span></div></div>`;
  }).join('')).join('');
  ov.innerHTML = `<style>
  #rolagem{position:fixed;inset:0;z-index:55;background:#040308;color:#f2ecd8;font-family:'VT323',monospace;overflow:hidden;user-select:none;-webkit-user-select:none;touch-action:none;cursor:pointer}
  #rolagem .fita{position:absolute;left:0;right:0;top:0;text-align:center;will-change:transform;padding:0 14px}
  #rolagem h1{font-weight:400;font-size:clamp(36px,9vmin,76px);margin:0;color:#ffd94a;letter-spacing:.06em}
  #rolagem h3{font-weight:400;font-size:clamp(24px,5vmin,38px);color:#ff8f6a;margin:2.4em 0 .6em;letter-spacing:.08em}
  #rolagem .cred{display:flex;flex-direction:column;align-items:center;gap:8px;max-width:760px;margin:0 auto 7vh}
  #rolagem .cred.esq,#rolagem .cred.dir{flex-direction:row;justify-content:center;gap:22px}
  #rolagem .cred.dir{flex-direction:row-reverse}
  #rolagem .txt{flex:1;max-width:460px;line-height:1.25} #rolagem .txt b{display:block;font-weight:400;font-size:clamp(24px,4.8vmin,36px);overflow-wrap:anywhere} #rolagem .txt span{font-size:clamp(19px,3.6vmin,26px);color:#c8c0e0}
  #rolagem .arte{position:relative;display:flex;gap:4px;justify-content:center;min-width:130px;flex-shrink:0}
  #rolagem .boneco{width:clamp(62px,14vmin,120px);height:clamp(78px,17.5vmin,150px);image-rendering:pixelated;animation:pula 1.4s ease-in-out infinite;transition:transform .35s}
  #rolagem .boneco+.boneco{animation-delay:.35s} #rolagem .boneco.giro{transform:rotate(360deg) scale(1.25)}
  #rolagem .fala{position:absolute;bottom:100%;left:50%;transform:translateX(-50%) scale(0);width:max-content;max-width:210px;background:#fff;color:#17121a;border-radius:10px;padding:3px 10px;font-size:19px;line-height:1.1;transition:transform .25s cubic-bezier(.3,1.8,.5,1)}
  #rolagem .vivo .fala{transform:translateX(-50%) scale(1)}
  #rolagem .esq .arte{animation:entraE .8s both paused} #rolagem .dir .arte{animation:entraD .8s both paused} #rolagem .vivo .arte{animation-play-state:running}
  #rolagem .corre.vivo .arte{animation:corre 2.6s linear 1}
  @keyframes pula{50%{translate:0 -9px}} @keyframes entraE{from{translate:-60vw 0;rotate:-40deg}} @keyframes entraD{from{translate:60vw 0;rotate:40deg}}
  @keyframes corre{0%{translate:-90vw 0}45%{translate:90vw 0}46%{translate:-90vw 0}100%{translate:0 0}}
  #rolagem .solto{position:absolute;pointer-events:none;image-rendering:pixelated}
  #rolagem .dica{position:absolute;left:12px;bottom:8px;font-size:17px;opacity:.55}
  #rolagem .pula{position:absolute;right:12px;bottom:10px;font:inherit;font-size:19px;background:rgba(255,255,255,.08);color:#f2ecd8;border:2px solid rgba(255,255,255,.3);border-radius:8px;padding:8px 16px;cursor:pointer}
  #rolagem .final{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:safe center;overflow:auto;touch-action:pan-y;gap:12px;text-align:center;padding:60px 14px 20px;animation:surge 1.2s both}
  #rolagem .final .turma{display:flex;flex-wrap:wrap;justify-content:center;gap:2px;max-width:860px} #rolagem .final .boneco{width:clamp(44px,10vmin,84px);height:clamp(55px,12.5vmin,105px)}
  #rolagem .final p{margin:0;font-size:clamp(19px,3.8vmin,28px)}
  #rolagem .final button{font:inherit;font-size:clamp(23px,4.6vmin,32px);padding:10px 30px;border-radius:8px;border:2px solid #ffd94a;background:#ffd94a;color:#1a1300;cursor:pointer;flex-shrink:0}
  #rolagem .final button.sec{background:none;color:#f2ecd8;border-color:rgba(255,255,255,.35);font-size:20px;padding:6px 18px}
  @keyframes surge{from{opacity:0}}
  @media (max-width:560px){#rolagem .cred.esq,#rolagem .cred.dir{flex-direction:column}#rolagem .arte{margin-top:34px}}
  </style><div class="fita"><h1>REGISTRO 1367</h1><p style="font-size:24px;color:#c8c0e0">um jogo do Arquivo Passarex</p>${corpo}${colaboradores().nomes.length ? `<h3>COLABORADORES</h3><div class="cred"><div class="txt">${colabHTML()}</div></div>` : ''}<div class="cred" style="margin-top:30vh"><div class="txt"><b>E obrigado a você, por atravessar os Portões.</b><span>Passarex, o Clubex e toda a lore pertencem a Os Bacanos.</span></div></div></div><div class="dica">segure pra acelerar · clique nos personagens</div><button class="pula">PULAR ▶▶</button>`;
  document.body.appendChild(ov);
  const imagens = {};
  function pinta(c) {
    const n = c.dataset.n, g = c.getContext('2d');
    const poe = (src, asp) => { const h = Math.min(c.height, c.width / asp), w = h * asp; g.clearRect(0, 0, c.width, c.height); g.drawImage(src, (c.width - w) / 2, c.height - h, w, h); };
    if (n === 'bibilulu') return poe(bolha(), 1);
    if (n === 'profVictor' || n === 'profEdy') { const b = document.createElement('canvas'); b.width = 240; b.height = 330; const q = b.getContext('2d'); q.translate(120, 316); q.scale(.42, .42); window[n === 'profEdy' ? 'drawEdy' : 'drawVitor'](q, 1.5, {}); return poe(b, 240 / 330); }
    const ci = imagens[n] || (imagens[n] = E.clubImg(n)); ci.ready.then(r => poe(r.img, r.aspect));
  }
  ov.querySelectorAll('canvas.boneco').forEach(pinta);
  const volume = Math.max(0, Math.min(1, (E.OPT ? E.OPT.vol * E.OPT.music : .6))) * .8;
  const para = trilha(volume);
  const fita = ov.querySelector('.fita'), creds = [...ov.querySelectorAll('.cred')];
  let y = innerHeight * .82, rapido = false, raf = 0, ant = performance.now(), fim = false, proxGag = 6;
  function gag() {   // brincadeiras no meio do caminho
    const r = (Math.random() * 4) | 0;
    const solta = (nome, estilo, quadros, ms) => { const c = document.createElement('canvas'); c.className = 'solto'; c.dataset.n = nome; c.width = 120; c.height = 150; c.style.cssText = estilo; ov.appendChild(c); pinta(c); c.animate(quadros, { duration: ms, easing: 'ease-in-out', fill: 'both' }).onfinish = () => c.remove(); };
    if (r === 0) solta('passarex', 'right:-130px;top:38%;width:130px', [{ translate: '0 0', rotate: '-25deg' }, { translate: '-90px 0', rotate: '-25deg', offset: .3 }, { translate: '-90px 0', rotate: '-25deg', offset: .75 }, { translate: '0 0', rotate: '-25deg' }], 3600);
    if (r === 1) solta('ratabrumga', 'left:-140px;bottom:6px;width:110px', [{ translate: '0 0' }, { translate: 'calc(100vw + 280px) 0' }], 2600);
    if (r === 2) solta('bibilulu', 'left:8%;bottom:-120px;width:90px', [{ translate: '0 0' }, { translate: '40px -50vh' }, { translate: '-20px calc(-100vh - 260px)' }], 7000);
    if (r === 3) { fita.animate([{ rotate: '0deg' }, { rotate: '-5deg' }, { rotate: '4deg' }, { rotate: '0deg' }], { duration: 900 }); solta('macaco', 'left:2%;top:-160px;width:90px', [{ translate: '0 0' }, { translate: '0 calc(100vh + 320px)', rotate: '540deg' }], 3000); }
  }
  function laco(t) {
    raf = requestAnimationFrame(laco); const dt = Math.min(.05, (t - ant) / 1000); ant = t;
    y -= dt * Math.max(38, innerHeight * .085) * (rapido ? 6 : 1); fita.style.transform = `translateY(${y}px)`;
    for (const c of creds) if (!c.classList.contains('vivo')) { const r = c.getBoundingClientRect(); if (r.top < innerHeight * .86 && r.bottom > 0) c.classList.add('vivo'); }
    proxGag -= dt; if (proxGag <= 0) { proxGag = 8 + Math.random() * 6; gag(); }
    if (y + fita.offsetHeight < innerHeight * .35) acaba();
  }
  function acaba() {
    if (fim) return; fim = true; cancelAnimationFrame(raf);
    ov.querySelectorAll('.fita,.dica,.pula,.solto').forEach(e => e.remove()); ov.style.cursor = 'default';
    const turma = ['rosengo', 'acerolito', 'homemDistinto', 'ratabrumga', 'passarex', 'mago', 'macaco', 'passaroEsferas', 'orelha', 'uperFleguis', 'douradex', 'bibilulu', 'bicho', 'ted', 'serjao', 'profVictor', 'profEdy'];
    const d = document.createElement('div'); d.className = 'final';
    d.innerHTML = `<h1>FIM</h1><div class="turma">${arte(turma.join(' '))}</div><p>OBRIGADO POR JOGAR!</p><p style="color:#c8c0e0">fiu fiu.</p><p style="font-size:19px;color:#aaa395">curtiu? ajude o projeto: <a class="apoioLink" style="color:#ffd94a" href="https://tipa.ai/oDavyy" target="_blank" rel="noopener">tipa.ai/oDavyy</a></p><button data-a="menu">VOLTAR AO MENU</button>${aoResultado ? '<button class="sec" data-a="res">ver o resultado do meu final</button>' : ''}`;
    ov.appendChild(d); d.querySelectorAll('canvas').forEach(pinta);
  }
  function fecha(depois) { cancelAnimationFrame(raf); removeEventListener('keydown', tecla, true); removeEventListener('keyup', solta, true); para(); ov.remove(); depois && depois(); }
  const tecla = e => {
    if (e.code === 'KeyG') return; e.stopPropagation(); e.preventDefault();
    if (fim) { if (e.code === 'Enter' && !e.repeat) fecha(aoMenu); return; }
    if (e.code === 'Escape') acaba(); else rapido = true;
  };
  const solta = () => { rapido = false; };
  addEventListener('keydown', tecla, true); addEventListener('keyup', solta, true);
  ov.addEventListener('pointerdown', e => {
    if (e.target.classList.contains('pula')) return acaba();
    const a = e.target.dataset.a; if (a) return;
    if (e.target.classList.contains('boneco')) { const c = e.target; c.classList.toggle('giro'); const cr = c.closest('.cred'); if (cr) { const falas = cr.querySelector('.fala'); const todas = SECOES.flatMap(s => s[1]).find(i => i[0] === cr.querySelector('b').textContent); if (falas && todas && todas[3]) { const f = todas[3].split('|'); falas.textContent = f[[...cr.querySelectorAll('.boneco')].indexOf(c) % f.length].trim(); } cr.classList.add('vivo'); } E.tone && E.tone(500 + Math.random() * 600, .12, .06, 'square'); return; }
    if (!fim) rapido = true;
  });
  ov.addEventListener('pointerup', solta); ov.addEventListener('pointercancel', solta);
  ov.addEventListener('click', e => { e.stopPropagation(); const a = e.target.dataset.a; if (a === 'menu') fecha(aoMenu); if (a === 'res') fecha(aoResultado); });
  raf = requestAnimationFrame(laco);
  return { acaba };
}
