# Esculpe o homem do caixa do mercado abandonado (v1.19.0). Ninguém de verdade: o rosto nasce destas contas, em centímetros.
# Um campo de distância (crânio, mandíbula, nariz, pálpebras, orelhas) é visto do centro da cabeça para fora e vira três arquivos em download/img/caixa/:
#   forma.bin (raio de cada direção, grade GU x GV, Float32) · cor.webp (pele, barba por fazer, veias, sombra de contato) · relevo.webp (normais no espaço do objeto: rugas, poros, fios)
#   uso: python3 ferramentas/homem-caixa.py [escala da textura, 1 = final]
import os, sys, numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter, map_coordinates
Q = float(sys.argv[1]) if len(sys.argv) > 1 else 1.; W, H = int(1536 * Q), int(1280 * Q); GU, GV = 192, 168; C = np.array([0, -1.5, 0.], np.float32); R = np.random.default_rng(1367)
TETO, CHAO = np.radians(90), np.radians(-64)            # do topo da cabeça até o meio do pescoço
AZ = lambda s: np.pi * (.4 * s + .6 * s ** 3)            # s de -1 a 1: mais colunas na frente do rosto
def smin(a, b, k): h = np.clip(.5 + .5 * (b - a) / k, 0, 1); return b * (1 - h) + a * h - k * h * (1 - h)
def smax(a, b, k): return -smin(-a, -b, k)
def esf(p, c, r): return np.linalg.norm(p - np.float32(c), axis=-1) - r
def eli(p, c, r): q = (p - np.float32(c)); r = np.float32(r); k0 = np.linalg.norm(q / r, axis=-1); k1 = np.linalg.norm(q / (r * r), axis=-1); return k0 * (k0 - 1) / np.maximum(k1, 1e-6)
def cap(p, a, b, ra, rb=None): a, b = np.float32(a), np.float32(b); ba = b - a; h = np.clip(((p - a) @ ba) / (ba @ ba), 0, 1); return np.linalg.norm(p - a - h[..., None] * ba, axis=-1) - (ra + ((ra if rb is None else rb) - ra) * h)
def fio(p, pts, rs):
    d = None
    for i in range(len(pts) - 1): e = cap(p, pts[i], pts[i + 1], rs[i], rs[i + 1]); d = e if d is None else np.minimum(d, e)
    return d
def rot(p, c, a, eixo='z'):
    q = p - np.float32(c); s, k = np.sin(a), np.cos(a); x, y, z = q[..., 0], q[..., 1], q[..., 2]
    return np.stack([x * k - y * s, x * s + y * k, z] if eixo == 'z' else [x * k + z * s, y, -x * s + z * k] if eixo == 'y' else [x, y * k - z * s, y * s + z * k], -1)
OLHO = (3.2, 0., 7.35); RO = 1.24
def abertura(dx):   # contorno da pálpebra: canto de dentro mais baixo, teto cansado
    u = np.clip(dx / 1.52, -1, 1); return .43 * (1 - np.abs(u) ** 2.3) + .03 * u - .0, -.42 * (1 - np.abs(u) ** 2.0) + .03 * u
