# Gera download/audio/batalha/juizo-final-2.mp3: "Juízo em Compasso de Baile", a segunda forma do Homem-Distinto (v1.19.0).
# Composição própria. Os instrumentos são os da primeira forma (guitarra, sintetizador, coro, bateria: musica-juizo.py), mas o chão mudou: suíngue de big band em ré menor,
# baixo caminhando, metais, piano de cabaré e clarinete. A melodia é uma releitura do motivo de "Derrote o Pássaro" (a terça que cai: ♭3, 2, 1, e a resposta 4, ♭3, 2),
# que na volta final toca JUNTO com o tema da primeira forma.   uso: python3 ferramentas/musica-juizo-2.py
import importlib.util, os, subprocess, numpy as np
A = os.path.dirname(os.path.abspath(__file__)); sp = importlib.util.spec_from_file_location('mj', os.path.join(A, 'musica-juizo.py')); mj = importlib.util.module_from_spec(sp); sp.loader.exec_module(mj)
SR, hz, T, filt, serra, env, pulso, guitarra, coro, BUMBO, CAIXA, PRATO, tom = mj.SR, mj.hz, mj.T, mj.filt, mj.serra, mj.env, mj.pulso, mj.guitarra, mj.coro, mj.BUMBO, mj.CAIXA, mj.PRATO, mj.tom
R = np.random.default_rng(1367); BPM = 168; Q = 60 / BPM; BAR = 4 * Q; D0 = 50   # ré
sw = lambda b: (int(b) + (2 / 3 if abs(b % 1 - .5) < .01 else b % 1)) * Q   # a colcheia "fora" cai no último terço do tempo

def metal(f, d, forte=1., surdina=False, cai=False):   # três trompetes que não concordam totalmente na afinação; o brilho abre com o ataque
    n = int(d * SR); t = np.arange(n) / SR; q = 1 + .006 * np.sin(2 * np.pi * 5.4 * t) * np.clip((t - .16) * 5, 0, 1) - .035 * np.exp(-t * 38)
    if cai: q *= 1 - .22 * np.clip((t - d * .55) / (d * .45), 0, 1) ** 1.6
    x = sum(2 * ((np.cumsum(f * k * q) / SR + p) % 1) - 1 for k, p in ((1, .1), (1.004, .5), (.9965, .8)))
    a = np.minimum(1, t * 34) * (.62 + .38 * np.exp(-t * 7)); esc = filt(x, min(9000, f * 2.4)); cla = filt(x, min(10500, f * 7)); br = np.clip(.25 + .75 * np.exp(-((t - .05) / .12) ** 2) * forte + .3 * forte, 0, 1); y = np.tanh((esc * (1 - br) + cla * br) * .8 * forte)
    if surdina: y = filt(y, [900, 2600], 'band') * 2.1
    return y * a * env(n, .008, .04)
def clarinete(f, d):
    t = T(d); v = 1 + .004 * np.sin(2 * np.pi * 5 * t) * np.clip((t - .2) * 4, 0, 1); p = 2 * np.pi * np.cumsum(f * v) / SR; return sum(np.sin(p * k) * g for k, g in ((1, 1), (3, .42), (5, .16), (7, .09), (2, .05))) * np.minimum(1, t * 22) * env(len(t), .01, .05)
def piano(f, d):   # piano de cabaré: duas cordas desafinadas e o martelo
    t = T(d); x = sum(np.sin(2 * np.pi * f * k * (1 + z) * t * np.sqrt(1 + .0004 * k * k)) * g * np.exp(-t * (2.2 + k * 1.1)) for k, g in ((1, 1), (2, .6), (3, .42), (4, .25), (5, .15), (6, .09)) for z in (-.0022, .0026)); x[:260] += R.standard_normal(min(260, len(x)))[:len(x)] * .5 * np.linspace(1, 0, min(260, len(x))); return x * env(len(t), .001, .05) * .5
def contra(f, d):   # contrabaixo beliscado por cima do baixo elétrico da 1ª forma
    t = T(d); x = np.sin(2 * np.pi * f * t) + .55 * np.sin(4 * np.pi * f * t) * np.exp(-t * 6) + .3 * serra(f, t) * np.exp(-t * 14); return (np.tanh(x * 1.5) * np.exp(-t * 3.6) + .25 * filt(R.standard_normal(len(t)), 1800) * np.exp(-t * 90)) * env(len(t), .003, .03)
