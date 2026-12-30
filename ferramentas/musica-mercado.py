# Gera download/audio/sfx/mercado-olhar.mp3: o que toca no mercado abandonado enquanto você encara o homem do caixa (v1.19.0).
# Não é trilha de perseguição nem susto: é música ambiente de supermercado que continuou tocando depois que não sobrou ninguém para ouvir.
# Uma valsinha de vibrafone em quartos de tom, com cada nota "puxada" de trás para frente antes de soar; um homem de boca fechada segurando duas notas quase iguais;
# taças de vidro que batem entre si; e um grave que respira fora do compasso.   uso: python3 ferramentas/musica-mercado.py
import os, subprocess, numpy as np
from scipy.signal import butter, sosfilt, fftconvolve
SR, D = 44100, 64.; N = int(SR * D); R = np.random.default_rng(1367); out = np.zeros((N, 2)); seco = np.zeros((N, 2)); hz = lambda m: 440 * 2 ** ((m - 69) / 12)
def f(x, c, tipo='low', o=2): return sosfilt(butter(o, c, tipo, fs=SR, output='sos'), x)
def poe(b, x, t, g, pan=0.):
    i = (np.arange(len(x)) + int(t * SR)) % N; a = (pan + 1) * np.pi / 4; np.add.at(b, (i, 0), x * g * np.cos(a)); np.add.at(b, (i, 1), x * g * np.sin(a))
def vibra(m, d=3.4):   # lâmina de metal: fundamental, quarta oitava e o "tuc" da baqueta; o motor do vibrafone está quase parando
    t = np.arange(int(d * SR)) / SR; w = hz(m) * (1 - .006 * (1 - np.exp(-t * .8))); p = 2 * np.pi * np.cumsum(w) / SR
    x = np.sin(p) * np.exp(-t * 1.3) + .28 * np.sin(p * 3.98) * np.exp(-t * 4.2) + .1 * np.sin(p * 9.6) * np.exp(-t * 13); x[:300] += R.standard_normal(300) * np.linspace(.12, 0, 300)
    return x * (1 - .34 * (.5 + .5 * np.sin(2 * np.pi * (3.1 - .22 * t) * t))) * np.minimum(1, (d - t) * 8)
