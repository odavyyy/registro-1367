// Gera a dublagem no VoiceStudio (API local, http://127.0.0.1:3900) e confere cada arquivo.
//   node ferramentas/dublagem.mjs amostras          cria as vozes sintéticas do elenco (só as que faltam)
//   node ferramentas/dublagem.mjs gera [QUEM] [n]   grava as falas sem áudio (todas, ou só de um personagem; no máximo n)
//   node ferramentas/dublagem.mjs refaz id id...    regrava falas específicas
// Cada fala é gravada, aparada, normalizada, transcrita e comparada com o texto. Se não bater, tenta outra semente (até 4) e fica com a melhor.
import fs from 'fs'; import os from 'os'; import path from 'path'; import { execFileSync } from 'child_process'; import { fileURLToPath } from 'url';
import { levanta } from '../testes/falas.mjs'; import { ELENCO, paraVoz, motivoSilencio, vozDe } from './elenco.mjs';
const API = process.env.VOICESTUDIO || 'http://127.0.0.1:3900', AQUI = path.dirname(fileURLToPath(import.meta.url)), VOZ = path.join(AQUI, '../download/audio/voz'), TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'dub-'));
const FF = process.env.FFMPEG || 'C:/ffmpeg/bin/ffmpeg.exe', LOG = path.join(AQUI, 'relatorio-dublagem.json'), DUR = path.join(VOZ, 'duracoes.json');
const { falas } = levanta(), dur = () => JSON.parse(fs.readFileSync(DUR, 'utf8')), porId = new Map(falas.map(f => [f.id, f]));
const rel = fs.existsSync(LOG) ? JSON.parse(fs.readFileSync(LOG, 'utf8')) : {};
const grava = () => { fs.writeFileSync(LOG, JSON.stringify(rel, null, 1)); };
const ff = (...a) => execFileSync(FF, ['-hide_banner', '-y', '-v', 'error', ...a]);
async function tts({ texto, refs, refTexto, perfil, instruct, seed, vel = 1 }) {
  const f = new FormData(); f.set('text', texto); f.set('language', 'Portuguese'); f.set('seed', String(seed)); f.set('speed', String(vel)); f.set('effect_preset', 'raw'); f.set('num_step', '32'); f.set('trim_engine_silence', 'true');
  if (perfil) f.set('profile_id', perfil); if (instruct) f.set('instruct', instruct); if (refs) { f.set('ref_audio', new Blob([fs.readFileSync(refs)]), path.basename(refs)); f.set('ref_text', refTexto); }
  const r = await fetch(API + '/generate', { method: 'POST', body: f }); if (!r.ok) throw Error('generate ' + r.status + ' ' + (await r.text()).slice(0, 200)); return Buffer.from(await r.arrayBuffer());
}
async function ouve(arq) { const f = new FormData(); f.set('file', new Blob([fs.readFileSync(arq)]), path.basename(arq)); f.set('language', 'pt'); f.set('response_format', 'json'); const r = await fetch(API + '/v1/audio/transcriptions', { method: 'POST', body: f }); if (!r.ok) throw Error('transcr ' + r.status + ' ' + (await r.text()).slice(0, 160)); return (await r.json()).text || ''; }
const limpa = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();
// semelhança por letras (0 a 1): tolera grafia diferente de nome inventado
export function parecido(a, b) { a = limpa(paraVoz(a)).replace(/ /g, ''); b = limpa(paraVoz(b)).replace(/ /g, ''); const m = a.length, n = b.length; if (!m || !n) return 0; let p = Array.from({ length: n + 1 }, (_, i) => i); for (let i = 1; i <= m; i++) { const c = [i]; for (let j = 1; j <= n; j++) c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); p = c; } return 1 - p[n] / Math.max(m, n); }
const amostraDe = nome => path.join(AQUI, 'vozes', nome.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z]+/g, '-') + '.wav');
function voz(nome) {
  const v = ELENCO[nome]; if (!v) return null; if (v.igual) return { ...voz(v.igual), semitom: v.semitom }; if (v.perfil) return { perfil: v.perfil, vel: v.vel };
  if (v.ref) { const alvo = path.join(TMP, 'ref-' + limpa(nome).replace(/ /g, '-') + '.wav'); if (!fs.existsSync(alvo)) { const ins = v.ref.flatMap(r => ['-i', path.join(VOZ, r + '.mp3')]); ff(...ins, '-filter_complex', v.ref.map((_, i) => `[${i}:a]`).join('') + `concat=n=${v.ref.length}:v=0:a=1,loudnorm=I=-20,aresample=24000[o]`, '-map', '[o]', alvo); } return { refs: alvo, refTexto: v.ref.map(r => paraVoz(porId.get(r).txt)).join(' '), vel: v.vel }; }
  return { refs: amostraDe(nome), refTexto: v.amostra, vel: v.vel };
}
async function amostras() { for (const [nome, v] of Object.entries(ELENCO)) { if (!v.cria) continue; const a = amostraDe(nome); if (fs.existsSync(a)) continue; let melhor = null;
  for (let k = 0; k < 3; k++) { const b = await tts({ texto: v.amostra, instruct: v.cria, seed: v.seed + k * 1000 }), t = path.join(TMP, 'am.wav'); fs.writeFileSync(t, b); const s = parecido(v.amostra, await ouve(t)); if (!melhor || s > melhor.s) melhor = { s, b, k }; if (s > .93) break; }
  fs.writeFileSync(a, melhor.b); console.log(nome, 'semelhança', melhor.s.toFixed(2), 'tentativa', melhor.k + 1); } }
