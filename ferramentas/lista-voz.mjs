// Lista (JSON) das falas ainda sem voz, com o texto como a voz deve ler. Usado pelo voz-vila.py.   node ferramentas/lista-voz.mjs > falas.json
import fs from 'fs'; import { levanta } from '../testes/falas.mjs'; import { ELENCO, paraVoz, motivoSilencio, vozDe } from './elenco.mjs';
const D = JSON.parse(fs.readFileSync(new URL('../download/audio/voz/duracoes.json', import.meta.url))), { falas } = levanta(), todas = process.argv.includes('--todas');
const am = Object.entries(ELENCO).filter(([, v]) => v.cria).map(([k, v]) => ({ id: 'amostra:' + k, quem: k, txt: paraVoz(v.amostra) }));
process.stdout.write(JSON.stringify({ falas: falas.filter(f => (todas || !D[f.id]) && !motivoSilencio(f)).map(f => ({ id: f.id, quem: vozDe(f), txt: paraVoz(f.txt), arq: f.arq })), amostras: am, prontas: falas.filter(f => D[f.id]).map(f => ({ id: f.id, quem: vozDe(f), d: D[f.id] })) }));
