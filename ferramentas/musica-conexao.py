# Gera download/audio/batalha/conexao-perdida.mp3, o tema da batalha do final B (v1.7.0).
# Tudo é síntese, mais dois pedaços do próprio jogo mastigados: a trilha (trilha.mp3) e o fiu fiu (fiufiu.mp3).   uso: python3 ferramentas/musica-conexao.py
import numpy as np, subprocess, os
from scipy.signal import butter, sosfilt, resample
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'download', 'audio'); SR = 44100; R = np.random.default_rng(1367)
def le(f):
    b = subprocess.run(['ffmpeg', '-v', 'error', '-i', os.path.join(D, f), '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout; return np.frombuffer(b, np.float32).copy()
filt = lambda x, f, t='low', o=2: sosfilt(butter(o, f, t, fs=SR, output='sos'), x)
BPM = 126; S16 = 60 / BPM / 4; COMP = 14; BARRA = COMP * S16; NB = 56; N = int(BARRA * NB * SR); out = np.zeros((N, 2)); hz = lambda m: 440 * 2 ** ((m - 69) / 12)   # compasso de 7/8: sempre falta um passo
def poe(x, t, g=1., pan=0.):
    i = int(t * SR) % N; n = len(x); idx = (i + np.arange(n)) % N; a = (pan + 1) * np.pi / 4; np.add.at(out, (idx, 0), x * g * np.cos(a)); np.add.at(out, (idx, 1), x * g * np.sin(a))
T = lambda d: np.arange(int(d * SR)) / SR
esmaga = lambda x, b=5, q=6: np.repeat(np.round(x[::q] * 2 ** b) / 2 ** b, q)[:len(x)]
def parada(x):   # a fita parando
    n = len(x); p = np.cumsum(np.linspace(1, 0, n)); return np.interp(p, np.arange(n), x) * np.linspace(1, .5, n)
def bumbo(f=1.): t = T(.34); return np.tanh(3.2 * np.sin(2 * np.pi * (43 * f * t + 11 * (1 - np.exp(-t * 34))))) * np.exp(-t * 9)
def caixa(): t = T(.22); n = R.standard_normal(len(t)); return np.tanh(filt(n, [900, 5200], 'band') * 2.4 * np.exp(-t * 19) + np.sin(2 * np.pi * 172 * t) * np.exp(-t * 26))
def prato(d=.05): t = T(d); return filt(R.standard_normal(len(t)), 6500, 'high') * np.exp(-t * 6 / d) * .5
def sino(f, d=1.4, m=2.76, i=3.): t = T(d); w = 1 + .006 * np.sin(2 * np.pi * 4.1 * t); return np.sin(2 * np.pi * f * t * w + i * np.exp(-t * 5) * np.sin(2 * np.pi * f * m * t)) * np.exp(-t * 3.2 / d * 1.5)
def modem(d): n = int(d * SR); b = R.integers(0, 2, n // 110 + 1).repeat(110)[:n]; return np.sin(2 * np.pi * np.cumsum(np.where(b, 2200, 1200)) / SR) * .5
def coro(f, d):   # muitas vozes que não concordam na nota
    t = T(d); x = sum(np.sign(np.sin(2 * np.pi * f * (1 + R.uniform(-.017, .017)) * t + R.uniform(0, 6))) * .2 for _ in range(7)); x = filt(x, [420, 760], 'band') * 2 + filt(x, [980, 1500], 'band'); return x * np.sin(np.pi * np.linspace(0, 1, len(t))) ** .8
tri = le('sfx/trilha.mp3'); tri /= np.abs(tri).max(); fiu = le('sfx/fiufiu.mp3'); fiu /= np.abs(fiu).max()
# 0) o chão: duas notas que brigam, a tensão sobe e volta ao começo (o laço não tem emenda)
t = np.arange(N) / SR; k = lambda f: np.round(f * N / SR) * SR / N; ar = .5 - .5 * np.cos(2 * np.pi * t * SR / N)
base = np.tanh(2 * (np.sin(2 * np.pi * k(36.7) * t) + .7 * np.sin(2 * np.pi * k(38.9) * t) + .35 * np.sin(2 * np.pi * k(55.) * t * 1.0))) * (.55 + .45 * np.sin(2 * np.pi * k(1 / BARRA) * t)); out[:, 0] += base * (.13 + .07 * ar); out[:, 1] += np.roll(base, 380) * (.13 + .07 * ar)
MEL = [69, 72, 74, 77, 76, 74]   # o tema de Naviraí, o mesmo da fita que escorrega, agora sem saber onde termina
BUM = [0, 5, 7, 10]; CX = [4, 11]
for b in range(NB):
    t0 = b * BARRA; sec = b // 8; e = [.25, .6, 1, .12, .8, 1, 1, .5][min(7, sec) if NB >= 64 else sec]; rep = b % 4
    if e > .2:
        for s in range(COMP):
            tt = t0 + s * S16
            if (s + (rep == 3) * 1) % COMP in BUM and (e > .3 or s == 0): poe(bumbo(R.choice([1, 1, .84])), tt, .62 * min(1, e + .25))
            if s in CX and e > .5: poe(caixa(), tt + (rep == 2) * .011, .4 * e, R.uniform(-.3, .3))
            if e > .5 and s % 2 == 0: poe(prato(.03 + .06 * (s % 6 == 4)), tt, .15 * e, .5 - s / COMP)
            if e >= .8 and R.random() < .11: [poe(esmaga(caixa()[:1700], 3, 9), tt + q * S16 / 6, .24 * (1 - q / 9), R.uniform(-.8, .8)) for q in range(6)]   # o passo que engasga
        bx = [26, 26, 27, 25][rep]; x = T(BARRA * .96); g = np.tanh(4 * np.sin(2 * np.pi * hz(bx) * x + 1.5 * np.sin(2 * np.pi * hz(bx) * .5 * x))) * (np.sin(2 * np.pi * x / S16 / 2) > -.35); poe(filt(g, 420 + 900 * e) * np.minimum(1, (x[-1] - x) * 60), t0, .2 * e)
    # a música do jogo, mastigada: cada volta repete o pedaço com um erro a mais
    if sec in (1, 2, 4, 5, 6, 7):
        i = int((3.1 + (b // 4) * 2.7) * SR) % (len(tri) - 3 * SR); seg = tri[i:i + int(BARRA * SR * .5)]; r = .5 + .07 * rep; seg = resample(seg, int(len(seg) / r)); seg = seg[::-1] if rep % 2 else seg; seg = esmaga(seg, 5 - (rep == 3) * 2, 5 + rep * 4); env = (np.sin(2 * np.pi * np.arange(len(seg)) / SR / S16) > -.2 + .25 * rep).astype(float); seg = filt(seg * filt(env, 90), 2600); poe(parada(seg) if rep == 3 else seg, t0, .26, -.35 + .25 * rep)
    # o tema, em sino quebrado
    if sec != 1 or rep > 1:
        for j, m in enumerate(MEL[:3 + (b * 5) % 4]):
            if R.random() < .14: continue
            f = hz(m - 12 * (sec == 3) + (1 if (b + j) % 5 == 4 else 0) + (6 if (b * 3 + j) % 11 == 10 else 0)) * (1 + R.uniform(-.012, .012)); x = sino(f, 1.3 + .9 * (sec == 3), 2.76 + .3 * (sec % 3), 2 + 3 * e); poe(x, t0 + j * 2 * S16 + (S16 if j > 3 else 0), .15, np.sin(b + j) * .7); poe(esmaga(x, 4, 14), t0 + j * 2 * S16 + S16 * 3.02, .05, -np.sin(b + j) * .8)
    if b % 4 == 2: poe(coro(hz([50, 51, 56, 49][(b // 4) % 4]), BARRA * 2), t0, .30 if sec != 3 else .44, .3)
    if b % 4 == 2: poe(coro(hz([57, 63, 62, 55][(b // 4) % 4]), BARRA * 2), t0, .22, -.4)
    if b % 3 == 1:   # o piado, em pedaços
        r = R.choice([.32, .45, .7, 1.6]); x = resample(fiu, int(len(fiu) / r)); c = int(.09 * SR); a = R.integers(0, max(1, len(x) - c)); ped = np.tile(x[a:a + c], 5) * np.repeat(np.linspace(1, .3, 5), c); poe(esmaga(np.concatenate([x, ped]), 5, 4), t0 + R.integers(0, 8) * S16, .24, R.uniform(-.9, .9))
    if R.random() < .32: poe(esmaga(modem(S16 * R.integers(1, 5)), 4, 3), t0 + R.integers(0, COMP) * S16, .055, R.uniform(-1, 1))
    if b % 8 == 7: x = filt(R.standard_normal(int(BARRA * SR)), [300, 3000], 'band') * np.linspace(0, 1, int(BARRA * SR)) ** 2; poe(x, t0, .22)
out = out + .22 * np.roll(out[:, ::-1], int(S16 * 3 * SR), 0) + .1 * np.roll(out, int(S16 * 7 * SR), 0)
for a in (11, 27, 28, 44): i = int(a * BARRA * SR); n = int(S16 * 2 * SR); out[i:i + n] = np.tile(out[i:i + n // 8], (9, 1))[:n]   # o disco riscado
for c in (0, 1): out[:, c] = filt(out[:, c], 28, 'high')
out = np.tanh(out / np.abs(out).max() * 1.9); out *= .62 / np.abs(out).max()
p = subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', '-b:a', '160k', os.path.join(D, 'batalha', 'conexao-perdida.mp3')], input=out.astype(np.float32).tobytes(), check=True); print('duração', round(N / SR, 1), 's')
