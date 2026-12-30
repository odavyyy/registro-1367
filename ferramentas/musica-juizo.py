# Gera download/audio/batalha/juizo-final.mp3, o tema da primeira forma do Homem-Distinto (v1.17.0). A segunda é de musica-juizo-2.py.
# Rock eletrônico instrumental: bateria, baixo, guitarra distorcida e sintetizador 8-bit. Melodia própria, tudo síntese.   uso: python3 ferramentas/musica-juizo.py
import numpy as np, subprocess, os
from scipy.signal import butter, sosfilt
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'download', 'audio', 'batalha'); SR = 44100; R = np.random.default_rng(67)
hz = lambda m: 440 * 2 ** ((m - 69) / 12); T = lambda d: np.arange(int(d * SR)) / SR
filt = lambda x, f, t='low', o=2: sosfilt(butter(o, f, t, fs=SR, output='sos'), x)
serra = lambda f, t, p=0.: 2 * ((f * t + p) % 1) - 1
def env(n, a=.004, r=.03):
    e = np.ones(n); i, j = min(n, int(a * SR)), min(n, int(r * SR)); e[:i] = np.linspace(0, 1, i); e[n - j:] *= np.linspace(1, 0, j); return e
def pulso(f, d, duty=.25, vib=.0, desc=2.2):   # o som de videogame
    t = T(d); fase = np.cumsum(f * (1 + vib * np.sin(2 * np.pi * 6.2 * t) * np.minimum(1, t * 5))) / SR; return np.where(fase % 1 < duty, 1., -1.) * np.exp(-t * desc) * env(len(t))
def tri(f, d): t = T(d); return (2 * np.abs(serra(f, t)) - 1) * env(len(t))
def guitarra(f, d, abafa=False):   # quinta e oitava, saturação e caixa
    t = T(d); x = sum(serra(f * k * (1 + q), t, p) * g for k, q, p, g in [(1, .002, 0, 1), (1, -.0025, .3, 1), (1.4983, .001, .6, .8), (2, -.001, .1, .5)]); x *= np.exp(-t * (17 if abafa else 1.3)); x = np.tanh(filt(x, 110, 'high') * 5.5); x = filt(filt(x, 3900, 'low', 4), 95, 'high'); return (x + .5 * filt(x, [700, 1500], 'band')) * env(len(t), .002, .012)
def baixo(f, d): t = T(d); x = serra(f, t) + .9 * np.sin(2 * np.pi * f * t); return filt(np.tanh(x * 2.2), 950) * np.exp(-t * 3) * env(len(t), .002, .012)
BUMBO = (lambda t: np.tanh(3.5 * np.sin(2 * np.pi * (47 * t + 7.5 * (1 - np.exp(-t * 42))))) * np.exp(-t * 11) + .25 * R.standard_normal(len(t)) * np.exp(-t * 260))(T(.28))
CAIXA = (lambda t: np.tanh(filt(R.standard_normal(len(t)), [1100, 8000], 'band') * 2.6 * np.exp(-t * 15) + 1.1 * np.sin(2 * np.pi * (188 * t + 1.4 * (1 - np.exp(-t * 60)))) * np.exp(-t * 22)))(T(.24))
CHIMBAL = (lambda t: filt(R.standard_normal(len(t)), 7800, 'high') * np.exp(-t * 60))(T(.06)); ABERTO = (lambda t: filt(R.standard_normal(len(t)), 6500, 'high') * np.exp(-t * 11))(T(.3)); PRATO = (lambda t: filt(R.standard_normal(len(t)), [3500, 14000], 'band') * np.exp(-t * 2.6))(T(1.6))
tom = lambda f: (lambda t: np.tanh(2.4 * np.sin(2 * np.pi * (f * t + f * .05 * (1 - np.exp(-t * 30))))) * np.exp(-t * 10))(T(.3))
def coro(m, d): t = T(d); x = sum(serra(hz(m) * (1 + R.uniform(-.006, .006)), t, R.random()) for _ in range(6)) / 4; return (filt(x, [450, 820], 'band') * 1.6 + filt(x, [1500, 2600], 'band') * .5) * np.minimum(1, t * 6) * np.minimum(1, (t[-1] - t) * 6)