def cena(p):
    x = p[..., 0]; assim = 1 + .02 * np.sign(x)          # ninguém é simétrico
    s = p.copy(); s[..., 0] = np.abs(x) * assim; y, z = p[..., 1], p[..., 2]; X = s[..., 0]
    d = eli(s, (0, 3.6, -1.2), (7.35, 7.9, 9.5)); d = smin(d, eli(s, (0, -2.6, 1.7), (6.15, 8.2, 7.1)), 1.8)
    d = smin(d, eli(s, (0, 4.2, 4.6), (5.6, 4.4, 4.7)), 1.6)                                            # testa
    d = smin(d, cap(s, (4.75, -6.6, .2), (1.9, -10.2, 6.7), 1.2, 1.25), 2.2)                           # mandíbula
    d = smin(d, eli(s, (0, -10.3, 7.55), (1.9, 1.3, 1.5)), 1.8)                                      # queixo
    d = smin(d, eli(s, (4.05, -2.3, 5.75), (1.7, 1.3, 1.6)), 3.0)                                    # maçã do rosto
    d = smin(d, eli(s, (0, -6.7, 7.6), (3.0, 2.5, 2.0)), 1.4)                                           # a arcada
    d = smax(d, -eli(s, (6.25, -6.2, 7.2), (1.4, 2.4, 1.5)), 3.2)                                        # bochecha funda
    d = smax(d, -eli(s, (7.3, 1.6, 5.4), (1.0, 2.0, 2.2)), 1.6)                                         # têmpora
    d = smax(d, -eli(s, (3.0, -.15, 10.1), (1.95, 1.35, 1.75)), 1.3)                                    # órbita
    d = smin(d, cap(s, (1.3, 1.45, 8.55), (4.7, 1.55, 6.75), .62, .5), 1.0)                             # arco da sobrancelha
    # nariz
    d = smin(d, cap(s, (0, .75, 8.65), (0, -3.6, 10.55), .5, .74), 1.15); d = smin(d, eli(s, (0, -4.1, 10.75), (.9, .8, .9)), .95)
    d = smin(d, eli(s, (1.12, -4.4, 9.75), (.66, .66, .95)), .75); d = smin(d, cap(s, (0, -4.8, 10.4), (0, -5.2, 9.3), .3, .35), .5)
    d = smax(d, -eli(rot(s, (.62, -4.98, 10.1), .35), (0, 0, 0), (.36, .42, .62)), .22)               # narina
    d = smax(d, -cap(s, (1.75, -3.6, 9.5), (1.95, -4.8, 9.1), .06), .5)                               # a dobra da asa
    # pálpebras: uma casca por cima do globo, com um corte em amêndoa
    c = np.float32((OLHO[0], OLHO[1], OLHO[2])); casca = esf(s, c, RO + .13); d = smin(d, casca, .34)
    d = smax(d, -cap(s, (2.0, .62, 8.75), (4.45, .62, 7.95), .1), .3)                                    # sulco da pálpebra
    d = smin(d, cap(s, (2.15, -1.35, 8.35), (4.0, -1.55, 7.7), .28), .55); d = smax(d, -cap(s, (1.8, -1.15, 8.75), (3.4, -2.15, 8.55), .05), .5)   # bolsa e olheira
    # lábios finos e secos, fechados
    d = smin(d, fio(s, [(0, -6.78, 9.62), (.55, -6.64, 9.62), (1.5, -6.86, 9.2), (2.55, -7.22, 8.25)], [.3, .33, .27, .08]), .33); d = smin(d, fio(s, [(0, -7.62, 9.5), (1.1, -7.56, 9.22), (2.4, -7.26, 8.3)], [.36, .32, .07]), .36)
    d = smax(d, -fio(s, [(0, -7.13, 9.98), (.8, -7.1, 9.82), (1.7, -7.19, 9.3), (2.72, -7.36, 8.35)], [.075, .075, .07, .05]), .16)
    d = smax(d, -cap(s, (0, -5.5, 9.95), (0, -6.35, 9.95), .16), .3); d = smax(d, -cap(s, (0, -8.7, 9.35), (1.1, -8.6, 9.1), .2), .7)   # filtro; dobra do queixo
    d = smax(d, -fio(s, [(1.95, -4.6, 9.2), (2.75, -5.9, 8.75), (3.2, -7.3, 7.95), (3.15, -8.6, 7.6)], [.06, .1, .09, .02]), .6)   # o sulco ao lado da boca
    # pescoço
    d = smin(d, cap(p, (0, -8, -1.6), (0, -22, -3), 5.0, 5.5), 1.8); d = smin(d, eli(s, (0, -13.4, 3.1), (1.0, 1.4, 1.0)), 1.6)
    return d
