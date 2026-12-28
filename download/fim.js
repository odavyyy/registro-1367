// O encerramento da campanha (v1.0), comum aos quatro finais: anota o final, apaga o save, rola os créditos e mostra o resultado.
import { abrirCreditos } from './creditos.js';
export const FINAIS = {
  A: ['FINAL A · FITA EJETADA', 'A fita saiu. Eles também. E, lá longe, alguém assobiou.'],
  B: ['FINAL B · CONEXÃO PERDIDA', 'Você venceu, e não sobrou nada. O mundo desta fita foi APAGADO, com todo mundo que estava nele.'],
  C: ['FINAL C · REGISTRO 1368', 'Você desligou a TV. Alguém continua gravando.'],
  D: ['FINAL D · ELE NUNCA FOI MAU', 'Final secreto do tempo. Você voltou a 1491 e salvou o bando. Agora o fiu fiu é só um oi.'],
};
export function marcaFinal(F, E) {
  let got = []; try { got = JSON.parse(localStorage.getItem('registro1367-finais')) || []; } catch (e) {}
  if (!got.includes(F) && !(E && E.sessaoCap && E.sessaoCap())) { got.push(F); try { localStorage.setItem('registro1367-finais', JSON.stringify(got)); } catch (e) {} }
  return got;
}
// o: { texto (linha do meio), faq: [[pergunta, resposta], ...] }
export function terminaCampanha(E, F, o = {}) {
  const S = E.state, T = FINAIS[F], got = marcaFinal(F, E);
  E.META.zerou = true; E.salvarMeta();
  E.conquista('final_' + F.toLowerCase());
  if (E.ferro && E.ferro()) E.conquista('ferro');
  const pistas = ['recorte', 'diario', 'colorir'].filter(k => S.clues[k]).length, nConq = Object.keys(E.META.conq).length;
  const ferro = E.ferro && E.ferro(), corrida = E.sr.zerou(), tempo = S.flags.t || 0;
  E.clearSave();
  const px = (() => { const c = document.createElement('canvas'); c.width = 240; c.height = 340; const g = c.getContext('2d'); g.translate(120, 330); g.scale(.42, .42); window.drawPassarex(g, 1.6, {}); return c.toDataURL(); })();
  // primeiro os créditos; o resultado do final fica por trás, pra quem quiser ver
  abrirCreditos(E, { aoMenu: () => E.voltarMenu(), aoResultado: () => {} });
  E.end(`<div class="fimBox">
    <h1>■ ${T[0]}</h1><p>${T[1]}</p>${o.texto ? `<p class="dim">${o.texto}</p>` : ''}${ferro ? '<p><b>⛓ ALMA DE FERRO</b></p>' : ''}
    <div class="stats"><span>⏱ ${Math.floor(tempo / 60)}:${(tempo % 60).toFixed(2).padStart(5, '0')}${corrida && corrida.novo ? ' · RECORDE' : ''}</span><span>${E.dif().nome}</span><span>Pistas ${pistas}/3</span><span>Penas ${S.penas}/3</span><span>Ele te notou ${S.noticed}x</span><span>Segredos ${E.ovosAchados()}/${E.OVOS_TOTAL}</span><span>🪙 ${E.totalMoedas()}</span><span>🏆 ${nConq}/${E.CONQ.length}</span></div>
    <p>Finais encontrados: ${got.filter(f => f !== 'D').length}/3${got.includes('D') ? ' + ★ o final do tempo' : ''}</p>
    <p class="dim"><b>QUER MAIS?</b> Cada campanha nova pergunta a dificuldade. O PESADELO é outro jogo.</p>
    <p class="dim"><b>SKINS LIBERADAS</b>: troque no menu em “Skins e roupas”.</p>
    <p class="codigo">🔑 Perdeu o save? No menu, vá em <b style="font-size:1em;letter-spacing:0">CAPÍTULOS</b> → <b style="font-size:1em;letter-spacing:0">TENHO UM CÓDIGO</b> e digite <b>1367</b>. Libera tudo de novo.</p>
    ${E.promo}
    <details><summary>Créditos, bugs e tira-dúvidas</summary>
      <div style="text-align:center"><img src="${px}" alt="Passarex" style="height:120px;image-rendering:pixelated">
      <h2 style="margin:.2em 0">REGISTRO 1367 · um jogo do Arquivo Passarex</h2>
      <p><b>Feito por oDavyy e Os Bacanos</b> (turma 1025A · IFMS Campus Naviraí), com Claude Code.<br>Passarex, o Clubex e toda a lore são d’Os Bacanos. Obrigado por jogar.</p>
      <p class="dim">Achou um bug? <a href="https://github.com/odavyyy/registro-1367/issues/new?template=bug.yml" target="_blank" rel="noopener">Relate aqui</a>.</p></div>
      ${(o.faq || []).length ? `<h3 style="color:#ffd94a;font-weight:400;margin:.6em 0 .2em">Tira-dúvidas: por que cada coisa está no jogo</h3>${o.faq.map(f => `<p><b>${f[0]}</b><br>${f[1]}</p>`).join('')}` : ''}
    </details></div>
    <div class="fimBtns"><button data-fim="1">⌂ VOLTAR AO MENU <small>[R]</small></button></div>`, { semMusica: true });
}
