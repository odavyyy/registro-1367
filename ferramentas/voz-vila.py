# Dublagem da Vila do Precipício (v1.8.0) sem o VoiceStudio. Vozes 100% sintéticas: Kokoro (3 vozes pt-BR) e Piper (faber), com tom, ritmo e efeito por personagem.
# O Mago, o Macaco e o Pássaro das Esferas continuam com a voz que já tinham: a fala nova é convertida para ela (kNN-VC, com as falas antigas deles de referência).
#   node ferramentas/lista-voz.mjs > falas.json && python3 ferramentas/voz-vila.py falas.json PASTA_DOS_MODELOS [QUEM|teste|amostras|id,id...]
# PASTA_DOS_MODELOS: kokoro-multi-lang-v1_0, vits-piper-pt_BR-faber-medium e sherpa-onnx-whisper-small (releases do sherpa-onnx no GitHub), WavLM-Large.pt e hifi.pt (releases do bshall/knn-vc) e knnvc (o repositório).
# pip: piper-tts onnxruntime sherpa-onnx soundfile torch torchaudio. Cada fala é gravada, transcrita e comparada com o texto; se não bater, tenta outra leitura.
import sys, os, re, json, subprocess, tempfile, unicodedata, difflib, numpy as np, soundfile as sf, onnxruntime as ort
FALAS, MOD, SO = sys.argv[1], sys.argv[2].rstrip('/') + '/', sys.argv[3] if len(sys.argv) > 3 else ''
AQUI = os.path.dirname(os.path.abspath(__file__)); VOZ = AQUI + '/../download/audio/voz/'; TMP = tempfile.mkdtemp()
DORA, ALEX, SANTA = 42, 43, 44
# base, semitons, ritmo e efeito (filtros do ffmpeg)
ECO = 'aecho=0.8:0.7:38|61:0.28|0.18'; TREMIDA = 'vibrato=f=5.5:d=0.16'; NARIZ = 'equalizer=f=1700:t=q:w=1.1:g=7,equalizer=f=400:t=q:w=1:g=-4'
ELENCO = {
  'SIGMA SIGMA BOY': ('faber', -6, .92, 'bass=g=4,equalizer=f=2600:t=q:w=1:g=4,aecho=0.8:0.8:60:0.22'), 'SIGMA JÚNIOR': ('faber', 7, .8, ''),
  'BATATA': (ALEX, 7, 1.0, TREMIDA), 'OURIÇO': ('faber', 5, 1.0, 'treble=g=3'), 'JERUALDO': (ALEX, -2.6, .95, 'bass=g=3,' + ECO), 'GOBLIN DOS IMPOSTOS': ('faber', 3, 1.03, NARIZ),
  'GRIZELDA': (DORA, 2, 1.06, NARIZ), 'PINGO': (DORA, 6.5, 1.05, ''), 'GUARDA GORGULHO': ('faber', -2.2, 1, 'equalizer=f=700:t=q:w=1:g=4'), 'NABUCO': ('faber', -5.5, .95, 'bass=g=4'),
  'FUNGA': (DORA, -1.6, .93, 'vibrato=f=6.2:d=0.12'), 'ESQUELÊNCIO': (SANTA, 2.4, .96, 'highpass=f=260,aecho=0.8:0.6:14|23:0.4|0.3'),
}
IGUAL = {'MAGO': SANTA, 'MACACO': 'faber', 'PÁSSARO DAS ESFERAS': ALEX}   # base de onde sai a conversão
so = ort.SessionOptions(); so.intra_op_num_threads = 2
class Kokoro:
  def __init__(z):
    from piper.phonemize_espeak import EspeakPhonemizer
    d = MOD + 'kokoro-multi-lang-v1_0/'; z.s = ort.InferenceSession(d + 'model.onnx', so); z.v = np.fromfile(d + 'voices.bin', dtype=np.float32).reshape(-1, 510, 1, 256); z.ph = EspeakPhonemizer(); z.tok = {}
    for l in open(d + 'tokens.txt', encoding='utf8'): k, v = l.rstrip('\n').rsplit(' ', 1); z.tok[k or ' '] = int(v)
  def fala(z, t, voz, vel):
    p = ' '.join(''.join(f) for f in z.ph.phonemize('pt-br', t)); p = ''.join(c if c == 'ç' else unicodedata.normalize('NFD', c) for c in unicodedata.normalize('NFC', p)); ids = [z.tok[c] for c in p if c in z.tok][:508]
    return z.s.run(None, {'tokens': np.array([[0] + ids + [0]], dtype=np.int64), 'style': z.v[voz, len(ids)], 'speed': np.array([vel], dtype=np.float32)})[0].reshape(-1), 24000