def boca(m, d, sem=0):   # voz de homem de boca fechada: pulsos de glote, ressonância do nariz, o ar passando. Sem vibrato de cantor: só o tremor de quem não respirou
    t = np.arange(int(d * SR)) / SR; dr = np.cumsum(R.standard_normal(len(t) // 400 + 2)); dr = np.interp(np.arange(len(t)) / 400, np.arange(len(dr)), dr); dr = f(dr - dr.mean(), 2.2); dr /= np.abs(dr).max() + 1e-9
    w = hz(m) * (1 + .0045 * dr + .0016 * np.sin(2 * np.pi * 5.1 * t + sem)); p = np.cumsum(w) / SR; g = np.clip(np.sin(2 * np.pi * p), 0, 1) ** 2.4; g = np.diff(g, prepend=0) * 14
    y = f(g, [90, 330], 'band') * 1.5 + f(g, [840, 1120], 'band') * .22 + f(g, [2100, 2500], 'band') * .07 + f(R.standard_normal(len(t)), [300, 900], 'band') * .025
    return y * np.minimum(1, t / 1.1) ** 1.5 * np.minimum(1, (d - t) / .8)
def vidro(fr, d, bat):
    t = np.arange(int(d * SR)) / SR; x = sum(np.sin(2 * np.pi * (fr * k + s * bat) * t + s) * a for k, a in ((1, 1), (2.76, .13)) for s in (-.5, .5)); return x * np.sin(np.pi * np.minimum(1, t / d)) ** 1.4
# a valsa: 46 por minuto. Alturas em semitons com quartos de tom (.5): a melodia sabe para onde vai, mas chega sempre um pouco ao lado
Q = 60 / 69; BAR = 3 * Q; MEL = [(0, 76), (1, 72), (2, 71.5), (3, 69), (5, 68), (6, 76), (7, 72), (8, 71.5), (9, 64), (12, 77), (13, 74), (14, 72.5), (15, 71), (17, 68), (18, 69), (21, 68.5), (24, 76), (25, 72), (26, 71.5), (27, 69), (29, 65), (30, 63.5), (33, 64)]
for volta in range(2):
    t0 = .02 + volta * 36.8 * Q
    for b, m in MEL:
        if volta and b in (3, 13, 14, 26): continue            # na segunda volta faltam notas: alguém tirou
        q = m - .35 * volta; x = vibra(q); t = t0 + b * Q + R.uniform(-.02, .05); poe(out, x, t, .2, R.uniform(-.4, .4))
        s = x[:int(.75 * SR)][::-1] * np.linspace(0, 1, int(.75 * SR)) ** 2; (t > .8) and poe(out, s, t - .75, .13, R.uniform(-.7, .7))   # a nota ao contrário, antes dela
    for c in range(12):                                          # o "tum, tá, tá" quase apagado, com o terceiro tempo sempre atrasado
        r = (45, 45, 44, 44, 41, 41, 40, 40, 45, 41, 40, 45)[c]; poe(seco, vibra(r, 2.2), t0 + c * BAR, .15, -.2)
        for k, at in ((1, 0), (2, .09)): [poe(seco, vibra(r + z, 1.2), t0 + (c * 3 + k) * Q + at, .035, .3) for z in (15, 19.5)]
for t, m, d in ((.0, 45, 11), (9.6, 46, 9), (17.8, 45, 12), (28.5, 44.5, 9), (36.6, 45, 10), (45.6, 46.2, 9.5), (54, 45, 10)):
    x = boca(m, d); x = x / np.abs(x).max(); poe(seco, x, t, .24, -.12); y = boca(m + 1.06, d * .92, 2); poe(seco, y / np.abs(y).max(), t + .35, .17, .22)
seco[:int(.6 * SR)] *= 1
for t, fr, d, b in ((0, 1318, 15, 6.3), (11, 1396, 16, 4.1), (24, 1318, 14, 7.7), (35, 1244, 16, 3.2), (49, 1318, 15, 6.6), (5, 2093, 20, 2.4), (39, 2217, 20, 3.1)): poe(out, vidro(fr, d, b), t, .038, R.uniform(-.8, .8))
t = np.arange(N) / SR; som = np.sin(2 * np.pi * 36.7 * t) * (.5 + .5 * np.sin(2 * np.pi * t / (64 / 13))) ** 3 * .22; seco += som[:, None]
# a sala: azulejo, vazia, comprida
ir = R.standard_normal((int(2.8 * SR), 2)) * np.exp(-np.arange(int(2.8 * SR)) / SR * 2.1)[:, None]; ir = np.stack([f(ir[:, c], [240, 5200], 'band') for c in (0, 1)], 1); ir /= np.sqrt((ir ** 2).sum(0))
def rev(x): y = np.stack([fftconvolve(x[:, c], ir[:, c]) for c in (0, 1)], 1); z = y[:N].copy(); z[:len(y) - N] += y[N:]; return z
mix = seco + out + rev(out) * .55 + rev(seco) * .2; mix = np.stack([f(mix[:, c], 9500) for c in (0, 1)], 1); mix = np.tanh(mix / np.percentile(np.abs(mix), 99.7) * .8) * .82
A = os.path.dirname(os.path.abspath(__file__)); dst = os.path.join(A, '../download/audio/sfx/mercado-olhar.mp3')
p = subprocess.Popen(['ffmpeg', '-y', '-loglevel', 'error', '-f', 's16le', '-ar', str(SR), '-ac', '2', '-i', '-', '-b:a', '112k', dst], stdin=subprocess.PIPE); p.communicate((mix * 32767).astype('<i2').tobytes()); print(os.path.getsize(dst) // 1024, 'KB', 'rms', np.sqrt((mix ** 2).mean()))
for s in range(0, 64, 8): print(s, round(float(np.sqrt((mix[s * SR:(s + 8) * SR] ** 2).mean())), 3), round(float(np.sqrt((mix[s * SR:s * SR + 2000] ** 2).mean())), 3), end=' | ')