RIDE = (lambda t: filt(R.standard_normal(len(t)), [5200, 11000], 'band') * np.exp(-t * 9) + .12 * sum(np.sin(2 * np.pi * f * t) for f in (3170, 4210, 5330)) * np.exp(-t * 6))(T(.5)); PEDAL = (lambda t: filt(R.standard_normal(len(t)), 8200, 'high') * np.exp(-t * 75))(T(.05)); FANTASMA = CAIXA * .25; SINO = lambda f, d: (lambda t: sum(np.sin(2 * np.pi * f * k * t) * g * np.exp(-t * z) for k, g, z in ((.5, .6, .7), (1, 1, 1), (1.19, .5, 1.4), (1.5, .4, 1.6), (2, .5, 2), (2.74, .25, 3))))(T(d))

# harmonia de 8 compassos: (raiz, terças e sétimas). i i V7 V7 | iv V7/V V7 i, com a cadência em 7 diminuto que o cabaré gosta
I, V, IV, II, VI = (0, (3, 7, 9)), (7, (11, 14, 17)), (5, (8, 12, 15)), (2, (6, 9, 12)), (8, (12, 15, 18))
CAN = [I, I, V, V, IV, II, V, I]; PONTE = [IV, IV, I, I, VI, VI, V, V]
# o motivo do Pássaro, virado: (compasso, tempo, nota acima de ré, duração em tempos). A terça agarra, escorrega por semitom e cai na tônica; a resposta sobe para a quarta
PASSARO = [(0, 0, 15, 1.5), (0, 1.5, 15, .5), (0, 2, 14, 1), (0, 3, 13, .5), (0, 3.5, 12, 1.5), (1, 1, 7, .5), (1, 1.5, 12, 1), (1, 2.5, 15, 1.5),
           (2, 0, 14, 1.5), (2, 1.5, 11, .5), (2, 2, 14, 1), (2, 3, 7, 1), (3, .5, 14, 1), (3, 1.5, 16, .5), (3, 2, 17, 2),
           (4, 0, 17, 1.5), (4, 1.5, 17, .5), (4, 2, 15, 1), (4, 3, 14, .5), (4, 3.5, 12, 1.5), (5, 1, 14, .5), (5, 1.5, 18, 1), (5, 2.5, 21, 1.5), (6, 0, 19, 1), (6, 1, 17, .5), (6, 1.5, 14, 1), (6, 2.5, 13, .5), (6, 3, 11, 1), (7, 0, 12, 2), (7, 2.5, 12, .5), (7, 3, 14, .5)]
# o tema da primeira forma, no suíngue: as mesmas alturas do primeiro gesto dela, outra respiração
GUARDIAO = [(0, 0, 12, 1), (0, 1, 7, .5), (0, 1.5, 12, 1), (0, 2.5, 15, .5), (0, 3, 14, 1), (1, .5, 10, .5), (1, 1, 14, .5), (1, 1.5, 7, 2), (2, 0, 11, 1), (2, 1, 7, .5), (2, 1.5, 14, 1), (2, 2.5, 17, .5), (2, 3, 14, 1), (3, .5, 13, .5), (3, 1, 14, 2),
            (4, 0, 12, 1), (4, 1, 8, .5), (4, 1.5, 12, 1), (4, 2.5, 15, .5), (4, 3, 17, 1), (5, .5, 18, .5), (5, 1, 14, .5), (5, 1.5, 9, 2), (6, 0, 11, 1), (6, 1, 14, .5), (6, 1.5, 17, 1), (6, 2.5, 20, 1), (6, 3.5, 19, .5), (7, 0, 12, 1.5), (7, 2, 7, .5), (7, 2.5, 12, 1)]
SEC = [('abre', 4, CAN), ('riff', 4, CAN), ('passaro', 8, CAN), ('guardiao', 8, CAN), ('ponte', 8, PONTE), ('cabare', 8, CAN), ('sobe', 4, [V, V, V, V]), ('passaro2', 8, CAN), ('duelo', 8, CAN), ('fim', 4, [VI, V, I, V])]
NB = sum(n for _, n, _ in SEC); N = int(NB * BAR * SR); out = np.zeros((N, 2)); eco = np.zeros((N, 2))
def poe(x, t, g, pan=0., e=0.):
    i = (np.arange(len(x)) + int(t * SR)) % N; a = (pan + 1) * np.pi / 4
    np.add.at(out, (i, 0), x * g * np.cos(a)); np.add.at(out, (i, 1), x * g * np.sin(a))
    if e: np.add.at(eco, (i, 0), x * g * e); np.add.at(eco, (i, 1), x * g * e)
def melodia(l, t0, n, toca):
    for c, b, m, d in l:
        if c < n: toca(t0 + c * BAR + sw(b), D0 + m, max(.09, sw(b + d) - sw(b)) * .94)
def caminha(can, k, prox):   # baixo caminhando: tônica, terça ou quinta, passagem, sensível da próxima
    r, n = can[k]; p = prox[0]; q = [r, n[0], n[1] if k % 2 else r + 7, p + (1 if (k + r) % 2 else -1)]; return [x - 12 if x > 11 else x for x in q]