# frases de 16 passos: (passo, nota relativa ao tom, duração em passos). Tom menor com a quinta diminuta
TEMA = [[(0, 12, 2), (2, 7, 1), (3, 12, 2), (6, 15, 1), (7, 14, 2), (10, 10, 1), (11, 14, 1), (12, 7, 4)], [(0, 8, 2), (2, 12, 1), (3, 15, 3), (6, 14, 2), (8, 12, 2), (10, 10, 2), (12, 8, 2), (14, 10, 2)],
        [(0, 10, 2), (2, 14, 1), (3, 17, 2), (6, 19, 1), (7, 17, 2), (10, 15, 2), (12, 14, 2), (14, 10, 2)], [(0, 11, 3), (3, 14, 3), (6, 17, 2), (8, 20, 2), (10, 19, 2), (12, 18, 1), (13, 17, 1), (14, 14, 2)]]
RESP = [[(0, 19, 3), (3, 17, 1), (4, 15, 2), (6, 14, 2), (8, 15, 1), (9, 14, 1), (10, 12, 2), (12, 7, 4)], [(0, 20, 3), (3, 19, 1), (4, 15, 2), (6, 12, 2), (8, 15, 2), (10, 19, 2), (12, 20, 4)],
        [(0, 22, 3), (3, 20, 1), (4, 17, 2), (6, 14, 2), (8, 17, 1), (9, 19, 1), (10, 17, 2), (12, 14, 4)], [(0, 23, 2), (2, 20, 2), (4, 17, 2), (6, 14, 2), (8, 11, 1), (9, 14, 1), (10, 17, 1), (11, 20, 1), (12, 23, 4)]]