// grave e chiado: narração e Passarex já vêm filtrados da amostra; aqui só iguala volume, apara e converte
function finaliza(wav, mp3, semitom) {
  const tom = semitom ? `asetrate=24000*${(2 ** (semitom / 12)).toFixed(4)},aresample=24000,atempo=${(2 ** (-semitom / 12)).toFixed(4)},` : '';
  ff('-i', wav, '-af', `aresample=24000,${tom}silenceremove=start_periods=1:start_threshold=-48dB:start_silence=0.04,areverse,silenceremove=start_periods=1:start_threshold=-48dB:start_silence=0.12,areverse,loudnorm=I=-23:TP=-3:LRA=9,afade=t=in:d=0.01`, '-ar', '22050', '-ac', '1', '-b:a', '40k', mp3);
  return +execFileSync(FF.replace('ffmpeg.exe', 'ffprobe.exe'), ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', mp3]).toString().trim();
}
async function fala(f, base = 0) {
  const v = voz(vozDe(f)); if (!v) return { erro: 'sem voz no elenco: ' + f.quem }; const texto = paraVoz(f.txt), letras = texto.replace(/[^a-zà-ú0-9]/gi, '').length; let m = null;
  for (let k = 0; k < 4; k++) {
    const wav = path.join(TMP, f.id + k + '.wav'), mp3 = path.join(TMP, f.id + k + '.mp3'); fs.writeFileSync(wav, await tts({ texto, ...v, seed: 1367 + base + k * 97 })); const d = finaliza(wav, mp3, v.semitom), ouviu = await ouve(mp3), s = parecido(f.txt, ouviu), rit = letras / d, ok = d > .25 && (letras < 14 ? rit > 2 : rit > 6.5) && rit < 26;
    const nota = s - (ok ? 0 : .3); if (!m || nota > m.nota) m = { nota, s: +s.toFixed(3), d: +d.toFixed(2), rit: +rit.toFixed(1), mp3, ouviu, k }; fs.rmSync(wav); if (ok && s >= (letras < 14 ? .6 : .88)) break; }
  fs.copyFileSync(m.mp3, path.join(VOZ, f.id + '.mp3')); const D = dur(); D[f.id] = m.d; fs.writeFileSync(DUR, JSON.stringify(D, null, 1)); return { s: m.s, d: m.d, rit: m.rit, ouviu: m.ouviu, tent: m.k + 1 };
}
const [cmd, ...args] = process.argv.slice(2);
if (cmd === 'amostras') await amostras();
if (cmd === 'gera' || cmd === 'refaz') {
  const D = dur(), lim = +args[1] || 1e9; let lista = cmd === 'refaz' ? args.map(i => porId.get(i)).filter(Boolean) : falas.filter(f => !D[f.id] && !motivoSilencio(f) && ELENCO[vozDe(f)] && (!args[0] || args[0] === '*' || f.quem === args[0])); lista = lista.slice(0, lim); const t0 = Date.now(); let n = 0;
  for (const f of lista) { try { const r = await fala(f, cmd === 'refaz' ? 5000 + (Date.now() % 9000) : 0); rel[f.id] = { quem: f.quem, txt: f.txt, ...r }; n++; grava(); console.log(`${n}/${lista.length} ${((Date.now() - t0) / 1000) | 0}s ${f.id} ${f.quem} s=${r.s} ${r.d}s x${r.tent}${r.s < .8 ? '  << ' + paraVoz(f.txt) + ' || ' + r.ouviu : ''}`); } catch (e) { console.log('ERRO', f.id, f.quem, e.message); } }
}
fs.rmSync(TMP, { recursive: true, force: true });
