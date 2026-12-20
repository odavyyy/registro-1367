// Mede o tom médio (Hz) de arquivos de voz, por autocorrelação.   node ferramentas/tom.mjs arquivo...
import { execFileSync } from 'child_process'; import path from 'path';
export function tom(arq) {
  const b = execFileSync(process.env.FFMPEG || 'C:/ffmpeg/bin/ffmpeg.exe', ['-v', 'error', '-i', arq, '-ac', '1', '-ar', '8000', '-f', 's16le', '-'], { maxBuffer: 1 << 28 }), x = new Int16Array(b.buffer, b.byteOffset, b.length >> 1), N = 480, f = [];
  for (let i = 0; i + N * 2 < x.length; i += 400) { let e = 0; for (let k = 0; k < N; k++) e += x[i + k] ** 2; if (Math.sqrt(e / N) < 500) continue; let m = 0, ml = 0; for (let l = 16; l < 120; l++) { let s = 0, e2 = 0; for (let k = 0; k < N; k++) { s += x[i + k] * x[i + k + l]; e2 += x[i + k + l] ** 2; } const c = s / Math.sqrt(e * e2 || 1); if (c > m + .02) { m = c; ml = l; } } if (m > .6) f.push(8000 / ml); }
  f.sort((a, b) => a - b); return f.length ? Math.round(f[f.length >> 1]) : 0;
}
if (process.argv[1].endsWith('tom.mjs')) for (const a of process.argv.slice(2)) console.log(tom(a) + ' Hz', path.basename(a));