def orelha(s):
    e = rot(rot(s, (6.75, -1.7, -1.3), -.3, 'y'), (0, 0, 0), .12, 'x'); o = eli(e, (0.25, 0, 0), (.62, 3.1, 1.75)); o = smax(o, -eli(e, (.95, .35, .15), (.5, 1.75, .95)), .25); o = smin(o, fio(e, [(.55, -1.0, 1.2), (.7, 1.6, 1.1), (.75, 2.6, 0), (.75, 1.6, -1.35), (.6, -.6, -1.2)], [.2, .26, .28, .26, .2]), .2); o = smin(o, eli(e, (.35, -2.6, .55), (.4, .75, .65)), .4); o = smin(o, eli(e, (.55, -.35, 1.15), (.3, .5, .3)), .2); return o
def cabelo(p):   # onde é cabelo (0 a 1): risca de lado, entradas, costeleta curta
    x, y, z = p[..., 0], p[..., 1], p[..., 2]; X = np.abs(x); linha = 6.7 + 1.5 * np.exp(-((X - 3.4) / 1.5) ** 2) - np.clip(X - 4.6, 0, 3) * 2.6 + .3 * np.sin(x * 5.1) * np.sin(x * 2.3) + .15 * np.sin(x * 17)
    f = y - linha; tr = (-1.8 - z) * 1.4 + 0 * y; lado = np.minimum(y + 1.6 + np.clip(-1.4 - z, 0, 9) * 1.0, (3.4 - z) * 1.2 + np.clip(y - 1, 0, 9) * .9); m = np.maximum(f, np.where(X > 4.4, lado, np.minimum(tr, y + 8.5 + 0 * z)))
    atras = np.minimum(-2.6 - z, y + 8.2); ov = ((y + 1.7) / 3.5) ** 2 + ((z + 1.4) / 2.1) ** 2; return np.clip(np.maximum(m, atras) / .8 + .5, 0, 1) * np.where((X > 5), np.clip((ov - .8) * 4, 0, 1), 1)
def ruido(p, esc, o=3, sem=0):
    g = np.random.default_rng(sem).standard_normal((32, 32, 32)).astype(np.float32); t = 0
    for k in range(o): t = t + map_coordinates(g, [(p[..., i] * esc * 2 ** k + i * 7.3 + k * 3.1).ravel() for i in range(3)], order=1, mode='grid-wrap').reshape(p.shape[:-1]) / 2 ** k
    return t
def direcoes(w, h):
    a, e = np.meshgrid(AZ(np.linspace(-1, 1, w)), np.linspace(TETO, CHAO, h)); return np.stack([np.sin(a) * np.cos(e), np.sin(e), np.cos(a) * np.cos(e)], -1).astype(np.float32)
def raio(dr):
    t = np.full(dr.shape[:-1], 24., np.float32)
    for _ in range(90): t -= np.clip(cena(C + dr * t[..., None]), -.6, 3) * .72
    return t
def normal(p, e=.035):
    n = np.stack([cena(p + np.float32(v) * e) - cena(p - np.float32(v) * e) for v in np.eye(3)], -1); return n / np.maximum(np.linalg.norm(n, axis=-1, keepdims=True), 1e-6)
def tira(f, passo=128): return np.concatenate([f(slice(i, i + passo)) for i in range(0, H, passo)])
dr = direcoes(W, H); t = tira(lambda s: raio(dr[s])); p = C + dr * t[..., None]; vol = lambda p: gaussian_filter(cabelo(p), 9 * p.shape[1] / 1536) * (.3 + .55 * np.clip((p[..., 1] - 4) / 5, 0, 1) + .3 * np.exp(-((p[..., 0] - 1.2) / 3) ** 2) * (p[..., 2] > 0) * np.clip((p[..., 1] - 6) / 3, 0, 1)); n = tira(lambda s: normal(p[s])); print('forma', t.min(), t.max())
x, y, z = p[..., 0], p[..., 1], p[..., 2]; X = np.abs(x); cab = cabelo(p); cab = gaussian_filter(cab, 2 * Q)
ao = sum(np.clip(tira(lambda s: cena(p[s] + n[s] * h)) / h, 0, 1) * w for h, w in ((.25, .3), (.7, .3), (1.8, .25), (3.6, .15)))
# --- relevo fino: poros, rugas, fios ---
gu, gv = np.meshgrid(np.arange(W), np.arange(H)); poro = ruido(p, 11, 2, 21); poro /= poro.std(); medio = ruido(p, 4.2, 2, 22); medio /= medio.std()
ruga = np.zeros((H, W), np.float32)
def risco(pts, larg, f):
    global ruga
    q = p.copy(); q[..., 0] = np.abs(x) if pts[0][0] >= 0 and len(pts[0]) == 3 else x; d = fio(q, pts, [0.] * len(pts)); ruga -= np.exp(-(d / larg) ** 2) * f
