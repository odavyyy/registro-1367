// Levanta TODAS as falas do jogo lendo o código (árvore sintática, sem rodar o jogo). Usado por auditoria-audio.mjs e pela geração da dublagem.
// Cada fala: { quem, txt, id, tipo: 'dialogo' | 'voz', arq, linha, dinamica }   dinamica = tem um pedaço que só existe com o jogo rodando
import fs from 'fs'; import path from 'path'; import { parse } from 'acorn'; import { ancestor, simple, full } from 'acorn-walk';
import { ACUSA, discurso, lembra } from '../download/fases/juizo-falas.js';
export const DL = new URL('../download/', import.meta.url);
export const idFala = s => { let h = 5381; for (const c of s) h = (Math.imul(h, 33) ^ c.codePointAt(0)) >>> 0; return 'f_' + h.toString(16).padStart(8, '0'); };
// quem aparece em tabelas (elenco dos finais, da festa, dos pedestais)
export const ELENCO = /^(SERJÃO|EL ROSENGO|EL LARENJO|ACEROLITO|MACACO|MAGO|PÁSSARO|MARCÃO|BICHO|O BICHO|PROF|MANUEL|DOURADEX|COLOMBO|TONHO|RATABRUMGA|TED$|CACHORRO ORELHA|ORELHA|PASSAREX|HOMEM-DISTINTO|MAGNIFIC|DAVYY|LUIS|GUSTAVO|DONA|MESTRE|SEU |DJ |MC )/;
export const SEM_VOZ = /^(VOCÊ|VOCE)$/;   // o protagonista não tem voz: decisão do Davy
const FURO = '\u0001';
const GRUPO = 8;   // maior grupo com voz gravada nas falas que contam pessoas
// as 3 primeiras culpas que a pior rota pode juntar num save (mesma ordem de culpas(), em escolhas.js): 74 combinações
export function lembrancas() {
  const r = new Set(), vila = ['vila_pat', 'vila_ped', 'vila_fof', 'vila_col', 'vila_per'], rotas = [['douradex'], ...['upper_jura', 'upper', 'upper_fuga'].flatMap(u => [[u], [u, 'descalco']]), ['bicho'], ['bicho', 'bicho_mentira']];
  for (const a of [['serjao'], ['bone'], ['serjao', 'bone']]) for (const c of [[], ['cida']]) for (const ro of rotas) for (const v of [[], ...vila.map(x => [x])]) { const l = [...a, ...c, ...ro, ...v]; if (l.length >= 3 && (c.length || v.length || a.length === 2)) r.add(l.slice(0, 3).join()); }
  return [...r].map(x => x.split(','));
}
export function levanta() {
  const arqs = [...fs.readdirSync(DL).filter(f => f.endsWith('.js') && !/^i18n|^sw\.js|three/.test(f)), ...fs.readdirSync(new URL('fases/', DL)).filter(f => f.endsWith('.js')).map(f => 'fases/' + f)];
  const out = new Map(), naoLidas = [], lixo = [], mods = {};
  for (const a of arqs) { const src = fs.readFileSync(new URL(a, DL), 'utf8'); try { mods[a] = { ast: parse(src, { ecmaVersion: 'latest', sourceType: 'module', locations: true }), src }; } catch (e) { mods[a] = { ast: parse(src, { ecmaVersion: 'latest', sourceType: 'script', locations: true }), src }; } }
  // nomes → valor (por arquivo; com importações)
  for (const m of Object.values(mods)) { m.nomes = new Map(); m.imp = new Map();
    full(m.ast, n => { if (n.type === 'VariableDeclarator' && n.init && n.id.type === 'Identifier') { if (!m.nomes.has(n.id.name)) m.nomes.set(n.id.name, []); m.nomes.get(n.id.name).push(n.init); } if (n.type === 'FunctionDeclaration') m.nomes.set(n.id.name, [n]);
      if (n.type === 'VariableDeclarator' && n.init && n.id.type === 'ArrayPattern' && n.init.type === 'ArrayExpression') n.id.elements.forEach((e, i) => { if (e && e.type === 'Identifier' && n.init.elements[i]) m.nomes.set(e.name, [n.init.elements[i]]); });
      if (n.type === 'ImportDeclaration') for (const s of n.specifiers) m.imp.set(s.local.name, n.source.value); }); }
  const busca = (arq, nome) => { const m = mods[arq]; if (m.nomes.has(nome)) return m.nomes.get(nome).map(n => [n, arq]); if (m.imp.has(nome)) { const alvo = path.posix.normalize(path.posix.join(path.posix.dirname(arq), m.imp.get(nome))); if (mods[alvo] && mods[alvo].nomes.has(nome)) return mods[alvo].nomes.get(nome).map(n => [n, alvo]); } return []; };
  // todos os textos possíveis de uma expressão
  function textos(n, arq, amb = {}, prof = 0) {
    if (!n || prof > 9) return [FURO];
    const T = x => textos(x, arq, amb, prof + 1);
    switch (n.type) {
      case 'Literal': return [n.value === null ? '' : String(n.value)];
      case 'TemplateLiteral': { let r = [n.quasis[0].value.cooked]; n.expressions.forEach((e, i) => { const op = T(e).slice(0, 12); r = r.flatMap(a => op.map(b => a + b + n.quasis[i + 1].value.cooked)).slice(0, 48); }); return r; }
      case 'ConditionalExpression': return [...T(n.consequent), ...T(n.alternate)];
      case 'LogicalExpression': return [...T(n.left), ...T(n.right)].filter(t => t !== FURO || n.operator === '&&');
      case 'BinaryExpression': if (n.operator === '+') { const a = T(n.left), b = T(n.right); return a.flatMap(x => b.map(y => x + y)).slice(0, 48); } return [FURO];
      case 'Identifier': { if (amb[n.name]) return amb[n.name]; const b = busca(arq, n.name); return b.length ? b.flatMap(([x, q]) => x.type === 'FunctionDeclaration' || x.type.includes('Function') ? [FURO] : textos(x, q, {}, prof + 1)) : [FURO]; }
      case 'ArrayExpression': return n.elements.flatMap(e => e ? T(e) : []);
      case 'MemberExpression': {   // lista[i] (todas as opções), objeto.campo
        const bases = n.object.type === 'Identifier' ? busca(arq, n.object.name) : [[n.object, arq]], r = [];
        for (const [b, q] of bases) {
          if (b.type === 'ArrayExpression' && n.computed) r.push(...b.elements.flatMap(e => e ? textos(e, q, amb, prof + 1) : []));
          else if (b.type === 'ObjectExpression') { const nome = !n.computed ? n.property.name : n.property.type === 'Literal' ? String(n.property.value) : null; for (const p of b.properties) if (p.key && (nome === null || (p.key.name ?? String(p.key.value)) === nome)) r.push(...textos(p.value, q, amb, prof + 1)); }
        } return r.length ? r : [FURO]; }
      case 'ParenthesizedExpression': return T(n.expression);
      case 'SequenceExpression': return T(n.expressions.at(-1));
      case 'AssignmentExpression': return T(n.right);
      case 'CallExpression': { const c = mods[arq].src.slice(n.callee.start, n.callee.end); return c === 'tx' ? T(n.arguments[0]) : [FURO]; }   // tx(português, inglês)
      default: return [FURO];
    }
  }
  const nomeOk = q => /^[A-ZÀ-Ú?][A-ZÀ-Ú0-9 .,'’?\-·()]+$/.test(q) && !q.includes(FURO) && q.length < 60;
  const CHAMADAS_FORA = /^(E\.)?(box|choice|interact|quadro|tutorial|ponto)$/;
  function junta(quens, txts, arq, linha, tipo = 'dialogo', idv) {
    for (const quem of new Set(quens)) { if (!nomeOk(quem)) continue;
      for (const txt of new Set(txts)) { if (!txt || txt === FURO) { naoLidas.push({ arq, linha, quem }); continue; } if (!/[a-zà-úA-ZÀ-Ú]/.test(txt.replaceAll(FURO, ''))) continue; if (/^#[0-9a-f]{3,8}$/i.test(txt)) continue; if (!/[.!?…,:”)]$/.test(txt) && (/^[a-zà-ú]+[A-Z]?[a-z]*$/.test(txt) || txt === txt.toUpperCase())) { lixo.push(txt); continue; }   // id de desenho, nome, letreiro de lousa
        const id = tipo === 'voz' ? idv : idFala(quem + '|' + txt), k = id + (txt.includes(FURO) ? arq + linha : ''); if (!out.has(k)) out.set(k, { quem, txt: txt.replaceAll(FURO, '{…}'), id, tipo, arq, linha, dinamica: txt.includes(FURO) }); } }
  }
  const cor = n => n && ((n.type === 'Literal' && /^#/.test(n.value)) || n.type === 'Identifier' || n.type === 'MemberExpression');
  for (const [arq, m] of Object.entries(mods)) {
    // funções curtas que montam uma linha: const V = t => ['PROF. VICTOR HUGO', t, COR]
    const ajud = new Map();
    for (const [nome, vs] of m.nomes) for (const f of vs) { if (!/Function/.test(f.type) || !f.params) continue; let corpo = f.body; if (corpo.type === 'BlockStatement') { const r = corpo.body.find(s => s.type === 'ReturnStatement'); corpo = r && r.argument; } const ps = f.params.map(p => p.type === 'AssignmentPattern' ? p.left.name : p.name); if (corpo && corpo.type === 'ArrayExpression' && corpo.elements.length >= 2 && corpo.elements[1] && corpo.elements[1].type === 'Identifier' && ps.includes(corpo.elements[1].name)) ajud.set(nome, { corpo, ps }); }
    const vistos = new Set();
    ancestor(m.ast, {
      ArrayExpression(n, anc) {
        // tabelas: [desenho, 'NOME', cor, ..., 'fala', 'fala'] · ['x', 1, 'NOME', ['texto', 'texto']] · ['NOME', cria, x, z, cor, s => [tx(...), ...]]
        if (n.elements.length >= 4 && /portoes|finais|fita|arquivo/.test(arq)) { const iq = n.elements.slice(0, 3).findIndex(e => e && e.type === 'Literal' && ELENCO.test(String(e.value)) && String(e.value) === String(e.value).toUpperCase());
          if (iq >= 0) { const quem = [n.elements[iq].value], resto = n.elements.slice(iq + 1), ped = resto.length === 1 && resto[0].type === 'ArrayExpression'; const ls = resto.flatMap(e => !e ? [] : e.type === 'ArrayExpression' ? e.elements : e.type === 'ArrowFunctionExpression' && e.params.length === 1 ? (e.body.type === 'ArrayExpression' ? e.body.elements : e.body.type === 'ConditionalExpression' ? [e.body.consequent, e.body.alternate].flatMap(x => x.elements || []) : []) : ['Literal', 'ConditionalExpression', 'TemplateLiteral', 'BinaryExpression'].includes(e.type) ? [e] : []);
            for (const e of ls) { const tx = textos(e, arq).filter(t => typeof t === 'string' && t !== FURO && /[a-zà-ú]/i.test(t) && !/^#[0-9a-f]{3,8}$/i.test(t)); if (tx.length) { junta(quem, tx, arq, n.loc.start.line); if (ped) tx.forEach(t => { const o = out.get(idFala(quem[0] + '|' + t)); if (o) o.pedestal = true; }); } }
            return; } }
        if (n.elements.length < 2 || n.elements.length > 4 || !n.elements[0] || !n.elements[1]) return;
        const pai = anc.at(-2); if (pai && pai.type === 'CallExpression' && CHAMADAS_FORA.test(m.src.slice(pai.callee.start, pai.callee.end))) return;
        const q = textos(n.elements[0], arq); if (!q.some(nomeOk)) return; if (n.elements[1].type === 'ArrayExpression' && n.elements.length === 2 && !cor(n.elements[2])) return;
        if (n.elements[1].type === 'Literal' && typeof n.elements[1].value !== 'string') return; if (/Function/.test(n.elements[1].type)) return;
        const f = anc.slice(0, -1).reverse().find(x => /Function/.test(x.type)); const amb = {}; if (f && [...ajud.values()].some(a => a.corpo === n)) return;   // a própria definição da ajudante
        junta(q, textos(n.elements[1], arq, amb), arq, n.loc.start.line);
      },
      CallExpression(n) {
        const cal = m.src.slice(n.callee.start, n.callee.end);
        if (cal === 'E.say' && n.arguments[0]) for (const t of textos(n.arguments[0], arq)) { const mm = t.match(/^([A-ZÀ-Ú][A-ZÀ-Ú .-]{2,30}): (.+)$/s); if (mm && !/^(DICA|ARQUIVO)$/.test(mm[1])) junta([mm[1]], [mm[2]], arq, n.loc.start.line); }   // 'NOME: fala' em legenda solta
        if (n.callee.type === 'Identifier' && ajud.has(cal)) { const { corpo, ps } = ajud.get(cal), amb = {}; ps.forEach((p, i) => { if (n.arguments[i]) amb[p] = textos(n.arguments[i], arq); }); junta(textos(corpo.elements[0], arq, amb), amb[corpo.elements[1].name] || [FURO], arq, n.loc.start.line); }
        if (/(^|\.)voice$|^v$|^nar$|^tv$|^voz$/.test(cal) && n.arguments.length >= 2) { const ids = textos(n.arguments[0], arq).filter(i => /^[a-z]+_[a-z0-9_]+$/i.test(i)), tx = textos(n.arguments[1], arq); ids.forEach((id, i) => { const t = tx.length === ids.length ? tx[i] : tx[0]; if (!t || t === FURO) return; const mm = t.match(/^([A-ZÀ-Ú .-]{3,30}): (.*)$/s), cls = n.arguments[2] && n.arguments[2].type === 'Literal' ? n.arguments[2].value : 'tv'; junta([mm ? mm[1] : cls === 'nar' ? 'NARRADOR' : 'PASSAREX'], [mm ? mm[2] : t], arq, n.loc.start.line, 'voz', id); }); }
      },
      ObjectExpression(n) { const g = k => (n.properties.find(p => p.key && p.key.name === k) || {}).value; if (g('quem') && (g('txt') || g('texto'))) junta(textos(g('quem'), arq), textos(g('txt') || g('texto'), arq), arq, n.loc.start.line); },
    });
  }
  // vozes com nome fixo (n_..., p_...): em chamadas, tabelas [id, texto] e objetos { id: texto }; mais a narração dos capítulos (HIST)
  const FIXA = /^(n|p|c|d|t|po|h|m)_[a-z0-9_]+$/, QUEM = { n: 'NARRADOR', p: 'PASSAREX', c: 'COLOMBO', d: 'DOURADEX', t: 'TONHO', po: 'POLICIAL', h: 'HOMEM-DISTINTO', m: 'MAGO' };
  const fixa = (id, no, arq) => { if (out.has(id) || !no) return; const t = textos(no, arq).filter(t => typeof t === 'string' && t !== FURO && /[a-zà-ú]{2} ?/i.test(t))[0]; if (!t || /^[\w./-]+$/.test(t) && !/[.!?]$/.test(t)) return; const m = /^([A-ZÀ-Ú][A-ZÀ-Ú .-]{2,30}): (.+)$/s.exec(t); out.set(id, { quem: m ? m[1] : QUEM[id.split('_')[0]], txt: m ? m[2] : t, id, tipo: 'voz', arq, linha: no.loc.start.line, dinamica: t.includes('{…}') }); };
  for (const [arq, m] of Object.entries(mods)) full(m.ast, n => {
    const id = e => e && e.type === 'Literal' && typeof e.value === 'string' && FIXA.test(e.value) ? e.value : null;
    if (n.type === 'ArrayExpression' && id(n.elements[0])) fixa(id(n.elements[0]), n.elements[1], arq);
    if (n.type === 'CallExpression') for (const i of [0, 1]) if (id(n.arguments[i])) fixa(id(n.arguments[i]), n.arguments[i + 1], arq);
    if (n.type === 'Property' && n.key && FIXA.test(n.key.name || n.key.value || '')) fixa(n.key.name || n.key.value, n.value, arq);
    if (n.type === 'VariableDeclarator' && n.id.name === 'HIST') for (const p of n.init.properties) fixa('n_cap_' + (p.key.name || p.key.value), p.value.elements[1], arq);
  });
  // v1.7.2: falas que não estão no formato [quem, texto]
  const solta = (quem, no, arq) => junta([quem], textos(no, arq).filter(t => t !== FURO), arq, no.loc.start.line), prop = (o, k) => (o.properties.find(p => p.key && p.key.name === k) || {}).value;
  for (const [arq, m] of Object.entries(mods)) { const nomeMorador = new Map(), src = n => m.src.slice(n.start, n.end);
    full(m.ast, n => {
      if (n.type === 'VariableDeclarator' && n.init && n.init.type === 'CallExpression' && src(n.init.callee) === 'morador') nomeMorador.set(n.id.name, prop(n.init.arguments[1], 'nome').value); });
    full(m.ast, n => {
      if (n.type === 'VariableDeclarator' && arq === 'fases/arvore.js' && n.id.name === 'FALAS') for (const l of n.init.elements) if (l.type === 'ArrayExpression') solta('SERJÃO', l, arq);
      if (n.type === 'VariableDeclarator' && arq === 'fases/bicho.js' && n.id.name === 'LEAD') for (const q of n.init.properties) solta('BICHO QUE SABE', q.value, arq);
      if (n.type === 'VariableDeclarator' && arq === 'fases/bicho.js' && n.id.name === 'GOLPES') solta('BICHO QUE SABE', n.init, arq);
      if (n.type === 'VariableDeclarator' && arq === 'fases/plantao.js' && n.id.name === 'dica') solta('HOMEM-DISTINTO', n.init.body, arq);
      if (n.type !== 'CallExpression') return; const c = src(n.callee), a = n.arguments;
      if (c === 'morador' && a[1] && a[1].type === 'ObjectExpression') { const quem = prop(a[1], 'nome').value, ch = prop(a[1], 'chama'); if (ch) solta(quem, ch, arq);   // moradores do sonho: { nome, falas: [[linha, linha]], chama }
        for (const vez of prop(a[1], 'falas').elements) for (const l of vez.elements) if (l.type !== 'CallExpression') solta(quem, l, arq); }
      if (c === 'prosa') for (const l of a[3].elements) solta(nomeMorador.get(a[l.elements[0].value ? 2 : 1].name), l.elements[1], arq);   // dois moradores conversando
      if (c === 'falaSerj' && a[1].type === 'Literal') solta('SERJÃO', a[1], arq);
      if (c === 'dizer' && a[0].type === 'ArrayExpression') for (const l of a[0].elements) if (l.elements[0].value === 'B' && l.elements[1].type === 'Literal') solta('BICHO QUE SABE', l.elements[1], arq);   // a batalha do Bicho
      if (c === 'pedido' && a[1] && prop(a[1], 'volta')) solta('SERJÃO', prop(a[1], 'volta'), arq);
      if (['diz', 'say'].includes(c) && a[0]) for (const t of textos(a[0], arq)) { const q = /^([A-ZÀ-Ú][A-ZÀ-Ú .-]{2,30})(?: \(no quadro\))?: (.+)$/s.exec(t); if (q && !t.includes(FURO)) junta([q[1]], [q[2]], arq, n.loc.start.line); }
      if (c === 'E.conversa' && src(n).includes("[['GALINHA', r[0]")) for (const t of ['Muu.', 'Boa noite. Já pagou o pedágio?', 'Eu era o prefeito.', '...Fiu fiu.']) { if (!m.src.includes("['" + t + "'")) throw Error('a Galinha mudou de fala: ' + t); junta(['GALINHA'], [t], arq, n.loc.start.line); }
    });
    if (arq === 'fases/arvore.js') { const t = 'Peraí! Se virar agora eu fico no vazio!'; if (m.src.includes("'SERJÃO: " + t)) junta(['SERJÃO'], [t], arq, 72); }
  }
  // contagens pequenas: grava uma fala para cada número possível
  for (const [k, f] of [...out]) { const alc = /^Já achou \{…\} de cinco/.test(f.txt) ? [1, 2, 3, 4] : /^Ainda faltam \{…\}/.test(f.txt) ? [2, 3] : /^Você viu \{…\} de 4 finais.*Viu tudo/.test(f.txt) ? [4] : /^Você viu \{…\} de 4 finais/.test(f.txt) ? [0, 1, 2, 3] : /achou \{…\} de 12 segredos/.test(f.txt) ? [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12] : /[Nn]ota \{…\}\. Perfeito/.test(f.txt) ? ['S'] : /as goiabas\. Nota \{…\}\. Ainda/.test(f.txt) ? ['A+', 'A', 'B', 'C'] : /nota é \{…\}\.$|avaliação: nota \{…\}\./.test(f.txt) ? ['S', 'A', 'B', 'C'] : /^Escuta\.\.\. \(\{…\} batidas/.test(f.txt) ? [3, 4, 5] : null; if (!alc) continue; out.delete(k); for (const n of alc) { const txt = f.txt.replace('{…}', n), id = idFala(f.quem + '|' + txt); out.set(id, { ...f, txt, id, dinamica: false }); } }
  // as aulas do IFMS e as falas soltas das tabelas de objetos
  for (const nome of ['VH', 'ED']) { const [[o]] = busca('fases/escola-dados.js', nome).length ? busca('fases/escola-dados.js', nome) : [[null]]; if (!o) continue; const g = k => o.properties.find(p => p.key.name === k).value, quem = [g('quem').value], l = o.loc.start.line, A = 'fases/escola-dados.js';
    for (const e of g('aula').elements) junta(quem, textos(e.properties.find(p => p.key.name === 't').value, A), A, l); for (const e of g('opcoes').elements) junta(quem, textos(e.elements[1], A), A, l); junta(quem, textos(g('fim'), A), A, l); junta(quem, textos(g('depois'), A), A, l); }
  // v1.17.0: o Julgamento do Homem-Distinto. Em juizo-falas.js as falas são montadas por funções (e o título da acusação parecia nome de personagem): aqui elas são chamadas de verdade
  { const A = 'fases/juizo-falas.js', HD = 'HOMEM-DISTINTO', diz = (ls, arq = A, linha = 1) => { for (const l of ls) { if (l[0] !== HD) continue; const id = idFala(HD + '|' + l[1]); if (!out.has(id)) out.set(id, { quem: HD, txt: l[1], id, tipo: 'dialogo', arq, linha, dinamica: false }); } };
    for (const [k, f] of [...out]) if (f.arq === A && f.quem !== 'VOCÊ') out.delete(k);
    for (const v of [0, 1]) { const d = discurso(Object.keys(ACUSA), v); diz([...d.abre, ...d.acusa, ...d.sentenca, ...d.fim]); }
    for (const culpas of lembrancas()) diz(lembra({ culpas, quedas: 0, vezes: 1 })); for (let q = 1; q <= 20; q++) diz(lembra({ quedas: q })); for (let v = 2; v <= 10; v++) diz(lembra({ vezes: v })); for (const ditas of [0, 1, 2]) diz(lembra({ ditas }, true));
    // os gritos dele durante a luta: fala('...') em juizo-chefe.js (vira a legenda 'HOMEM-DISTINTO: ...')
    const C = 'fases/juizo-chefe.js'; full(mods[C].ast, n => { if (n.type === 'CallExpression' && n.callee.type === 'Identifier' && n.callee.name === 'fala') diz(textos(n.arguments[0], C).filter(t => t !== FURO).map(t => [HD, t]), C, n.loc.start.line); }); }
  out.delete(idFala('JERUALDO|Tem... um abacaxi na minha cabeça.'));   // quem diz é o PASSAREX (TX): leitura errada da tabela
  // falas de grupo que só mudam pelo número de pessoas (sem nome de jogador): uma gravação para cada tamanho de grupo
  for (const [k, f] of [...out]) { if (f.arq !== 'explorar.js' || !f.dinamica) continue; const ros = f.quem === 'EL ROSENGO', resto = f.txt.replaceAll('{…}1', ''); if (!f.txt.includes('{…}1') || (resto.includes('{…}') && !ros)) continue; out.delete(k);
    for (let n = 2; n <= GRUPO; n++) { const txt = f.txt.replaceAll('{…}1', n).replace('{…}', '¡El Rosengo! '.repeat(Math.min(4, n)).trim()), id = idFala(f.quem + '|' + txt); out.set(id, { ...f, txt, id, dinamica: false }); } }
  return { falas: [...out.values()], naoLidas, lixo };
}
if (process.argv[1] && process.argv[1].endsWith('falas.mjs')) {
  const { falas, naoLidas, lixo } = levanta(), dur = JSON.parse(fs.readFileSync(new URL('audio/voz/duracoes.json', DL))), by = {};
  for (const f of falas) { const b = by[f.quem] = by[f.quem] || { n: 0, voz: 0, din: 0, car: 0 }; b.n++; if (dur[f.id]) b.voz++; if (f.dinamica) b.din++; b.car += f.txt.length; }
  console.log('descartados:', [...new Set(lixo)].join(' · ')); console.log(falas.length, 'falas;', naoLidas.length, 'posições não lidas'); for (const [q, b] of Object.entries(by).sort((a, b) => b[1].n - a[1].n)) console.log(`${q}: ${b.n} (voz ${b.voz}, din ${b.din}, ${b.car} letras)`);
  const usados = new Set(falas.map(f => f.id)); console.log('áudios sem fala no código:', Object.keys(dur).filter(i => !usados.has(i)).join(' '));
  fs.writeFileSync(new URL('saida/falas.json', import.meta.url), JSON.stringify({ falas, naoLidas }, null, 1));
}