b = 0
for tipo, n, can in SEC:
    t0 = b * BAR; cheio = tipo in ('riff', 'passaro', 'guardiao', 'passaro2', 'duelo', 'fim'); leve = tipo == 'cabare'; ponte = tipo == 'ponte'
    for k in range(n):
        t = t0 + k * BAR; r, no = can[k % len(can)]; prox = can[(k + 1) % len(can)]; ult = k == n - 1
        # bateria: condução de jazz com o bumbo e a caixa da primeira forma
        if tipo != 'abre':
            for x in (0, 1, 1.5, 2, 3, 3.5): poe(RIDE, t + sw(x), (.2 if x % 1 == 0 else .13) * (.7 if leve else 1), .4)
            for x in (1, 3): poe(PEDAL, t + sw(x), .3, -.4)
            for x in ((0, 2) if leve else (0, 1.5, 2, 3.5) if ponte else (0, 1, 2, 3)): poe(BUMBO, t + sw(x), .28 if leve else .48)
            if not leve:
                for x in (1, 3): poe(CAIXA, t + sw(x), .52, .05, .12)
            for x in (.5, 2.5, 3.5): poe(FANTASMA, t + sw(x), .36, .1)
            if k == 0: poe(PRATO, t, .3, .3); poe(PRATO, t, .2, -.5)
            if ult and tipo != 'sobe':
                for i, f in enumerate([220, 220, 165, 165, 124, 98]): poe(tom(f), t + 2 * Q + i * Q / 3, .52, -.5 + i * .2)
                poe(CAIXA, t + sw(3.5), .5)
        elif k == 3:
            for i in range(12): poe(CAIXA, t + i * Q / 3, .1 + i * .035, 0)
        if tipo == 'sobe':
            for i in range(12): poe(CAIXA, t + i * Q / 3, .1 + (k * 12 + i) * .009, .1); poe(tom(82 + k * 14), t + i * Q / 3, .16 + k * .06, -.2)
        # baixo
        if tipo == 'abre': poe(contra(hz(D0 - 24 + r), BAR * .9), t, .4)
        elif tipo == 'sobe': [poe(contra(hz(D0 - 17 + k), Q * .6), t + x * Q, .42) for x in range(4)]
        else:
            for x, m in enumerate(caminha(can, k, prox)): poe(contra(hz(D0 - 24 + m + (12 if m < -7 else 0)), Q * .95), t + x * Q, .46); poe(mj.baixo(hz(D0 - 24 + m), Q * .9), t + x * Q, .13 if leve else .22)
        # guitarras: os acordes secos da primeira forma, agora no contratempo
        if cheio or tipo == 'sobe':
            for x, d, m in (((0, 1.2, 0), (1.5, .4, 1), (2.5, 1.2, 0)) if tipo != 'sobe' else tuple((i / 1, .4, 1) for i in range(4))):
                f = hz(D0 - 12 + r - (12 if r > 6 else 0) + (k if tipo == 'sobe' else 0))
                for l in (-1, 1): poe(guitarra(f * (1 + l * .0018), Q * d, m), t + sw(x) + (.006 if l > 0 else 0), .19, l * .85)
        # metais em bloco, respondendo
        def bloco(x, d, g=.075, **kw):
            for i, m in enumerate(no): poe(metal(hz(D0 + 12 + m - (12 if m > 13 else 0)), sw(x + d) - sw(x), 1.1, **kw), t + sw(x), g, -.55 + i * .5, .2)
        if tipo in ('riff', 'fim'): bloco(.5, .5, .1); bloco(1.5, 1, .1); bloco(3.5, .4, .09)
        if tipo in ('guardiao', 'duelo') and k % 2: bloco(2.5, .4); bloco(3, .8, cai=ult)
        if ponte: bloco(0, 3.6 if k % 2 == 0 else 1.4, .06, surdina=k < 4); k % 2 and (bloco(2, .4, .09), bloco(2.5, 1, .09, cai=True))
        if tipo == 'passaro' and k % 4 == 3: bloco(2.5, .4, .06); bloco(3.5, .4, .06)
        # piano de cabaré
        if leve or tipo in ('passaro', 'ponte', 'passaro2'):
            for x in (1, 3) if not leve else (.5, 1, 2.5, 3): [poe(piano(hz(D0 + m), Q * .7), t + sw(x), .13 if leve else .08, -.45 + i * .1, .15) for i, m in enumerate(no)]
        # coro e sinos: o tribunal continua ali
        if tipo in ('abre', 'ponte', 'duelo', 'fim', 'sobe'):
            for m in (0, no[0], no[1]): poe(coro(D0 + (r - 12 if r > 6 else r) * (m == 0) + (m if m else 0), BAR), t, .11 if tipo in ('abre', 'sobe') else .06, (m - 5) * .07, .3)
        if tipo == 'abre' or (tipo == 'duelo' and k % 4 == 0): poe(SINO(hz(D0 + 12), 3.4), t, .17, -.2, .4)
    # quem canta em cada parte
    def voz(l, f, g, pan, e=.3): melodia(l, t0, n, lambda t, m, d: poe(f(hz(m), d), t, g, pan, e))
    sint = lambda f, d: pulso(f, d, .25, .006 if d > .3 else 0, 1.5)
    if tipo == 'abre': melodia([(0, 0, 15, 4), (1, 0, 14, 2), (1, 2, 13, 2), (2, 0, 12, 3), (2, 3, 11, 1), (3, 0, 14, 3.5)], t0, 4, lambda t, m, d: (poe(metal(hz(m), d, .9, True), t, .2, -.1, .5), poe(clarinete(hz(m + 12), d), t, .05, .3, .5)))
    if tipo == 'passaro': voz(PASSARO, lambda f, d: metal(f * 2, d, 1.15), .25, -.1); voz(PASSARO, lambda f, d: metal(f, d, 1), .12, .3)
    if tipo == 'guardiao': voz(GUARDIAO, lambda f, d: guitarra(f, d), .17, .2); voz(GUARDIAO, lambda f, d: sint(f * 2, d), .13, -.2, .4)
    if tipo == 'ponte': voz([(0, 0, 20, 3), (0, 3, 19, .5), (0, 3.5, 17, 2), (2, 0, 15, 3), (2, 3, 14, .5), (2, 3.5, 12, 2), (4, 0, 20, 2), (4, 2, 24, 2), (5, 0, 23, 1.5), (5, 1.5, 20, 2), (6, 0, 19, 1), (6, 1, 17, 1), (6, 2, 14, 1), (6, 3, 11, 1), (7, 0, 19, 3)], lambda f, d: sint(f * 2, d) * .6 + guitarra(f, d) * .8, .14, .05, .4)
    if tipo == 'cabare':
        voz(PASSARO, lambda f, d: clarinete(f * 2, d), .25, .15, .35); voz([(c, x + .5 if x % 1 == 0 and x < 3 else x, m - 12, d * .5) for c, x, m, d in PASSARO if c % 2], lambda f, d: metal(f * 2, d, .9, True), .13, -.4, .3)
    if tipo == 'sobe':
        for i in range(48): poe(sint(hz(D0 + 7 + [0, 4, 7, 10, 12, 10, 7, 4][i % 8] + 12 * (i // 16)), Q / 3), t0 + i * Q / 3, .07 + i * .0016, np.sin(i) * .7, .4)
        voz([(0, 0, 11, 3.5), (1, 0, 14, 3.5), (2, 0, 17, 3.5), (3, 0, 20, 2), (3, 2, 19, 1.8)], lambda f, d: metal(f * 2, d, 1.2), .17, 0)
    if tipo in ('passaro2', 'duelo'):
        voz(PASSARO, lambda f, d: metal(f * 2, d, 1.25), .26, -.25); voz(PASSARO, lambda f, d: guitarra(f, d), .13, .3); voz(PASSARO, lambda f, d: sint(f * 2, d), .08, 0, .45)
    if tipo == 'duelo': voz(GUARDIAO, lambda f, d: sint(f * 4, d), .1, .55, .4); voz(GUARDIAO, lambda f, d: guitarra(f * .5, d), .13, -.5)
    if tipo == 'fim': voz([(0, 0, 20, 1.5), (0, 1.5, 20, .5), (0, 2, 19, 1), (0, 3, 18, .5), (0, 3.5, 17, 1.5), (1, 1.5, 14, 1), (1, 2.5, 11, 1.5), (2, 0, 12, 1.5), (2, 2, 15, .5), (2, 2.5, 14, .5), (2, 3, 13, .5), (2, 3.5, 12, 1.5), (3, 2, 11, .5), (3, 2.5, 14, .5), (3, 3, 17, .5), (3, 3.5, 13, .5)], lambda f, d: metal(f * 2, d, 1.2), .19, 0)
    b += n
for q, g in ((1.0, .4), (2.0, .22), (3.0, .1)): out += np.roll(eco if int(q) % 2 else eco[:, ::-1], int(q * Q * SR), 0) * g
for c in (0, 1): out[:, c] = filt(out[:, c], 34, 'high')
out = np.tanh(out / np.percentile(np.abs(out), 99.6) * 1.2); out *= .66 / np.abs(out).max()
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', '-b:a', '160k', os.environ.get('SAIDA') or os.path.join(mj.D, 'juizo-final-2.mp3')], input=out.astype(np.float32).tobytes(), check=True); print('juizo-final-2', round(N / SR, 1), 's')
