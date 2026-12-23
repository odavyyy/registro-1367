// O aviso de tela cheia que só aparece no iPhone (index.html).   node avisoiphone.mjs
import { abre } from './apoio.mjs';
let ruim = 0; const diz = (c, t) => { console.log((c ? 'ok    ' : 'FALHA ') + t); if (!c) ruim++; };
const finge = (ua, icone, cheia) => `Object.defineProperty(navigator,'userAgent',{get:()=>${JSON.stringify(ua)}});${icone ? "Object.defineProperty(navigator,'standalone',{get:()=>true});" : ''}${cheia ? '' : 'delete Element.prototype.requestFullscreen;delete Element.prototype.webkitRequestFullscreen;delete Element.prototype.webkitRequestFullScreen;'}`;
const IP = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Mobile/15E148 Safari/604.1';
const tem = j => j.jogo(() => !!document.getElementById('iosCheia'));
async function iphone(nome, w, h, locale, ua = IP) {
  const j = await abre({ q: 'cap=casa', toque: true, tela: { width: w, height: h }, locale, antes: finge(ua) });
  diz(await tem(j), nome + ': aparece'); await j.foto('aviso-iphone-' + w + (locale ? '-en' : '') + (ua === IP ? '' : '-app'));
  diz(await j.jogo(() => { const r = document.querySelector('#iosCheia button').getBoundingClientRect(), c = document.querySelector('#iosCheia>div'); return r.bottom <= innerHeight && r.height >= 44 && c.scrollHeight <= c.clientHeight + 1 && document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2).closest('#iosCheia') !== null; }), nome + ': cabe inteiro e o botão está livre');
  await j.page.tap('#iosCheia h2'); diz(!(await j.jogo(() => G.state.started)) && await tem(j), nome + ': tocar no aviso não começa o jogo');
  await j.page.tap('#iosCheia button'); diz(!(await tem(j)), nome + ': ENTENDI fecha');
  await j.page.reload(); await j.espera(() => window.G && G.L, 30000); diz(!(await tem(j)), nome + ': não volta sozinho');
  await j.page.tap('#appBox .c'); diz(await tem(j), nome + ': COMO abre de novo'); await j.page.tap('#iosCheia button');
  await j.jogo(() => G.E.telaCheia()); diz(await tem(j), nome + ': o botão de tela cheia também abre'); await j.page.tap('#iosCheia button');
  await j.comeca(); diz(true, nome + ': o jogo entra depois'); diz(!j.erros.length, nome + ': sem erros ' + j.erros.slice(0, 2)); await j.fecha();
}
async function sem(nome, ua, icone, cheia) { const j = await abre({ toque: true, tela: { width: 852, height: 393 }, antes: finge(ua, icone, cheia) }); diz(!(await tem(j)), nome + ': não aparece'); await j.fecha(); }
await Promise.all([iphone('iPhone deitado', 734, 331), iphone('iPhone em pé', 393, 660), iphone('iPhone SE em inglês', 568, 232, 'en-US', IP + ' Instagram 300.0')]);
await Promise.all([sem('iPhone pelo ícone', IP, true, false), sem('iPad', IP.replace(/iPhone/g, 'iPad'), false, true), sem('Samsung', 'Mozilla/5.0 (Linux; Android 15; SM-S921B) AppleWebKit/537.36 Chrome/140.0 Mobile Safari/537.36', false, true)]);
console.log(ruim ? ruim + ' falhas' : 'tudo certo'); process.exit(ruim ? 1 : 0);
