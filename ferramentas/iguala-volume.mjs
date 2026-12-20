// Iguala a sonoridade das vozes fora da faixa, só com ganho (sem mudar a gravação). Os sons do Passarex (p_) ficam como estão.   node ferramentas/iguala-volume.mjs [--so-mostra]
import fs from 'fs'; import { spawn } from 'child_process'; import { fileURLToPath } from 'url'; import os from 'os'; import path from 'path';
const V = fileURLToPath(new URL('../download/audio/voz/', import.meta.url)), FF = process.env.FFMPEG || 'C:/ffmpeg/bin/ffmpeg.exe', ALVO = -23, TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'vol-'));
const ff = a => new Promise(r => { const p = spawn(FF, ['-hide_banner', '-nostdin', ...a]); let e = ''; p.stderr.on('data', d => e += d); p.on('close', c => r([c, e])); });
const mede = async f => { const [, e] = await ff(['-i', f, '-af', 'ebur128', '-f', 'null', '-']), x = [...e.matchAll(/I:\s+(-?[\d.]+) LUFS/g)].pop(); return x ? +x[1] : -99; };
const lista = fs.readdirSync(V).filter(f => f.endsWith('.mp3') && !f.startsWith('p_')); let i = 0, n = 0, ruim = 0;
await Promise.all(Array.from({ length: 6 }, async () => { while (i < lista.length) { const f = lista[i++], l = await mede(V + f); if (l < -60 || (l >= -26 && l <= -20.5)) continue; n++; if (process.argv[2]) { console.log(f, l); continue; }
  const t = path.join(TMP, f), [c] = await ff(['-y', '-i', V + f, '-af', `volume=${(ALVO - l).toFixed(2)}dB,alimiter=limit=0.89:level=false`, '-ar', '22050', '-ac', '1', '-b:a', '48k', t]); if (c || fs.statSync(t).size < 1000) { ruim++; continue; } fs.copyFileSync(t, V + f); } }));
fs.rmSync(TMP, { recursive: true, force: true }); console.log(`${n} ajustados, ${ruim} com erro, de ${lista.length}`);