for yy, f in ((4.0, .5), (5.0, .62), (5.9, .4)):   # testa
    dy = yy + .16 * np.sin(x * .9 + yy) + .1 * np.sin(x * 2.3 + yy * 3) - .035 * X * X; ruga -= np.exp(-((y - dy) / .085) ** 2) * f * np.clip((4.9 - X) / 1.6, 0, 1) * (z > 3) * (.7 + .3 * np.sin(x * 3.1 + yy))
risco([(.55, 1.1, 9.2), (.62, 2.2, 9.2)], .09, .7)
for a in (-.55, -.2, .15, .5): risco([(4.95, -.1 + a * .35, 6.9), (6.0, .0 + a * 1.5, 5.6)], .055, .42)   # pé de galinha
for a in (.35, .62, .9): risco([(2.2, -.75 - a * .9, 8.7), (3.4, -1.0 - a * .95, 8.6), (4.4, -.8 - a * .8, 7.8)], .05, .34)
ruga -= np.exp(-((np.sin(x * 9.5 + 1.2 * np.sin(y * 3)) + 1) / .35) ** 2) * .55 * ((np.abs(y + 7.2) < .95) & (X < 2.5) & (z > 7.6))   # lábio rachado
pal = np.clip(1 - np.linalg.norm((p - np.float32(OLHO)) * (np.sign(x)[..., None] * np.float32((1, 0, 0)) + np.float32((0, 1, 1))) * 1.0 - 0, axis=-1) * 0, 0, 1)
barba = np.clip(gaussian_filter((((y < -5.4) & (y > -13.2) & (z > -1.2) & ~((np.abs(y + 7.2) < .8) & (X < 2.4))) & ((X > 2.9) | (y < -5.75))).astype(np.float32) * np.clip((-4.2 - y + X * .0) / 2.0, 0, 1), 9 * Q), 0, 1); barba = np.maximum(barba, np.clip((X - 5.3) / 1, 0, 1) * np.clip((-1.8 - y) / 1.5, 0, 1) * (z > -.6) * (z < 4.4) * (y > -9) * .8)
ponto = np.clip((ruido(p, 17, 1, 23) - .55) * 1.5, 0, 1)
fios = gaussian_filter(R.standard_normal((H, W)), (14 * Q, .75 * Q)); fios /= fios.std(); fiosH = gaussian_filter(R.standard_normal((H, W)), (1.1 * Q, 20 * Q)); fiosH /= fiosH.std(); topo = np.clip((y - 6.4) / 2.2, 0, 1); strand = fios * (1 - topo) + fiosH * topo
altura = poro * .0022 + medio * .0045 + ruga * .06 + ponto * barba * .014; altura = altura * (1 - cab) + cab * strand * .05
# as normais finas: gradiente da altura nas duas direções da superfície
du = (np.roll(p, -1, 1) - np.roll(p, 1, 1)); dv = np.gradient(p, axis=0) * 2; lu, lv = np.maximum(np.linalg.norm(du, axis=-1), .004), np.maximum(np.linalg.norm(dv, axis=-1), .004)
hu, hv = (np.roll(altura, -1, 1) - np.roll(altura, 1, 1)) / lu, np.gradient(altura, axis=0) * 2 / lv; lim = lambda a: np.clip(a, -.9, .9); nf = n - lim(hu)[..., None] * du / lu[..., None] - lim(hv)[..., None] * dv / lv[..., None]; nf /= np.linalg.norm(nf, axis=-1, keepdims=True)
# --- cor (linear 0 a 1, em sRGB) ---
cor = np.ones((H, W, 3), np.float32) * np.float32((.735, .63, .555)); misto = lambda a, c, k: a * (1 - k[..., None]) + np.float32(c) * k[..., None]; gau = lambda c, r: np.exp(-(((X - c[0]) / r[0]) ** 2 + ((y - c[1]) / r[1]) ** 2 + ((z - c[2]) / r[2]) ** 2))
g1, g2 = ruido(p, .55, 3, 5), ruido(p, 1.9, 3, 6); cor *= (1 + g1 * .022 + g2 * .02)[..., None]; cor = misto(cor, (.68, .56, .42), np.clip(g1 * .16 + .05, 0, .3))
for c, r, k in (((4.4, -3.2, 6.6), (2.4, 1.7, 3), .26), ((0, -4.2, 11), (1.5, 1.2, 1.6), .34), ((7.6, -1.6, -1), (1.6, 3.2, 2.2), .32), ((0, -10, 8.4), (2, 1.2, 2), .14)): cor = misto(cor, (.70, .42, .37), gau(c, r) * k * (1 + g2 * .12))
cor = misto(cor, (.50, .37, .38), np.clip(gau((2.9, -1.15, 8.4), (1.7, .95, 1.6)) * .62 + gau((3.1, .75, 8.2), (1.8, .6, 1.5)) * .32 + gau((1.55, -.35, 8.6), (.6, .9, 1)) * .3, 0, .75))   # olheira
veia = np.exp(-(np.abs(ruido(p * np.float32((1, 1.7, 1)), .34, 2, 9)) / .05) ** 2); cor = misto(cor, (.47, .49, .53), veia * np.clip(gau((6.6, 2.6, 4.2), (1.8, 3, 2.6)) * .4 + gau((3.2, .4, 8.5), (2, 1.2, 1.4)) * .3 + (y < -11.5) * .14, 0, .4))
lab = np.clip(gaussian_filter(((np.minimum(fio(np.stack([X, y, z], -1), [(0, -6.78, 9.72), (.55, -6.64, 9.72), (1.5, -6.86, 9.3), (2.55, -7.25, 8.3)], [.33, .36, .3, .1]), fio(np.stack([X, y, z], -1), [(0, -7.62, 9.65), (1.1, -7.56, 9.35), (2.4, -7.28, 8.35)], [.42, .38, .1])) < .06).astype(np.float32)), 2.2 * Q), 0, 1); cor = misto(cor, (.545, .375, .365), lab * .78); cor = misto(cor, (.66, .55, .50), lab * np.clip(-ruga, 0, 1) * .5)
cor = misto(cor, (.40, .34, .33), barba * .30); cor = misto(cor, (.17, .14, .13), np.clip(ponto * barba * 1.3, 0, .85))
# sobrancelhas: fio a fio
sob = np.zeros((H, W), np.float32); lin = np.stack([gu, gv], -1).astype(np.float32)
def pix(q): d = np.float32(q) - C; r = np.linalg.norm(d); a = np.arctan2(d[0], d[2]); e = np.arcsin(d[1] / r); s = np.interp(a, AZ(np.linspace(-1, 1, 4001)), np.linspace(-1, 1, 4001)); return (s + 1) / 2 * (W - 1), (TETO - e) / (TETO - CHAO) * (H - 1)
from PIL import ImageDraw
def pelos(l, larg): im = Image.new('L', (W * 2, H * 2)); g = ImageDraw.Draw(im); [g.line([(a * 2, b * 2) for a, b in q], fill=int(v * 255), width=max(1, int(larg * 2 * Q))) for q, v in l]; return np.asarray(im.resize((W, H), Image.LANCZOS), np.float32) / 255
L1 = []
for sx in (-1, 1):
    for i in range(900):
        u = R.random(); bx = 1.15 + 4.0 * u; by = 1.62 + .62 * np.sin(u * 2.5) - .45 * u + (R.random() - .5) * .78 * (1 - u * .55) * (1 if sx > 0 else 1.1); ang = (1.25 - 1.25 * min(1, u * 1.9)) + R.normal() * .2 - .18 * u; c = .42 + R.random() * .4; zz = 9.0 - .32 * (bx - 1) ** 1.25 + 0.
        L1.append((([pix((sx * (bx + np.cos(ang) * c * k), by + np.sin(ang) * c * k * (1 - .4 * k), zz - .12 * c * k)) for k in (0, .5, 1)]), .5 + R.random() * .5))
