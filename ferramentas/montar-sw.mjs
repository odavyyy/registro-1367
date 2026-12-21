// Refaz a lista de arquivos do cache offline (download/sw.js).   node ferramentas/montar-sw.mjs [versão]   ·   --confere só compara
import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
const DL = fileURLToPath(new URL('../download/', import.meta.url)), SW = DL + 'sw.js', arg = process.argv[2];
const lista = []; (function anda(d) { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) anda(p); else lista.push(path.relative(DL, p).split(path.sep).join('/')); } })(DL);
// v1.2.0: as músicas da rádio/show (audio/radio/*.mp3) e o tema do Colombo (ainda sem batalha) baixam só quando alguém pede: ficam FORA do cache offline
const SOB_DEMANDA = f => /^audio\/radio\/.*\.mp3$/.test(f) || f === 'audio/batalha/krakens-wrath.mp3';
const arqs = lista.filter(f => f !== 'sw.js' && !SOB_DEMANDA(f) && !f.startsWith('cofre/') && !/(^|\/)\.|\.(map|md|bak|tmp)$/i.test(f)).sort();
let s = fs.readFileSync(SW, 'utf8'); const atual = JSON.parse(/const ARQUIVOS = (\[[^\n]*\]);/.exec(s)[1]);
const novos = arqs.filter(f => !atual.includes(f)), sumiram = atual.filter(f => !arqs.includes(f) && f !== './');
console.log(`${arqs.length} arquivos · novos: ${novos.length} · sumiram: ${sumiram.length}`, sumiram.slice(0, 10).join(' '));
if (arg === '--confere') process.exit(novos.length + sumiram.length ? 1 : 0);
s = s.replace(/const ARQUIVOS = \[[^\n]*\];/, () => 'const ARQUIVOS = ' + JSON.stringify(atual.includes('./') ? ['./', ...arqs] : arqs) + ';').replace(/^\/\/ gerado por[^\n]*/, '// gerado por ferramentas/montar-sw.mjs: não editar à mão');
if (arg) s = s.replace(/const CACHE = '[^']*';/, `const CACHE = 'registro1367-${arg}';`);
fs.writeFileSync(SW, s); console.log(/const CACHE = [^;]*;/.exec(s)[0]);
