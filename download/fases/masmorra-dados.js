// A MASMORRA (v1.9.0): armas, melhorias, inimigos, salas e a conta de cada onda. Só dados e contas puras (testes/masmorra.mjs confere). Quem joga é o masmorra.js.
export const VIDA = 100;
// alc = alcance · arco = metade da abertura do golpe, em radianos · cd = intervalo · emp = empurrão · seq = multiplicador de cada golpe da sequência
export const ARMAS = {
  pente: { nome: 'Pente de Ouro', tipo: 'Espada', info: 'Golpes largos em sequência. O terceiro é o que dói.', dano: 13, alc: 2.15, arco: 1.05, cd: .36, emp: 1.6, seq: [1, 1, 1.9], cor: 0xffd23a, barras: [3, 3, 3], vari: ['Pente de Dente Novo', 'O terceiro golpe solta uma onda dourada.'] },
  espeto: { nome: 'Espeto do Serjão', tipo: 'Lança', info: 'Rápido, comprido e estreito. Fura mais de um em fila.', dano: 10, alc: 3.1, arco: .36, cd: .27, emp: .9, seq: [1, 1.1], cor: 0xffa040, barras: [2, 5, 4], vari: ['Espeto Duplo', 'Cada estocada acerta duas vezes.'] },
  colher: { nome: 'Colher da Fuga', tipo: 'Martelo', info: 'Lenta e pesada. Joga longe e deixa tonto.', dano: 31, alc: 2.3, arco: .95, cd: .78, emp: 4.6, seq: [1], cor: 0xd8a070, barras: [5, 1, 3], tonto: 1, vari: ['Colher de Ferro', 'A pancada racha o chão em volta.'] },
  goiaba: { nome: 'Máquina de Goiaba', tipo: 'À distância', info: 'Atira goiaba azeda. Oito tiros e recarrega sozinha.', dano: 9, alc: 15, arco: .2, cd: .25, emp: .7, seq: [1], cor: 0xff8fb1, pente: 8, recarga: 1.15, barras: [2, 4, 5], vari: ['Goiaba Tripla', 'Três goiabas por tiro.'] },
};
// f(m, R): m = o que a tentativa acumulou. max = quantas vezes pode aparecer · hab = ocupa o lugar da habilidade especial
export const MELHORIAS = [
  { id: 'farofa', nome: 'Farofa na Ponta', info: '+25% de dano.', ico: '💥', max: 5, f: m => { m.dano *= 1.25; } },
  { id: 'cafe', nome: 'Café de Naviraí', info: 'Ataca 18% mais rápido.', ico: '☕', max: 4, f: m => { m.vel *= 1.18; } },
  { id: 'doce', nome: 'Goiaba Doce', info: 'Cura metade da vida e aumenta o máximo em 20.', ico: '🍐', max: 9, f: (m, R) => { m.vida += 20; R.hp = Math.min(m.vida, R.hp + m.vida * .5); } },
  { id: 'azeda', nome: 'Goiaba Azeda', info: 'Seus golpes envenenam por 3 segundos.', ico: '🤢', max: 3, f: m => { m.veneno++; } },
  { id: 'nabuco', nome: 'Olho do Nabuco', info: '+18% de chance de golpe crítico, que dobra o dano.', ico: '👁', max: 3, f: m => { m.crit += .18; } },
  { id: 'espinho', nome: 'Espinhos do Ouriço', info: 'Esquivar por dentro de um inimigo machuca. Squik!', ico: '🦔', max: 3, f: m => { m.espinho++; } },
  { id: 'flegui', nome: 'Uper Fléguis', info: 'Anda 14% mais rápido e a esquiva vai mais longe.', ico: '👟', max: 3, f: m => { m.passo *= 1.14; m.esq *= 1.15; } },
  { id: 'aura', nome: 'Aura Distinta', info: 'Um escudo segura um golpe e volta depois de um tempo.', ico: '✨', max: 3, f: m => { m.aura++; } },
  { id: 'infinito', nome: 'Espetinho Infinito', info: 'Cada inimigo derrotado cura 3 de vida.', ico: '🍢', max: 3, f: m => { m.cura += 3; } },
  { id: 'fofoca', nome: 'Fofoca Expressa', info: 'O golpe passa de boca em boca: atinge mais um por perto.', ico: '💬', max: 2, f: m => { m.fofoca++; } },
  { id: 'bone', nome: 'Boné Virado', info: 'Esquivar na hora certa deixa o mundo devagar.', ico: '🧢', max: 1, f: m => { m.bone = 1; } },
  { id: 'vari', nome: '', info: '', ico: '⭐', max: 1, f: m => { m.vari = 1; } },   // o nome vem da arma
  { id: 'troca', nome: '', info: '', ico: '🎲', max: 2, f: () => {} },   // outra arma, sorteada na hora
  { id: 'fiufiu', nome: 'Habilidade: Fiu Fiu', info: 'Um assobio deixa todo mundo tonto.', ico: '🎵', max: 1, hab: 'fiufiu', f: m => { m.hab = 'fiufiu'; } },
  { id: 'grito', nome: 'Habilidade: ¡El Rosengo!', info: 'Um grito que machuca e empurra a sala inteira.', ico: '📣', max: 1, hab: 'grito', f: m => { m.hab = 'grito'; } },
  { id: 'orelha', nome: 'Habilidade: Cachorro Orelha', info: 'Ele vem, morde seis vezes e vai embora.', ico: '🐶', max: 1, hab: 'orelha', f: m => { m.hab = 'orelha'; } },
];
export const HAB = { fiufiu: { nome: 'FIU FIU', cd: 13 }, grito: { nome: '¡EL ROSENGO!', cd: 16 }, orelha: { nome: 'ORELHA', cd: 20 } };
// custo = quanto pesa no orçamento da onda · desde = primeira onda · atq = jeito de atacar · av = aviso antes do golpe (s) · rec = descanso depois
export const INIMIGOS = {
  peruca: { nome: 'PERUCA FUJONA', alt: .8, r: .36, hp: 17, vel: 2.5, dano: 8, pts: 10, custo: 1, desde: 1, atq: 'salto', av: .5, rec: .85, perto: 3.4, cor: '#e8b83a' },
  rato: { nome: 'FILHOTE DE RATA', alt: .62, r: .34, hp: 13, vel: 3.1, dano: 7, pts: 12, custo: 1, desde: 2, atq: 'corrida', av: .45, rec: .8, perto: 5.2, cor: '#a8a0a8' },
  cobrador: { nome: 'COBRADOR DE MASMORRA', alt: 1.45, r: .4, hp: 25, vel: 2, dano: 9, pts: 18, custo: 2, desde: 3, atq: 'moeda', av: .6, rec: 1.2, perto: 8, longe: 4.4, cor: '#a8d86a' },
  ossudo: { nome: 'OSSO TEIMOSO', alt: 1.75, r: .42, hp: 42, vel: 1.6, dano: 15, pts: 26, custo: 3, desde: 4, atq: 'pancada', av: .75, rec: 1.25, perto: 1.9, raio: 1.75, escudo: .35, cor: '#f0ead8' },
  abacaxi: { nome: 'CAPANGA ABACAXI', alt: 1.4, r: .46, hp: 36, vel: 1.55, dano: 17, pts: 28, custo: 3, desde: 6, atq: 'estouro', av: 1.05, rec: 1.5, perto: 2.1, raio: 2.5, cor: '#ffc83a' },
  sombra: { nome: 'SOMBRA DO PASSAREX', alt: 1.9, r: .4, hp: 32, vel: 0, dano: 16, pts: 36, custo: 4, desde: 8, atq: 'some', av: .62, rec: 1.3, perto: 99, raio: 1.8, cor: '#b06aff' },
  // chefes: um a cada cinco ondas, em roda
  rata: { nome: 'RATABRUMGA', chefe: 1, alt: 1.75, r: .8, hp: 300, vel: 2.3, dano: 15, pts: 250, atq: 'corridona', av: .7, rec: 1.6, perto: 9, cor: '#e86a7a' },
  sosia: { nome: 'O SÓSIA DO JERUALDO', chefe: 1, alt: 2.7, r: .85, hp: 420, vel: 1.5, dano: 18, pts: 350, atq: 'majestade', av: 1, rec: 1.6, perto: 5, raio: 3.4, cor: '#ffc83a' },
  passarex: { nome: 'O PASSAREX DO FUNDO', chefe: 1, alt: 3, r: .75, hp: 540, vel: 0, dano: 20, pts: 500, atq: 'assombro', av: .75, rec: 1.7, perto: 99, raio: 2.3, cor: '#ff6a5a' },
};
export const CHEFES = ['rata', 'sosia', 'passarex'];
// o jeito de cada onda: quem aparece mais
export const TEMAS = [
  { nome: 'ENXAME', p: { peruca: 4, rato: 4, cobrador: 1 } }, { nome: 'COBRANÇA', p: { cobrador: 4, peruca: 2, ossudo: 1 } }, { nome: 'OSSADA', p: { ossudo: 4, rato: 2, sombra: 1 } },
  { nome: 'SALADA DE FRUTA', p: { abacaxi: 4, peruca: 2, cobrador: 1 } }, { nome: 'ESCURIDÃO', p: { sombra: 4, rato: 3 } }, { nome: 'TODO MUNDO', p: { peruca: 1, rato: 1, cobrador: 1, ossudo: 1, abacaxi: 1, sombra: 1 } },
];
export const ehChefe = n => n % 5 === 0;
export const temMelhoria = n => n % 2 === 1 || ehChefe(n);   // depois das ondas ímpares e de todo chefe
// quanto a onda n aperta. Cresce para sempre; os avisos encurtam, mas nunca abaixo de 60%
export const aperto = n => ({ hp: 1 + .1 * (n - 1) + .006 * (n - 1) ** 2, dano: 1 + .05 * (n - 1), vel: Math.min(1.4, 1 + .016 * (n - 1)), av: Math.max(.6, 1 - .017 * (n - 1)), juntos: Math.min(8, 3 + Math.floor(n / 2.5)) });
export function montaOnda(n, U = Math.random, ultimo = '') {
  const pode = k => INIMIGOS[k].desde && INIMIGOS[k].desde <= n, chefe = ehChefe(n) ? CHEFES[(n / 5 - 1) % CHEFES.length] : null;
  const temas = TEMAS.filter(t => t.nome !== ultimo && Object.keys(t.p).filter(pode).length >= Math.min(2, n) && pode(Object.keys(t.p)[0])), tema = temas.length ? temas[U() * temas.length | 0] : TEMAS[0];
  let orc = chefe ? Math.max(0, (n - 5) * .7) : 3 + n * 1.35; const fila = [], op = Object.entries(tema.p).filter(([k]) => pode(k));
  while (orc >= 1 && fila.length < 40) { const da = op.filter(([k]) => INIMIGOS[k].custo <= orc); if (!da.length) break; let s = U() * da.reduce((a, [, p]) => a + p, 0), q = da[0][0]; for (const [k, p] of da) { s -= p; if (s <= 0) { q = k; break; } } fila.push(q); orc -= INIMIGOS[q].custo; }
  return { n, chefe, tema: chefe ? 'CHEFE' : tema.nome, fila };
}
export function sorteia(R, U = Math.random, q = 3) {   // três cartas diferentes; a variação da arma aparece mais cedo ou mais tarde
  const da = MELHORIAS.filter(x => (R.pego[x.id] || 0) < x.max && !(x.hab && R.m.hab === x.hab)), r = []; const p = x => x.id === 'vari' ? 1.6 : x.hab ? (R.m.hab ? .25 : .8) : x.id === 'doce' ? (R.hp < R.m.vida * .5 ? 3 : 1) : x.id === 'troca' ? .5 : 1;
  while (r.length < q && da.length) { let s = U() * da.reduce((a, x) => a + p(x), 0), i = 0; for (; i < da.length - 1; i++) { s -= p(da[i]); if (s <= 0) break; } const x = da.splice(i, 1)[0]; r.push(x); if (x.hab) for (let k = da.length - 1; k >= 0; k--) if (da[k].hab) da.splice(k, 1); }
  return r;
}
// as salas: w × d (metros), pilares [x, z, raio], blocos [x, z, w, d, altura], tochas [x, z] (quatro). Cada onda sorteia uma, espelha ou não, e troca o entulho
export const SALAS = [
  { id: 'pilares', nome: 'O SALÃO DOS PILARES', w: 17, d: 17, pilares: [[-4.2, -4.2, .7], [4.2, -4.2, .7], [-4.2, 3.4, .7], [4.2, 3.4, .7]], blocos: [], tochas: [[-7.8, 0], [7.8, 0], [-5.4, -7.8], [5.4, -7.8]], cor: ['#4a4468', '#5a5478', '#2e2a44', 0xffa050] },
  { id: 'poco', nome: 'O POÇO SEM FUNDO', w: 16, d: 18, pilares: [], blocos: [[0, -1, 4, 4, 0]], tochas: [[-7.3, -5], [7.3, -5], [-7.3, 5], [7.3, 5]], cor: ['#345058', '#40626a', '#1c3038', 0x60e0d0], poco: 1 },
  { id: 'adega', nome: 'A ADEGA DO CARECA', w: 19, d: 14, pilares: [], blocos: [[-5.4, -2.6, 1.3, 4.6, 1.5], [5.4, -2.6, 1.3, 4.6, 1.5], [0, 1.6, 3.4, 1.1, 1.1]], tochas: [[-8.8, 3.6], [8.8, 3.6], [-3.2, -6.3], [3.2, -6.3]], cor: ['#5a4030', '#6a4e3a', '#33241a', 0xffb060], barris: 9 },
  { id: 'cripta', nome: 'A CRIPTA DOS PENTES', w: 14, d: 20, pilares: [[-3.4, -6, .5], [3.4, -6, .5], [-3.4, -1.4, .5], [3.4, -1.4, .5], [-3.4, 3.4, .5], [3.4, 3.4, .5]], blocos: [], tochas: [[-6.3, -4], [6.3, -4], [-6.3, 4], [6.3, 4]], cor: ['#4e3a5a', '#60486c', '#2c1e36', 0xc08aff], tumbas: 1 },
  { id: 'cruz', nome: 'A ENCRUZILHADA', w: 18, d: 18, pilares: [], blocos: [[-6.6, -6.6, 4.8, 4.8, 3.4], [6.6, -6.6, 4.8, 4.8, 3.4], [-6.6, 6.6, 4.8, 4.8, 3.4], [6.6, 6.6, 4.8, 4.8, 3.4]], tochas: [[-8.2, 0], [8.2, 0], [-3.4, -8.2], [3.4, -8.2]], cor: ['#58443a', '#6c5448', '#30241e', 0xff8a50] },
  { id: 'trono', nome: 'O TRONO VAZIO', w: 20, d: 20, pilares: [[-7, -5, .8], [7, -5, .8], [-7, 4, .8], [7, 4, .8]], blocos: [], tochas: [[-9.2, -1], [9.2, -1], [-5, -9.2], [5, -9.2]], cor: ['#5a2e3a', '#6e3a48', '#301820', 0xff6a50], chefe: 1 },
];
export const pontosDe = (tipo, n) => Math.round(INIMIGOS[tipo].pts * (1 + .06 * (n - 1)));
export const pontosOnda = (n, limpa) => 40 + n * 12 + (limpa ? 50 : 0);