sob = pelos(L1, .95); cor = misto(cor, (.15, .12, .11), np.clip(sob * .92, 0, .93))
# cílios e borda da pálpebra
dx = X - OLHO[0]; hi, lo = abertura(dx); bd = np.maximum(y - hi, lo - y); perto = np.maximum(np.abs(dx) - 1.5, 0) * 4 + np.abs(bd); fr = (z > 6.8) & (X > 1.4) & (X < 5); cor = misto(cor, (.42, .25, .23), np.exp(-(perto / .12) ** 2) * fr * .75); cor = misto(cor, (.08, .06, .06), np.exp(-((bd - .1) / .07) ** 2) * fr * (y > .02) * (np.abs(dx) < 1.45) * .8); dentro = (bd < -.02) & (np.abs(dx) < 1.5) & fr; 
# cabelo: castanho apagado, com fios brancos na têmpora
branco = np.clip((X - 4.6) / 2.2, 0, 1) * np.clip((4.5 - y) / 3, 0, 1); ch = np.float32((.16, .13, .11)) * (1 + strand[..., None] * .26); ch = ch + (np.clip(strand - .35, 0, 2) * .22 * (branco * .9 + .08))[..., None]; cor = cor * (1 - cab[..., None]) + np.clip(ch, .02, .7) * cab[..., None]; raiz = np.exp(-((cab - .4) / .28) ** 2); cor = misto(cor, (.3, .24, .21), raiz * .35 * (strand > -.4))
for _ in range(26):   # sardas e manchas
    a = pix((R.uniform(-6, 6), R.uniform(-9, 7), 7.5)); d2 = ((gu - a[0]) ** 2 + (gv - a[1]) ** 2) / (R.uniform(1.4, 3.6) * Q) ** 2; cor = misto(cor, (.42, .29, .22), np.exp(-d2) * R.uniform(.25, .6) * (1 - cab))