class Faber:
  def __init__(z):
    from piper import PiperVoice; z.v = PiperVoice.load(MOD + 'vits-piper-pt_BR-faber-medium/pt_BR-faber-medium.onnx')
  def fala(z, t, voz, vel):
    from piper import SynthesisConfig; return np.concatenate([c.audio_float_array for c in z.v.synthesize(t, SynthesisConfig(length_scale=1 / vel))]), z.v.config.sample_rate
kok, fab = Kokoro(), Faber()
import sherpa_onnx
w = MOD + 'sherpa-onnx-whisper-small/small-'; REC = sherpa_onnx.OfflineRecognizer.from_whisper(encoder=w + 'encoder.int8.onnx', decoder=w + 'decoder.int8.onnx', tokens=w + 'tokens.txt', language='pt', task='transcribe', num_threads=2)
def ouve(arq):
  a = TMP + '/o.wav'; ff('-i', arq, '-af', 'apad=pad_dur=0.4', '-ar', '16000', '-ac', '1', a); x, sr = sf.read(a, dtype='float32'); s = REC.create_stream(); s.accept_waveform(sr, x); REC.decode_stream(s); return s.result.text
def ff(*a): subprocess.run(['ffmpeg', '-hide_banner', '-y', '-v', 'error', *a], check=True)
limpa = lambda s: re.sub(r'[^a-z0-9]', '', ''.join(c for c in unicodedata.normalize('NFD', s.lower()) if not unicodedata.combining(c)))
UN = 'zero um dois três quatro cinco seis sete oito nove dez onze doze treze catorze quinze dezesseis dezessete dezoito dezenove'.split(); DZ = ' _ vinte trinta quarenta cinquenta sessenta setenta oitenta noventa'.split(' ')[1:]; DZ = ['', ''] + DZ[1:]
def extenso(n): return UN[n] if n < 20 else DZ[n // 10] + (' e ' + UN[n % 10] if n % 10 else '') if n < 100 else 'cem' if n == 100 else {4: 'quatrocentos', 6: 'seiscentos'}.get(n // 100, '') + (' e ' + extenso(n % 100) if n % 100 else '') if n < 1000 else ('mil' if n < 2000 else extenso(n // 1000) + ' mil') + (' ' + extenso(n % 1000) if n % 1000 else '')
fala_num = lambda s: re.sub(r'\d+', lambda m: extenso(int(m[0])), re.sub(r'(\d+)\s*%', r'\1 por cento', re.sub(r'(\d)\.(\d{3})', r'\1\2', s)))   # o transcritor escreve 67; a fala diz sessenta e sete
parecido = lambda a, b: difflib.SequenceMatcher(None, limpa(fala_num(a)), limpa(fala_num(b)), autojunk=False).ratio()
VC, REF = None, {}
def converte(wav, quem, dados):   # a mesma voz das falas antigas
  global VC; import torch, torchaudio
  if VC is None:
    sys.path.insert(0, MOD + 'knnvc'); import hubconf; from wavlm.WavLM import WavLM, WavLMConfig; torch.set_num_threads(2); carrega = torch.load; torch.load = lambda *a, **k: carrega(*a, **{**k, 'weights_only': False})
    torchaudio.load = lambda p, **k: (lambda r: (torch.from_numpy(r[0].T if r[0].ndim > 1 else r[0][None]), r[1]))(sf.read(str(p), dtype='float32'))
    ck = torch.load(MOD + 'WavLM-Large.pt', map_location='cpu'); m = WavLM(WavLMConfig(ck['cfg'])); m.load_state_dict(ck['model']); m.eval()
    h, cfg = hifi(hubconf, torch); from matcher import KNeighborsVC; VC = KNeighborsVC(m, h, cfg, 'cpu')
  if quem not in REF:
    l = [f for f in dados['prontas'] if f['quem'] == quem and f['d'] > 1.2]; l.sort(key=lambda f: -f['d']); arqs, soma = [], 0
    for f in l:
      if soma > 110: break
      a = f"{TMP}/r{len(arqs)}{limpa(quem)}.wav"; ff('-i', VOZ + f['id'] + '.mp3', '-ar', '16000', '-ac', '1', a); arqs.append(a); soma += f['d']
    REF[quem] = VC.get_matching_set(arqs, vad_trigger_level=0)
  a = TMP + '/s.wav'; ff('-i', wav, '-ar', '16000', '-ac', '1', a); q = VC.get_features(a, vad_trigger_level=0); o = VC.match(q, REF[quem], topk=4); sf.write(wav, o.numpy(), 16000)
def hifi(hub, torch):
  from pathlib import Path; from hifigan.models import Generator; from hifigan.utils import AttrDict
  cfg = AttrDict(json.loads((Path(hub.__file__).parent / 'hifigan/config_v1_wavlm.json').read_text())); g = Generator(cfg); g.load_state_dict(torch.load(MOD + 'hifi.pt', map_location='cpu')['generator']); g.eval(); g.remove_weight_norm(); return g, cfg
def grava(quem, txt, dados, saida, vel=1.0, bruto=False):
  b, st, ritmo, fx = ELENCO.get(quem, (IGUAL.get(quem), 0, 1, '')); x, sr = (fab if b == 'faber' else kok).fala(txt, b, ritmo * vel); wav = TMP + '/g.wav'; sf.write(wav, x, sr)
  if quem in IGUAL: converte(wav, quem, dados)
  k = 2 ** (st / 12); tom = f'aresample=24000,asetrate={24000 * k:.0f},aresample=24000,atempo={1 / k:.4f},' if st else 'aresample=24000,'
  corta = 'silenceremove=start_periods=1:start_threshold=-48dB:start_silence=0.04,areverse,silenceremove=start_periods=1:start_threshold=-48dB:start_silence=0.12,areverse,'
  ff('-i', wav, '-af', tom + corta + (fx + ',' if fx else '') + 'loudnorm=I=-23:TP=-3:LRA=9,afade=t=in:d=0.01', '-ar', '24000' if bruto else '22050', '-ac', '1', *([] if bruto else ['-b:a', '40k']), saida)
  return float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', saida]))
if __name__ == '__main__':
  D = json.load(open(FALAS)); DUR = json.load(open(VOZ + 'duracoes.json')); REL = json.load(open(AQUI + '/relatorio-dublagem.json')); lista = D['falas']
  if SO == 'amostras':
    for a in D['amostras']:
      if a['quem'] in ELENCO: n = re.sub('[^a-z]+', '-', ''.join(c for c in unicodedata.normalize('NFD', a['quem']) if not unicodedata.combining(c)).lower()); grava(a['quem'], a['txt'], D, f'{AQUI}/vozes/{n}.wav', bruto=True); print(n)
    sys.exit()
  if SO == 'teste': v = set(); lista = [f for f in lista if len(f['txt']) > 45 and not (f['quem'] in v or v.add(f['quem']))]
  elif SO.startswith('f_'): lista = [f for f in lista if f['id'] in SO.split(',')]
  elif SO: lista = [f for f in lista if f['quem'] == SO]
  for f in lista:
    m = None; curta = len(limpa(f['txt'])) < 14
    for i, vel in enumerate((1, .93, 1.06, .97, .88)):
      a = f'{TMP}/{f["id"]}{i}.mp3'; d = grava(f['quem'], f['txt'], D, a, vel); o = ouve(a); s = parecido(f['txt'], o)
      if not m or s > m[0]: m = (s, d, a, o, i + 1)
      if s >= (.6 if curta else .9): break
    s, d, a, o, n = m
    if SO != 'teste': os.replace(a, VOZ + f['id'] + '.mp3'); DUR[f['id']] = round(d, 2); json.dump(DUR, open(VOZ + 'duracoes.json', 'w'), indent=1, ensure_ascii=False); REL[f['id']] = {'quem': f['quem'], 'txt': f['txt'], 's': round(s, 3), 'd': round(d, 2), 'ouviu': o, 'tent': n}; json.dump(REL, open(AQUI + '/relatorio-dublagem.json', 'w'), indent=1, ensure_ascii=False)
    else: os.replace(a, f'{MOD}teste-{limpa(f["quem"])}.mp3')
    print(f"{f['quem'][:14]:14} s={s:.2f} {d:.1f}s x{n}" + (f"  << {f['txt']} || {o}" if s < .88 else ''), flush=True)