RAIZ = [0, -4, -2, -5]; TRI = [[0, 3, 7], [0, 4, 7], [0, 4, 7], [0, 4, 7]]   # i, VI, VII, V
def faz(nome, bpm, tom0, secoes):
    S = 60 / bpm / 4; BAR = 16 * S; NB = sum(n for _, n in secoes); N = int(BAR * NB * SR); out = np.zeros((N, 2)); eco = np.zeros((N, 2))
    def poe(x, t, g, pan=0., e=0.):
        i = (np.arange(len(x)) + int(t * SR)) % N; a = (pan + 1) * np.pi / 4; np.add.at(out, (i, 0), x * g * np.cos(a)); np.add.at(out, (i, 1), x * g * np.sin(a))
        if e: np.add.at(eco, (i, 0), x * g * e); np.add.at(eco, (i, 1), x * g * e)
    b = 0
    for tipo, n in secoes:
        for k in range(n):
            t0, c, ult = b * BAR, k % 4, k == n - 1; r = tom0 + RAIZ[c]; P = lambda s: t0 + s * S; meio = tipo == 'meio'; fr = tipo in ('fria', 'fria2')
            # bateria
            if k == 0 and not fr: poe(PRATO, t0, .3, .3); poe(PRATO, t0, .22, -.5)
            BB = {'riff': [0, 3, 6, 8, 11, 14], 'tema': [0, 3, 6, 10, 11, 14], 'resp': [0, 2, 3, 6, 8, 10, 11, 14], 'solo': [0, 2, 4, 6, 8, 10, 12, 14], 'furia': list(range(16)), 'meio': [0, 6, 7], 'fria': [0], 'fria2': [0, 8]}[tipo]
            for s in BB: poe(BUMBO, P(s), .5 if tipo == 'furia' and s % 2 else .74)
            for s in ([8] if meio else [] if fr else [4, 12]): poe(CAIXA, P(s), .56, .06, .12)
            if not fr:
                for s in range(0, 16, 1 if tipo in ('solo', 'furia') else 2): poe(ABERTO if s % 8 == 6 else CHIMBAL, P(s), .15 if s % 4 else .22, -.35)
            else:
                for s in range(0, 16, 4): poe(CHIMBAL, P(s + 2), .13, .4)
            if ult: [poe(tom(f), P(8 + i), .5, -.5 + i * .14) for i, f in enumerate([196, 196, 165, 165, 131, 131, 98, 82])]; poe(CAIXA, P(15), .5)
            # baixo galopando
            for s in range(16):
                if fr and s not in (0, 6, 8, 14): continue
                if meio and s % 2: continue
                if s % 4 == 1 and tipo not in ('solo', 'furia', 'resp'): continue
                poe(baixo(hz(r - 24 + (12 if s in (7, 15) else 0)), S * .95), P(s), .34)
            # guitarras, uma de cada lado
            if not fr:
                gt = [(0, 6, 0), (8, 6, 0)] if meio else [(0, 1, 1), (1, 1, 1), (2, 1, 1), (3, 3, 0), (6, 1, 1), (7, 1, 1), (8, 3, 0), (11, 1, 1), (12, 1, 1), (13, 1, 1), (14, 2, 0)] if tipo in ('riff', 'tema') else [(s, 1, s % 4 != 0) for s in range(12)] + [(12, 4, 0)]
                for s, d, m in gt:
                    f = hz(r - 12 + (6 if tipo == 'riff' and c == 3 and s >= 8 else 3 if tipo == 'riff' and s == 14 else 0))
                    for l in (-1, 1): poe(guitarra(f * (1 + l * .0018), S * d * .96, m), P(s) + (.006 if l > 0 else 0), .21, l * .82)
            # sintetizador
            if tipo in ('tema', 'furia', 'meio'):
                for s, m, d in (TEMA if k % 8 < 4 or tipo == 'tema' else RESP)[c]:
                    x = pulso(hz(tom0 + m + 12), S * d * .95, .25, .006 if d > 2 else 0, 1.6); poe(x, P(s), .15, .12, .4); poe(pulso(hz(tom0 + m + 12) * 1.004, S * d * .95, .5, 0, 2), P(s), .07, -.4)
                    if k >= 4 or tipo == 'furia': poe(guitarra(hz(tom0 + m), S * d * .98), P(s), .1, .35, .2)
            if tipo == 'resp':
                for s, m, d in RESP[c]: poe(pulso(hz(tom0 + m + 12), S * d * .97, .125, .008, 1.2), P(s), .17, -.1, .45); poe(guitarra(hz(tom0 + m), S * d * .98), P(s), .13, .4, .3)
            if tipo in ('solo', 'furia', 'fria', 'fria2', 'resp'):
                a = TRI[c]; v = [a[0], a[1], a[2], 12 + a[0], 12 + a[1], a[2], 12 + a[0], a[1]]
                for s in range(16): poe(pulso(hz(r + v[(s * (3 if k % 2 else 1)) % 8] + (24 if tipo == 'solo' else 12)), S * .8, .5 if s % 2 else .125, 0, 9), P(s), .12 if tipo == 'solo' else .065, np.sin(s) * .7, .5)
            if tipo == 'solo':
                esc = [0, 2, 3, 5, 6, 7, 10, 12, 14, 15, 17, 18, 19, 22]; i = (k * 3) % 6
                for s in range(16): i = max(0, min(13, i + [1, 1, -2, 3, -1, 2, -1, 1][(s + k) % 8] * (1 if (k + s // 8) % 2 == 0 else -1))); poe(guitarra(hz(tom0 + 12 + esc[i]), S * .97), P(s), .13, .15, .3)
            if fr or meio or tipo == 'furia':
                for m in TRI[c]: poe(coro(r + m, BAR), t0, .12 if tipo != 'furia' else .07, (m - 4) * .12, .3)
            if fr:
                for s, m, d in [(0, 12, 6), (6, 15, 4), (10, 14, 6)] if c % 2 == 0 else [(0, 11, 8), (8, 18, 4), (12, 17, 4)]: poe(tri(hz(tom0 + m + 12), S * d), P(s), .13, 0, .6)
            b += 1
    for q, g in ((3, .45), (6, .26), (9, .13)): out += np.roll(eco if q % 2 else eco[:, ::-1], int(q * S * SR), 0) * g
    for c in (0, 1): out[:, c] = filt(out[:, c], 32, 'high')
    out = np.tanh(out / np.percentile(np.abs(out), 99.7) * 1.25); out *= .66 / np.abs(out).max()
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', '-b:a', '160k', os.path.join(D, nome + '.mp3')], input=out.astype(np.float32).tobytes(), check=True); print(nome, round(N / SR, 1), 's')
if __name__ == '__main__':   # v1.19.0: a segunda forma tem música própria (musica-juizo-2.py), que usa os instrumentos daqui
    faz('juizo-final', 164, 52, [('fria', 4), ('riff', 4), ('tema', 8), ('resp', 8), ('meio', 4), ('fria2', 4), ('riff', 4), ('solo', 8), ('tema', 8)])