cor *= (.30 + .70 * np.clip(ao, 0, 1) ** 1.15)[..., None]; cor *= (1 + poro * .012)[..., None]; cor *= (1 + np.clip(ruga, -1, 0) * .2)[..., None]
A = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../download/img/caixa'); os.makedirs(A, exist_ok=True)
ab = np.clip((bd + .015) / .03 + .5, 0, 1); ab[~(fr & (np.abs(dx) < 1.6))] = 1; ab = np.where(np.abs(dx) > 1.5, 1, ab)   # a fenda dos olhos é transparente
Image.fromarray((np.dstack([np.clip(cor, 0, 1), ab]) * 255).astype(np.uint8)).save(A + '/cor.webp', quality=88, alpha_quality=100, exact=True); Image.fromarray(((nf * .5 + .5) * 255).round().clip(0, 255).astype(np.uint8)).save(A + '/relevo.webp', quality=86)
dg = direcoes(GU, GV); g = raio(dg); g += vol(C + dg * g[..., None]); g.astype('<f4').tofile(A + '/forma.bin')
# a orelha (uma só; a outra é o espelho): malha de verdade, com a cor em cada vértice
from skimage.measure import marching_cubes
e = .13; gx, gy, gz = np.arange(5.4, 9.4, e), np.arange(-6, 2.6, e), np.arange(-5, 2, e); G = np.stack(np.meshgrid(gx, gy, gz, indexing='ij'), -1).astype(np.float32); vt, fc, nn, _ = marching_cubes(orelha(G), 0, spacing=(e, e, e)); vt = (vt + np.float32((gx[0], gy[0], gz[0]))).astype(np.float32)
nn = np.stack([orelha(vt + np.float32(v) * .04) - orelha(vt - np.float32(v) * .04) for v in np.eye(3)], -1); nn /= np.linalg.norm(nn, axis=-1, keepdims=True); oa = sum(np.clip(orelha(vt + nn * h) / h, 0, 1) * w for h, w in ((.3, .4), (.8, .35), (1.5, .25)))
ce = np.float32((.72, .57, .50)) * (.42 + .58 * oa[:, None]) * (1 + ruido(vt, 1.1, 2, 3)[:, None] * .03); print('orelha', len(vt), len(fc))
with open(A + '/orelha.bin', 'wb') as a: a.write(np.uint32([len(vt), len(fc) * 3]).tobytes() + vt.astype('<f4').tobytes() + nn.astype('<f4').tobytes() + np.clip(ce, 0, 1).astype('<f4').tobytes() + fc.astype('<u2').tobytes())
# o corpo, da gola até onde o balcão esconde: camisa de uniforme com as dobras que ela teria depois de dias na mesma posição
def corpo(p):
    s = p.copy(); s[..., 0] = np.abs(p[..., 0]); x, y, z = s[..., 0], s[..., 1], s[..., 2]
    d = eli(s, (0, -44, -3.5), (17.5, 27, 11.5)); d = smin(d, eli(s, (0, -31, -3), (17, 12, 10.5)), 6); d = smin(d, cap(s, (3, -19, -3.2), (18.5, -24.6, -3.8), 4.2, 5.6), 5); d = smin(d, cap(s, (19.6, -26, -3.8), (23.5, -52, -2.2), 5.6, 4.7), 3.2); d = smin(d, cap(s, (23.5, -52, -2.2), (19, -66, 12), 4.7, 3.8), 2)
    d = smax(d, -cap(p, (0, -10, -1.2), (0, -21, 1.2), 5.6, 5.8), 1.0)                                   # a abertura da gola
    d = d - .32 * ruido(p * np.float32((.55, .16, .5)), .55, 3, 31) * np.clip((-20 - y) / 8, 0, 1)      # caimento
    for a, b in (((15, -31, 6), (6, -45, 9)), ((16, -33, 5), (9, -56, 8)), ((18, -40, 3), (23, -48, 3)), ((21, -52, 3), (26, -55, 1))): d = smax(d, -cap(s, a, b, .3), 1.4)
    return np.maximum(d, -74 - y)
e = 1.05; gx, gy, gz = np.arange(-32, 32.1, e), np.arange(-75, -10, e), np.arange(-18, 20, e); G = np.stack(np.meshgrid(gx, gy, gz, indexing='ij'), -1).astype(np.float32); vt, fc, _, _ = marching_cubes(corpo(G), 0, spacing=(e, e, e)); vt = (vt + np.float32((gx[0], gy[0], gz[0]))).astype(np.float32)
for _ in range(2): nn = np.stack([corpo(vt + np.float32(v) * .12) - corpo(vt - np.float32(v) * .12) for v in np.eye(3)], -1); nn /= np.maximum(np.linalg.norm(nn, axis=-1, keepdims=True), 1e-6)
oa = sum(np.clip(corpo(vt + nn * h) / h, 0, 1) * w for h, w in ((.8, .35), (2.5, .35), (6, .3))); ce = np.ones((len(vt), 3), np.float32) * (.3 + .7 * oa[:, None]); print('corpo', len(vt), len(fc))
with open(A + '/corpo.bin', 'wb') as a: a.write(np.uint32([len(vt), len(fc) * 3]).tobytes() + vt.astype('<f4').tobytes() + nn.astype('<f4').tobytes() + np.clip(ce, 0, 1).astype('<f4').tobytes() + fc.astype('<u2').tobytes())
print({f: os.path.getsize(A + '/' + f) // 1024 for f in os.listdir(A)})
