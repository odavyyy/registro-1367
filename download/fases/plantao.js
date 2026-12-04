// PLANTÃO NO CLUBEX · uma noite, em 3D. Você fica sentado no escritório do QG; portas, duto e câmeras.
// Seis visitantes, cada um com um jeito próprio de chegar e uma resposta certa.
import { img as pxImg } from '../ui.js';

const HORA = 15;   // segundos por hora: a noite dura 1min30
const NOMES = { acerolito: 'Acerolito', rosengo: 'El Rosengo', douradex: 'Douradex', ratabrumga: 'RataBrumga', bibilulu: 'Carambufa Bibilulu', passarex: 'Passarex' };
export const COMO = {
  acerolito: 'Vem pelo corredor ESQUERDO, rápido. Feche a porta esquerda.',
  rosengo: 'Fica no DEPÓSITO. Sem ninguém olhando, se anima e corre. Vigie a câmera 5; se correr, feche a esquerda.',
  douradex: 'Vem pela DIREITA. Odeia luz: segure a luz direita nele (ou feche a porta).',
  ratabrumga: 'Anda pelo DUTO, em cima. Feche o duto.',
  bibilulu: 'A bolha entra pelas câmeras e flutua no escritório. Clique nela pra estourar.',
  passarex: 'Depois das 2h. Não encare na câmera. Se aparecer na JANELA: abaixe o tablet, apague a luz e fique quieto.',
};
const CAMS = [
  { n: 'PORTÕES', cor: 0x3a3060, p: [10, 8], m: [50, 4] },
  { n: 'CALÇADA', cor: 0x55554c, p: [22, 22], m: [20, 18] },
  { n: 'MATAGALÉ', cor: 0x1f4a2a, p: [78, 22], m: [80, 18] },
  { n: 'COZINHA', cor: 0x5a3a30, p: [50, 30], m: [50, 26] },
  { n: 'DEPÓSITO', cor: 0x4a3a22, p: [14, 48], m: [14, 44] },
  { n: 'CORREDOR O.', cor: 0x2c3448, p: [24, 74], m: [22, 70] },
  { n: 'CORREDOR L.', cor: 0x48302c, p: [76, 74], m: [78, 70] },
  { n: 'DUTO', cor: 0x2a2e30, p: [50, 56], m: [50, 52] },
];
const [PORT, CALC, MATA, COZ, DEP, COR_O, COR_L, DUTO] = [0, 1, 2, 3, 4, 5, 6, 7];

function bolhaCanvas() {
  const c = document.createElement('canvas'); c.width = c.height = 96; const g = c.getContext('2d');
  g.fillStyle = 'rgba(160,230,255,.22)'; g.beginPath(); g.arc(48, 48, 45, 0, 7); g.fill();
  g.fillStyle = '#6a7a34'; g.beginPath(); g.ellipse(48, 72, 14, 18, 0, 0, 7); g.fill();
  g.fillStyle = '#5a6a2c'; g.fillRect(40, 84, 3, 10); g.fillRect(53, 84, 3, 10); g.fillRect(30, 70, 9, 3); g.fillRect(57, 70, 9, 3);
  g.fillStyle = '#8a9a44'; g.beginPath(); g.ellipse(48, 42, 25, 22, 0, 0, 7); g.fill();
  for (const x of [37, 59]) { g.fillStyle = '#e8d8a0'; g.beginPath(); g.arc(x, 44, 9.5, 0, 7); g.fill(); g.fillStyle = '#3a1410'; g.beginPath(); g.arc(x, 44, 8, 0, 7); g.fill(); g.fillStyle = '#fff'; g.fillRect(x - 4, 39, 3, 3); }
  g.strokeStyle = '#ff9cdc'; g.lineWidth = 1.5; g.beginPath(); g.arc(48, 48, 45, 0, 7); g.stroke(); g.strokeStyle = '#8ae8ff'; g.beginPath(); g.arc(48, 48, 43, 0, 7); g.stroke();
  g.fillStyle = 'rgba(255,255,255,.8)'; g.beginPath(); g.ellipse(27, 22, 9, 4, -.7, 0, 7); g.fill();
  return c;
}

export function abrirPlantao(E, fim) {
  const { THREE } = E;
  const ov = document.createElement('div'); ov.id = 'plantao';
  ov.innerHTML = `<style>
  #plantao{position:fixed;inset:0;z-index:50;background:#000;font-family:'VT323',monospace;color:#ffe9a8;user-select:none;-webkit-user-select:none;touch-action:none;overflow:hidden}
  #plantao canvas.v{position:absolute;inset:0;width:100%;height:100%;image-rendering:pixelated;cursor:pointer}
  #plantao button{font:inherit;color:#ffe9a8;background:rgba(22,18,36,.92);border:2px solid #6a5a90;border-radius:8px;cursor:pointer;touch-action:none}
  #plantao button.on{background:#ffd94a;color:#1a1300;border-color:#ffd94a}
  #plantao button.warn{border-color:#ff5d4e;box-shadow:0 0 12px #ff5d4e}
  #plantao .hud{position:absolute;inset:auto;pointer-events:none;text-shadow:2px 2px 0 #000}
  #plantao .hora{right:14px;top:62px;font-size:34px;text-align:right}
  #plantao .bat{left:14px;bottom:80px;font-size:22px}
  #plantao .bat i{display:block;width:170px;height:12px;border:2px solid #ffe9a8;margin-top:3px} #plantao .bat b{display:block;height:100%;background:#9fe3aa}
  #plantao .msg{left:50%;top:13%;transform:translateX(-50%);font-size:clamp(17px,3.4vmin,26px);text-align:center;width:min(90vw,640px)}
  #plantao .barra{position:absolute;left:0;right:0;bottom:8px;display:flex;gap:6px;justify-content:center;flex-wrap:wrap;padding:0 6px}
  #plantao .barra button{font-size:clamp(16px,3.2vmin,22px);padding:8px 10px;min-height:52px;min-width:80px}
  #plantao .barra .cam{min-width:130px;border-color:#9fe3aa}
  #plantao .sai{position:absolute;left:10px;top:10px;font-size:19px;padding:6px 12px}
  #plantao .ajuda{position:absolute;left:96px;top:10px;font-size:19px;padding:6px 12px}
  #plantao .tab{position:absolute;inset:0;pointer-events:none;transform:translateY(103%);transition:transform .22s cubic-bezier(.2,.8,.3,1);border-top:10px solid #17141f;box-shadow:inset 0 0 90px #000}
  #plantao.cams .tab{transform:none}
  #plantao .nome{position:absolute;left:14px;top:62px;font-size:26px;background:rgba(0,0,0,.6);padding:2px 10px}
  #plantao .nome:before{content:'● ';color:#ff5d4e}
  #plantao .mapa{position:absolute;right:10px;bottom:72px;width:min(46vw,330px);height:min(46vh,250px);background:rgba(8,10,16,.86);border:2px solid #6a5a90;border-radius:10px;pointer-events:auto;display:none}
  #plantao.cams .mapa{display:block}
  #plantao.cams .bat{bottom:80px}
  #plantao .mapa button{position:absolute;transform:translate(-50%,0);font-size:clamp(11px,2.2vmin,16px);padding:4px 5px;min-width:22%;line-height:1}
  #plantao .mapa .voce{position:absolute;left:50%;top:84%;transform:translateX(-50%);font-size:15px;color:#9fe3aa}
  #plantao .acoes{position:absolute;left:10px;top:100px;display:none;flex-direction:column;gap:6px;pointer-events:auto}
  #plantao.cams .acoes{display:flex} #plantao .acoes button{font-size:18px;padding:7px 10px}
  #plantao .estatica{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;opacity:0;image-rendering:pixelated}
  #plantao .tela{position:absolute;inset:0;background:rgba(5,4,10,.97);display:flex;flex-direction:column;align-items:center;justify-content:safe center;overflow:auto;touch-action:pan-y;padding:20px;text-align:center;gap:8px;z-index:3}
  #plantao .tela h2{font-weight:400;margin:0;font-size:clamp(28px,6vmin,52px);color:#ff8f6a}
  #plantao .tela p{margin:0;max-width:640px;font-size:clamp(16px,2.8vmin,21px);text-align:left} #plantao .tela b{color:#ffd94a;font-weight:400}
  #plantao .tela button{font-size:26px;padding:10px 30px;margin-top:10px;flex-shrink:0}
  @media (max-height:460px){#plantao .barra button{min-height:40px;padding:4px 8px;min-width:62px}#plantao .bat{bottom:56px;font-size:17px}#plantao .mapa{bottom:52px;height:56vh}#plantao.cams .bat{bottom:56px}#plantao .hora{font-size:24px}}
  </style><canvas class="v"></canvas><canvas class="estatica" width="96" height="60"></canvas>
  <div class="tab"><div class="nome"></div></div>
  <div class="mapa">${CAMS.map((c, i) => `<button data-c="${i}" style="left:${c.m[0]}%;top:${c.m[1] - 2}%">${i + 1} ${c.n}</button>`).join('')}<div class="voce">▲ VOCÊ</div></div>
  <div class="acoes"><button data-a="som">TOCAR FIU FIU FALSO</button><button data-a="reboot">REINICIAR CÂMERA</button></div>
  <div class="hud hora"></div><div class="hud bat">BATERIA <span></span><i><b></b></i><small></small></div><div class="hud msg"></div>
  <button class="sai" data-a="sair">SAIR</button><button class="ajuda" data-a="ajuda">?</button>
  <div class="barra"><button data-a="pE">PORTA ESQ</button><button data-a="lE">LUZ ESQ</button><button data-a="duto">DUTO</button><button class="cam" data-a="cam">CÂMERAS</button><button data-a="ventil">VENTILADOR</button><button data-a="lD">LUZ DIR</button><button data-a="pD">PORTA DIR</button></div>`;
  document.body.appendChild(ov);
  const $q = s => ov.querySelector(s), btn = a => ov.querySelector(`[data-a="${a}"]`);

  /* ---------------- cena ---------------- */
  const canvas = $q('canvas.v');
  const R = new THREE.WebGLRenderer({ canvas, antialias: false });
  const scene = new THREE.Scene(); scene.background = new THREE.Color(0x05040a);
  const cam = new THREE.PerspectiveCamera(66, 16 / 9, .1, 60); cam.rotation.order = 'YXZ';
  const mat = (c, o = {}) => new THREE.MeshLambertMaterial(Object.assign({ color: c }, o));
  const bas = (c, o = {}) => new THREE.MeshBasicMaterial(Object.assign({ color: c }, o));
  const box = (w, h, d, m, x, y, z, pai = scene) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); pai.add(o); return o; };
  const tex = c => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.magFilter = THREE.NearestFilter; return t; };
  const placa = (txt, w, h, cor = '#ffe9a8', fundo = '#241726') => { const c = document.createElement('canvas'); c.width = 256; c.height = Math.round(256 * h / w); const g = c.getContext('2d'); g.fillStyle = fundo; g.fillRect(0, 0, c.width, c.height); g.fillStyle = cor; g.textAlign = 'center'; g.textBaseline = 'middle'; let f = 44; do { g.font = `${f}px VT323, monospace`; f -= 2; } while (g.measureText(txt).width > 240 && f > 10); g.fillText(txt, 128, c.height / 2); return new THREE.Mesh(new THREE.PlaneGeometry(w, h), bas(0xffffff, { map: tex(c) })); };
  scene.add(new THREE.HemisphereLight(0x8a80b0, 0x201818, .9));
  const lampada = new THREE.PointLight(0xffd8a0, 9, 9, 1.4); lampada.position.set(0, 2.7, 0); scene.add(lampada);

  // escritório: x -3..3, z -3..2.5, você sentado olhando pra -z
  const parede = mat(0x4a3d5c), chao = mat(0x2c2434), metal = mat(0x8a8c98), madeira = mat(0x6a4a2c), preto = mat(0x14121a);
  box(6.4, .1, 6, chao, 0, -.05, -.25); box(6.4, .1, 6, mat(0x241e30), 0, 3.05, -.25);
  box(6.4, 3, .1, parede, 0, 1.5, 2.55);
  // parede da frente com a janela
  box(2.1, 3, .1, parede, -2.15, 1.5, -3.05); box(2.1, 3, .1, parede, 2.15, 1.5, -3.05); box(2.2, 1.1, .1, parede, 0, .55, -3.05); box(2.2, .7, .1, parede, 0, 2.65, -3.05);
  for (const x of [-1.1, 0, 1.1]) box(.07, 1.25, .14, madeira, x, 1.7, -3.02);
  box(2.3, .07, .16, madeira, 0, 1.1, -3.0); box(2.3, .07, .16, madeira, 0, 2.3, -3.0);
  box(4, 3, .1, bas(0x0a0c20), 0, 1.5, -4.6);   // a noite lá fora
  { const lua = new THREE.Mesh(new THREE.CircleGeometry(.16, 12), bas(0xf4f0d0)); lua.position.set(.62, 2.08, -4.5); scene.add(lua); }
  const s67 = placa('SÓ ENTRA QUEM TEM AURA', 1.9, .3); s67.position.set(0, 2.68, -2.98); scene.add(s67);
  // paredes laterais com o vão das portas (z -1.5 .. -.2)
  const portas = {};
  for (const [k, s] of [['L', -1], ['R', 1]]) {
    const x = s * 3.05;
    box(.1, 3, 1.55, parede, x, 1.5, -2.28); box(.1, 3, 2.75, parede, x, 1.5, 1.17); box(.1, .7, 1.3, parede, x, 2.65, -.85);
    for (const z of [-1.52, -.18]) box(.18, 2.3, .09, metal, x - s * .02, 1.15, z);
    box(.18, .09, 1.43, metal, x - s * .02, 2.31, -.85);
    // corredor atrás da porta
    box(2, .1, 1.5, mat(0x1c1a22), s * 4.1, -.05, -.85); box(.1, 3, 1.5, mat(0x20222c), s * 5.1, 1.5, -.85);
    for (const z of [-1.65, -.05]) box(2, 3, .1, mat(0x2a2c38), s * 4.1, 1.5, z);
    const luz = new THREE.PointLight(0xfff2c0, 0, 4, 1.2); luz.position.set(s * 3.7, 2.2, -.85); scene.add(luz);
    const porta = new THREE.Group(); porta.position.set(s * 2.99, 3.45, -.85); scene.add(porta);
    box(.09, 2.3, 1.28, mat(0x70727e), 0, 0, 0, porta);
    for (let y = -1; y <= 1; y += .33) box(.11, .05, 1.28, preto, 0, y, 0, porta);
    for (let i = 0; i < 6; i++) box(.115, .16, .12, mat(i % 2 ? 0x1a1a1a : 0xd8b030), 0, -1.05, -.5 + i * .2, porta);
    // painel com os botões 3D
    box(.08, .62, .34, preto, s * 2.96, 1.3, .14);
    const bP = box(.09, .19, .2, mat(0xb02820, { emissive: 0x300806 }), s * 2.92, 1.44, .14), bL = box(.09, .19, .2, mat(0xd8d0a0, { emissive: 0x201c08 }), s * 2.92, 1.16, .14);
    bP.userData.a = k === 'L' ? 'pE' : 'pD'; bL.userData.a = k === 'L' ? 'lE' : 'lD';
    const tP = placa('PORTA', .3, .08); tP.position.set(s * 2.87, 1.59, .14); tP.rotation.y = -s * Math.PI / 2; scene.add(tP);
    const tL = placa('LUZ', .3, .08); tL.position.set(s * 2.87, 1.01, .14); tL.rotation.y = -s * Math.PI / 2; scene.add(tL);
    portas[k] = { porta, luz, bP, bL };
  }
  // duto no teto
  box(1.2, .06, 1.2, preto, 0, 2.99, -1.4); for (const x of [-.62, .62]) box(.06, .08, 1.3, metal, x, 2.96, -1.4);
  const tampa = box(1.18, .05, 1.18, mat(0x9a9ca8), 0, 2.93, -2.62); for (let i = -4; i <= 4; i += 2) box(1.1, .02, .05, preto, 0, -.035, i * .12, tampa);
  const bDuto = box(.24, .2, .08, mat(0x2a90b0, { emissive: 0x082830 }), 1.45, 2.45, -2.96); bDuto.userData.a = 'duto';
  { const t = placa('DUTO', .34, .09); t.position.set(1.45, 2.63, -2.98); scene.add(t); }
  // mesa e coisas
  box(2.6, .09, .8, madeira, 0, .82, -1.75); for (const x of [-1.2, 1.2]) box(.1, .8, .7, madeira, x, .4, -1.75);
  const monitor = box(.62, .4, .08, preto, -.35, 1.1, -1.95); monitor.userData.a = 'cam'; { const t = placa('CÂMERAS', .54, .32, '#9fe3aa', '#10281c'); t.position.set(-.35, 1.1, -1.9); t.userData.a = 'cam'; scene.add(t); }
  const vent = new THREE.Group(); vent.position.set(.75, 1.12, -1.8); scene.add(vent); box(.07, .24, .07, preto, .75, .96, -1.84);
  const pas = new THREE.Group(); vent.add(pas); for (let i = 0; i < 3; i++) { const p = box(.2, .07, .015, metal, 0, 0, 0, pas); p.geometry.translate(.1, 0, 0); p.rotation.z = i * 2.094; p.userData.a = 'ventil'; }
  const fone = box(.22, .08, .16, mat(0xc03028), -1.0, .91, -1.62); fone.userData.a = 'fone';
  const pato = new THREE.Group(); pato.position.set(.28, .93, -1.55); scene.add(pato);
  { const a = new THREE.Mesh(new THREE.SphereGeometry(.07, 8, 6), mat(0xf4c828)); pato.add(a); const b = new THREE.Mesh(new THREE.SphereGeometry(.045, 8, 6), mat(0xf4c828)); b.position.set(0, .085, .02); pato.add(b); box(.035, .02, .04, mat(0xe8701c), 0, .075, .07, pato); a.userData.a = b.userData.a = 'pato'; }
  const goiaba = new THREE.Mesh(new THREE.SphereGeometry(.09, 10, 8), mat(0xffd23a, { emissive: 0x806008 })); goiaba.position.set(1.0, .96, -1.55); goiaba.userData.a = 'goiaba'; goiaba.visible = false; scene.add(goiaba);
  const quadro = (nome, w, h, x, y, z, ry) => { const q = E.quadro(nome, w, h, '#efe6d0'); q.position.set(x, y, z); q.rotation.y = ry; scene.add(q); q.userData.a = 'quadro_' + nome; return q; };
  quadro('homemDistinto', .55, .75, -1.95, 1.75, -2.98, 0); quadro('bicho', .55, .75, 2.12, 1.55, -2.98, 0);
  const poster = placa('67', .45, .3, '#ffd23a', '#401820'); poster.position.set(-2.98, 2.0, 1.0); poster.rotation.y = Math.PI / 2; poster.userData.a = 'p67'; scene.add(poster);

  /* ---------------- salas das câmeras (longe do escritório) ---------------- */
  const salas = CAMS.map((c, i) => {
    const ox = 40 + i * 16, g = new THREE.Group(); g.position.set(ox, 0, 0); scene.add(g);
    const base = new THREE.Color(c.cor), claro = base.clone().multiplyScalar(1.5), esc = base.clone().multiplyScalar(.7);
    box(7, .1, 8, mat(esc), 0, -.05, 0, g); box(7, 4, .1, mat(base), 0, 2, -4, g); box(.1, 4, 8, mat(claro), -3.5, 2, 0, g); box(.1, 4, 8, mat(claro), 3.5, 2, 0, g);
    const l = new THREE.PointLight(0xe8e0ff, 14, 11, 1.3); l.position.set(0, 3.2, 1); g.add(l);
    const t = placa(c.n, 1.8, .36); t.position.set(0, 2.75, -3.9); g.add(t);
    if (i === PORT) { for (let x = -1.8; x <= 1.8; x += .3) box(.07, 2.3, .07, mat(0xd8b040, { emissive: 0x302408 }), x, 1.15, -2.8, g); box(3.9, .14, .12, mat(0xd8b040), 0, 2.35, -2.8, g); }
    if (i === CALC) { for (let z = -3; z < 3; z += .8) box(6.8, .02, .04, mat(0x22221e), 0, .02, z, g); box(.12, 2.6, .12, preto, 2.4, 1.3, -2, g); box(.34, .18, .34, bas(0xfff0b0), 2.4, 2.65, -2, g); box(1.2, 1.4, .1, mat(0x7a3a30), -2.2, .7, -3.8, g); }
    if (i === MATA) for (let k = 0; k < 46; k++) { const x = -3.3 + (k * 1.37) % 6.6, z = -3.7 + (k * .91) % 3.4, h = .5 + (k % 5) * .28; const m = new THREE.Mesh(new THREE.ConeGeometry(.22, h, 6), mat(k % 3 ? 0x2f6a38 : 0x24502c)); m.position.set(x, h / 2, z); if (Math.abs(x) > .9 || z < -2.4) g.add(m); }
    if (i === COZ) { box(3.4, .9, .8, mat(0x8a6a4a), -1.5, .45, -3.5, g); box(1, 2, .8, mat(0xd8dce0), 2.4, 1, -3.4, g); for (let k = 0; k < 5; k++) { const p = new THREE.Mesh(new THREE.CylinderGeometry(.14, .12, .2, 8), metal); p.position.set(-2.8 + k * .6, 1.0, -3.4); g.add(p); } }
    if (i === DEP) for (let k = 0; k < 11; k++) { const x = (k % 2 ? -1 : 1) * (1.6 + (k % 3) * .55), y = .35 + (k % 3 === 2 ? .7 : 0); box(.7, .7, .7, mat(k % 2 ? 0x8a6a3a : 0x7a5a30), x, y, -3.3 + (k % 4) * .5, g); }
    if (i === COR_O || i === COR_L) { for (const x of [-2.4, 2.4]) box(.3, 3.4, 6, mat(esc), x, 1.7, -.6, g); for (let z = -3; z <= 1; z += 2) box(1, .05, .3, bas(0xcfd8ff), 0, 3.4, z, g); box(1.3, 2.3, .1, preto, 0, 1.15, -3.92, g); }
    if (i === DUTO) { for (const [x, y, w, h] of [[-1.7, 1, .2, 2.2], [1.7, 1, .2, 2.2], [0, 2.1, 3.6, .2]]) box(w, h, 7, mat(0x6a7078), x, y, -.6, g); for (let z = -3.4; z < 2; z += 1.1) box(3.5, .06, .08, preto, 0, .04, z, g); }
    const vistas = new THREE.PerspectiveCamera(62, 16 / 9, .1, 14);
    vistas.position.set(ox + (i % 2 ? 1.6 : -1.6), i === DUTO ? 1.7 : 2.7, 3.6); vistas.lookAt(ox, i === DUTO ? .6 : .9, -1.6);
    return { g, ox, view: vistas };
  });

  /* ---------------- figuras ---------------- */
  const bolha = bolhaCanvas(), ALT = { acerolito: 1.5, rosengo: 2.05, douradex: 2.1, ratabrumga: .85, bibilulu: .85, passarex: 2.2 };
  function figura(nome) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), bas(0xffffff, { transparent: true, alphaTest: .06, side: THREE.DoubleSide }));
    const monta = (src, asp) => { m.material.map = tex(src); m.material.needsUpdate = true; const h = ALT[nome]; m.userData.h = h; m.scale.set(h * asp, h, 1); };
    if (nome === 'bibilulu') monta(bolha, 1);
    else { m.scale.set(.001, .001, 1); const ci = E.clubImg(nome); ci.ready.then(r => { const c = document.createElement('canvas'); c.width = r.W; c.height = r.H; c.getContext('2d').drawImage(r.img, 0, 0); monta(c, r.aspect); }); }
    m.userData.h = ALT[nome]; m.visible = false; scene.add(m); return m;
  }
  const F = {}; for (const n of Object.keys(NOMES)) F[n] = figura(n);
  const naSala = (n, i, dx = 0, dz = -1) => { const m = F[n]; m.visible = true; m.position.set(salas[i].ox + dx, m.userData.h / 2 + (n === 'bibilulu' ? .7 : 0), dz); m.rotation.y = i % 2 ? .35 : -.35; };

  /* ---------------- estado ---------------- */
  let G, raf = 0, ultimo = performance.now(), olhar = 0, olharAlvo = 0, olharY = -.04, estT = 0, arrasto = null, morto = false;
  const luzSom = f => E.tone(f, .08, .04, 'square');
  const diz = (t, s = 3) => { G.msg = t; G.msgT = s; };
  const estatica = (s = .25) => { estT = s; E.noiseHit(s, .12, 3000, null, 'highpass'); };
  function nova() {
    G = { rodando: false, t: 0, bat: 100, porta: { L: false, R: false }, luz: { L: false, R: false }, duto: false, cams: false, cam: 0, vent: true, msg: '', msgT: 0,
      quebrada: -1, som: 0, apagao: 0, semBat: 0, evento: 14, ligou: 0, goiabaT: 0, pisca: 0, jump: null, jT: 0, venceu: false,
      ace: { i: 0, cd: 7, rota: [PORT, CALC, COR_O], porta: 0 },
      ros: { fase: 0, anima: 0, corre: 0 },
      dou: { i: 0, cd: 13, rota: [MATA, COZ, COR_L], porta: 0, banho: 0 },
      rat: { i: 0, cd: 18, rota: [COZ, DUTO], porta: 0 },
      bib: { cd: 24, cam: -1, sala: 0, vida: 0, x: 0 },
      pas: { fase: 0, cd: 2 * HORA, olhado: 0, janela: 0, quieto: 0 },
    };
    morto = false; ov.classList.remove('cams'); for (const k in F) F[k].visible = false; sync();
  }
  function tela(titulo, corpo, botao, aoClicar) {
    const d = document.createElement('div'); d.className = 'tela'; d.innerHTML = `<h2>${titulo}</h2>${corpo}<button>${botao}</button>`; ov.appendChild(d);
    d.querySelector('button').onclick = e => { e.stopPropagation(); d.remove(); aoClicar(); };
  }
  const guia = () => Object.keys(COMO).map(n => `<p><b>${NOMES[n]}:</b> ${COMO[n]}</p>`).join('');
  function sync() {
    if (!G) return;
    const on = (a, v) => btn(a).classList.toggle('on', !!v);
    on('pE', G.porta.L); on('pD', G.porta.R); on('lE', G.luz.L); on('lD', G.luz.R); on('duto', G.duto); on('cam', G.cams); on('ventil', G.vent);
    ov.classList.toggle('cams', G.cams);
    ov.querySelectorAll('.mapa button').forEach((b, i) => b.classList.toggle('on', i === G.cam));
    $q('.nome').textContent = `CAM ${G.cam + 1} · ${CAMS[G.cam].n}`;
  }
  function acao(a) {
    if (a === 'sair') return fechar(false);
    if (a === 'ajuda') { if (!ov.querySelector('.tela')) { const r = G.rodando; G.rodando = false; tela('QUEM VEM VISITAR', guia(), 'VOLTAR', () => { G.rodando = r; }); } return; }
    if (!G.rodando || G.jump) return;
    if (a === 'quadro_homemDistinto') return diz('HOMEM-DISTINTO (no quadro): Eu sei.');
    if (a === 'quadro_bicho') return diz('O Bicho Que Sabe sabe que você está com sono.');
    if (a === 'p67') { luzSom(670); luzSom(760); return diz('67.'); }
    if (a === 'pato') { G.patos = (G.patos || 0) + 1; if (G.patos === 5) { E.META.egg = Object.assign({}, E.META.egg, { pato: 1 }); E.salvarMeta(); E.sfx.chime(); G.ace.cd += 1.5; return diz('SEGREDO! Pato de cabeça liberado no criador.', 4); } E.tone(900, .12, .06, 'square', null, 0, 0, 500); G.ace.cd += 1.5; return diz('QUÉC. (O Acerolito parou pra escutar.)', 2); }
    if (a === 'goiaba') { if (goiaba.visible) { G.goiabaT = 0; goiaba.visible = false; G.bat = Math.min(100, G.bat + 8); E.sfx.chime(); diz('Goiaba dourada: +8% de bateria.'); } return; }
    if (a === 'fone') { if (G.ligou > 0) { G.ligou = 0; diz('HOMEM-DISTINTO: ' + dica(), 6); E.sfx.click(); } else diz('(Sem ligação.)', 1.5); return; }
    if (G.bat <= 0) return;
    if (a === 'pE' || a === 'pD') { const k = a === 'pE' ? 'L' : 'R'; G.porta[k] = !G.porta[k]; E.noiseHit(.18, .35, 500); E.tone(G.porta[k] ? 70 : 110, .2, .12, 'square'); }
    if (a === 'lE' || a === 'lD') { const k = a === 'lE' ? 'L' : 'R'; G.luz[k] = !G.luz[k]; if (G.luz[k]) G.luz[k === 'L' ? 'R' : 'L'] = false; E.sfx.click(); }
    if (a === 'duto') { G.duto = !G.duto; E.noiseHit(.25, .25, 900); }
    if (a === 'ventil') { G.vent = !G.vent; E.sfx.click(); }
    if (a === 'cam') { G.cams = !G.cams; G.luz.L = G.luz.R = false; estatica(.2); }
    if (a === 'som' && G.cams) { if (G.som > 0) return diz(`Alto-falante recarregando (${Math.ceil(G.som)}s).`, 1.5); G.som = 14; G.bat -= 2; E.whistle && E.whistle(.1); if (G.cam === CALC || G.cam === PORT || G.cam === COR_O) { G.ace.i = 0; G.ace.porta = 0; G.ace.cd = 9; diz('O Acerolito foi atrás do assobio.'); } else if (G.cam === MATA || G.cam === COZ || G.cam === COR_L) { G.dou.i = 0; G.dou.porta = 0; G.dou.cd = 9; diz('DOURADEX: É por ali, confia! (e foi embora)'); } else diz('Ninguém ligou pra esse assobio.', 2); estatica(.3); }
    if (a === 'reboot' && G.cams && G.quebrada === G.cam) { G.quebrada = -1; G.bat -= 1; estatica(.6); diz('Câmera de volta.', 2); }
    sync();
  }
  const dica = () => G.rat.i ? 'A rata está andando. Olhe o duto.' : G.ros.fase > 1 ? 'O Rosengo está se animando no depósito.' : G.t > 2 * HORA ? 'Se ele aparecer na janela: tablet abaixado, luz apagada.' : 'Economize. Porta aberta não gasta nada.';

  ov.addEventListener('pointerdown', e => {
    const b = e.target.closest('button'); if (b && !b.closest('.tela')) { e.preventDefault(); if (b.dataset.c !== undefined) { G.cam = +b.dataset.c; estatica(.22); sync(); } else acao(b.dataset.a); return; }
    if (e.target === canvas) { arrasto = { x: e.clientX, y: e.clientY, o: olharAlvo, moveu: 0 }; }
  });
  const raio = new THREE.Raycaster();
  const mira = e => { raio.setFromCamera({ x: e.clientX / innerWidth * 2 - 1, y: -(e.clientY / innerHeight) * 2 + 1 }, cam); const h = raio.intersectObjects(scene.children, true).find(h => h.object.visible); return h && h.object; };
  const pm = e => { if (!G || G.cams) return; if (arrasto) { arrasto.moveu += Math.abs(e.clientX - arrasto.x - (arrasto.ux || 0)); arrasto.ux = e.clientX - arrasto.x; olharAlvo = Math.max(-1.15, Math.min(1.15, arrasto.o + (e.clientX - arrasto.x) / innerWidth * 2.6)); } else if (e.pointerType === 'mouse') { const x = e.clientX / innerWidth * 2 - 1; olharAlvo = Math.abs(x) < .25 ? 0 : -Math.sign(x) * Math.min(1, (Math.abs(x) - .25) / .6) * 1.15; } };
  const pu = e => { if (arrasto && arrasto.moveu < 12 && G.rodando && !G.cams) { const o = mira(e); if (o) { if (o === F.bibilulu && G.bib.vida > 0) estoura(); else if (o.userData.a) acao(o.userData.a); } } arrasto = null; };
  addEventListener('pointermove', pm); addEventListener('pointerup', pu);
  const tecla = e => {
    const m = { KeyA: 'pE', KeyQ: 'lE', KeyS: 'cam', Space: 'cam', KeyE: 'lD', KeyD: 'pD', KeyW: 'duto', KeyV: 'ventil', KeyR: 'reboot', KeyX: 'som', KeyF: 'sair' }[e.code];
    if (e.code === 'KeyG') return;
    e.stopPropagation(); e.preventDefault(); if (e.repeat) return;
    const t = ov.querySelector('.tela button'); if (t) { if (e.code === 'Enter' || e.code === 'Space') t.click(); else if (m === 'sair') fechar(false); return; }
    if (m) acao(m); if (/^Digit[1-8]$/.test(e.code) && G.cams) { G.cam = +e.code.slice(-1) - 1; estatica(.2); sync(); }
  };
  addEventListener('keydown', tecla, true);
  function estoura() { G.bib.vida = 0; G.bib.cd = 20 + Math.random() * 8; F.bibilulu.visible = false; E.tone(1400, .12, .08, 'sine', null, 0, 0, 200); diz('PLOC! Bibilulú...', 2); }

  /* ---------------- fim ---------------- */
  function pega(n) {
    if (G.jump) return; G.jump = n; G.jT = 0; G.cams = false; G.porta.L = G.porta.R = false; sync(); olhar = olharAlvo = 0;
    for (const k in F) F[k].visible = false;
    if (n === 'passarex') { E.sfx.jumpscare ? E.sfx.jumpscare() : E.gritoOutro(.7); } else E.gritoOutro(.6);
    if (n === 'bibilulu') [500, 900, 400, 1100].forEach((f, i) => E.tone(f, .15, .09, 'sine', null, i * .12, 0, f * 2));
    if (n === 'ratabrumga') [1500, 1900, 1700].forEach((f, i) => E.tone(f, .1, .08, 'square', null, i * .09));
    if (n === 'douradex') E.tone(200, .8, .12, 'sawtooth', null, 0, 0, 900);
    if (n === 'rosengo') [0, .1, .2, .3, .4].forEach(d => E.noiseHit(.08, .5, 200 + d * 900, null, 'lowpass'));
  }
  // cada um assusta do seu jeito (posição relativa à sua cadeira)
  function susto(dt) {
    G.jT += dt; const t = G.jT, n = G.jump, m = F[n], k = Math.min(1, t / .55), treme = () => (Math.random() - .5) * .08;
    m.visible = true; m.rotation.set(0, 0, 0); const h = ALT[n]; let x = 0, y = 1.3, z = -1.1, e = 1;
    if (n === 'acerolito') { y = .1 + k * 1.1 + Math.abs(Math.sin(t * 16)) * .3 * (1 - t / 2); z = -1.3 + k * .45; e = .8 + k * .5; m.rotation.z = Math.sin(t * 22) * .18; }
    if (n === 'douradex') { x = 2.6 * (1 - k) * (1 - k); y = 1.0; z = -1.0; e = .75 + k * .2; m.rotation.z = -.35 * (1 - k) + Math.sin(t * 30) * .03; lampada.color.setHex(Math.floor(t * 14) % 2 ? 0xffd020 : 0xffffff); lampada.intensity = 30; }
    if (n === 'ratabrumga') { y = 3.2 - k * 1.9 + Math.sin(k * 3.14) * .3; z = -1.5 + k * .8; e = .7 + k * .9; m.rotation.z = (1 - k) * 6.28; }
    if (n === 'rosengo') { z = -2.9 + Math.pow(k, 3) * 2.05; y = 1.05 + Math.abs(Math.sin(t * 24)) * .14; x = Math.sin(t * 13) * .5 * (1 - k); }
    if (n === 'bibilulu') { e = .3 + t * 2.1; z = -1.2; y = 1.35 + Math.sin(t * 9) * .08; m.rotation.z = Math.sin(t * 5) * .3; if (t > 1.45) e = .01; lampada.color.setHex(0x70ffd8); }
    if (n === 'passarex') { const pisca = t < .8; lampada.intensity = pisca ? (Math.random() < .3 ? 6 : 0) : 22; lampada.color.setHex(pisca ? 0xffffff : 0xff3030); z = pisca ? -2.8 : -.72; y = pisca ? 1.1 : .78; e = pisca ? 1 : 1.12; m.visible = !pisca || Math.random() < .5; }
    const asp = m.scale.x / m.scale.y || 1; m.scale.set(h * e * asp, h * e, 1); m.position.set(x + treme(), y + treme(), z);
    if (t > 2.1 && !morto) { morto = true; m.visible = false; lampada.color.setHex(0xffd8a0); m.scale.set(h * asp, h, 1);
      tela(`${NOMES[n].toUpperCase()} TE PEGOU`, `<p><b>Da próxima:</b> ${COMO[n]}</p>`, 'TENTAR DE NOVO', () => { nova(); G.rodando = true; }); }
  }
  function vence() {
    G.rodando = false; G.venceu = true; E.sfx.chime(); [523, 659, 784, 1046, 1318].forEach((f, i) => E.tone(f, .6, .06, 'triangle', null, .2 + i * .18));
    tela('6:00 AM', `<p style="text-align:center">O plantão acabou. Sobrou ${Math.ceil(G.bat)}% de bateria.<br>HOMEM-DISTINTO: Eu sei. Você tem aura.</p>`, 'CONTINUAR', () => fechar(true));
    if (G.bat >= 35) { E.META.sobra = 1; E.salvarMeta(); }
  }

  /* ---------------- noite ---------------- */
  function chega(bot, nome, lado, dt) {   // quem está na porta: fechou, desiste; não fechou a tempo, entra
    bot.porta += dt * E.dif().ia;
    if (G.porta[lado]) { bot.fecha = (bot.fecha || 0) + dt; if (bot.fecha > 1.6) { bot.i = 0; bot.porta = bot.fecha = 0; bot.cd = 9 + Math.random() * 6; E.noiseHit(.3, .25, 250); diz(nome === 'acerolito' ? 'ACEROLITO: Que isso?' : '(Passos indo embora.)', 2); } }
    else if (bot.porta > 7) pega(nome);
  }
  function anda(bot, dt, base) { bot.cd -= dt * E.dif().ia * (1 + G.t / (HORA * 12)); if (bot.cd > 0) return false; bot.cd = base * (.8 + Math.random() * .5); bot.i++; E.noiseHit(.12, .05, 1800, null, 'highpass'); if (G.cams) estatica(.18); return true; }
  function noite(dt) {
    G.t += dt;
    const Df = E.dif(), di = dt * Df.ia;
    if (G.t >= HORA * 6) return vence();
    const olhando = G.cams && G.quebrada !== G.cam ? G.cam : -1;
    // bateria: base pequena e cada sistema ligado soma
    if (G.bat > 0) { G.bat -= dt * Df.dreno * (.16 + (G.porta.L ? .42 : 0) + (G.porta.R ? .42 : 0) + (G.duto ? .3 : 0) + (G.luz.L || G.luz.R ? .35 : 0) + (G.cams ? .2 : 0) + (G.vent ? .07 : 0));
      if (G.bat <= 0) { G.bat = 0; G.porta.L = G.porta.R = G.duto = G.cams = G.vent = false; G.luz.L = G.luz.R = false; sync(); E.tone(200, 1.2, .1, 'sawtooth', null, 0, 0, 30); diz('SEM BATERIA. Reze pelas 6h.', 6); } }
    else { G.semBat += dt; if (G.semBat > 9 + Math.random() * 40) return pega('passarex'); }
    G.som = Math.max(0, G.som - dt);
    // Acerolito
    const A = G.ace; if (A.i >= A.rota.length) chega(A, 'acerolito', 'L', dt); else anda(A, dt, 6.5);
    // Douradex: a luz manda ele embora
    const D = G.dou; if (D.i >= D.rota.length) { if (G.luz.R && !G.porta.R) { D.banho += dt; if (D.banho > 1.4) { D.i = 0; D.porta = D.banho = 0; D.cd = 12; diz('DOURADEX: Minha vista! Confia não!', 2); } } else chega(D, 'douradex', 'R', dt); } else anda(D, dt, 8.5);
    // RataBrumga: duto
    const T = G.rat; if (T.i >= T.rota.length) { T.porta += di; if (G.duto) { if (T.porta > 1) { T.i = 0; T.porta = 0; T.cd = 15 + Math.random() * 8; E.noiseHit(.3, .3, 1200); diz('(Um guincho se afasta pelo duto.)', 2); } } else if (T.porta > 6) pega('ratabrumga'); if (Math.random() < dt * 3) E.noiseHit(.05, .08, 2600, null, 'highpass'); } else anda(T, dt, 9);
    // El Rosengo: se anima quando ninguém olha
    const O = G.ros;
    if (O.corre > 0) { O.corre += di; if (G.porta.L && O.corre > 2.2) { O.corre = 0; O.fase = 0; G.bat -= 2; [0, .25, .5].forEach(d => E.tone(80, .12, .15, 'square', null, d)); diz('EL ROSENGO! (bateu na porta e voltou)', 2.5); } else if (O.corre > 4.5) pega('rosengo'); }
    else { O.anima = Math.max(0, O.anima + (olhando === DEP ? -dt * 4 : di)); if (O.anima > 11 && G.t > 8) { O.anima = 0; O.fase++; if (O.fase >= 3) { O.corre = .01; diz('(Alguém saiu correndo do depósito!)', 2); } } }
    // Bibilulu
    const B = G.bib;
    if (B.vida > 0) { B.vida += di; G.bat -= dt * .35; if (B.vida > 9) pega('bibilulu'); }
    else { B.cd -= di; if (B.cam < 0 && B.cd <= 0) { B.cam = [PORT, CALC, MATA, COZ][(Math.random() * 4) | 0]; B.sala = 0; } if (B.cam >= 0) { B.sala += dt; if (olhando === B.cam || B.sala > 9) { B.vida = .01; B.cam = -1; B.x = (Math.random() - .5) * 2.4; estatica(.7); diz('Uma bolha saiu da câmera pro escritório!', 3); } } }
    // Passarex
    const P = G.pas;
    if (P.janela > 0) { P.janela += di; const quieto = !G.cams && !G.luz.L && !G.luz.R; P.quieto = quieto ? P.quieto + dt : 0; if (P.quieto > 3) { P.janela = 0; P.fase = 0; P.cd = 17; diz('(O fiu fiu foi se afastando...)', 3); } else if (P.janela > 6.5) pega('passarex'); }
    else if (G.t > 2 * HORA) { P.cd -= di; if (olhando === PORT && P.fase === 1 || olhando === COZ && P.fase === 2) { P.olhado += dt; if (P.olhado > 2.2) { P.cd -= dt * 3; if (Math.random() < dt * 6) estatica(.1); } } else P.olhado = 0; if (P.cd <= 0) { P.fase++; P.cd = 9; if (P.fase >= 3) { P.janela = .01; P.quieto = 0; E.whistle && E.whistle(.16); diz('fiu fiu.', 2.5); } } }
    // eventos aleatórios
    G.evento -= dt;
    if (G.evento <= 0) { G.evento = 13 + Math.random() * 9; const r = (Math.random() * 5) | 0;
      if (r === 0) { G.apagao = 2.2; diz('A luz do QG piscou.', 2); E.tone(55, 1.5, .1, 'sine'); }
      if (r === 1) { G.ligou = 8; diz('O telefone vermelho está tocando.', 4); }
      if (r === 2) { G.quebrada = (Math.random() * 8) | 0; diz(`Sinal perdido na CAM ${G.quebrada + 1}. Reinicie por ela.`, 4); }
      if (r === 3) { goiaba.visible = true; G.goiabaT = 9; diz('Caiu uma goiaba dourada na mesa.', 3); }
      if (r === 4) { E.tone(300, .12, .09, 'sawtooth', null, 0, 0, 180); E.tone(300, .12, .09, 'sawtooth', null, .25, 0, 180); diz(D.i ? 'Au au! (O Orelha latiu pra DIREITA.)' : 'Au au! (O Orelha latiu pra ESQUERDA.)', 3); }
    }
    if (G.ligou > 0) { const a = G.ligou; G.ligou -= dt; if ((a | 0) !== (G.ligou | 0) && (a | 0) % 2) { E.tone(440, .4, .05, 'square'); E.tone(480, .4, .05, 'square'); } }
    if (G.goiabaT > 0) { G.goiabaT -= dt; if (G.goiabaT <= 0) goiaba.visible = false; }
  }
  function posiciona(t) {
    for (const k in F) F[k].visible = false;
    const { ace: A, dou: D, rat: T, ros: O, bib: B, pas: P } = G;
    if (G.cams) {
      const c = G.cam;
      if (A.i < A.rota.length && A.rota[A.i] === c) naSala('acerolito', c, -.5, -1);
      if (D.i < D.rota.length && D.rota[D.i] === c) naSala('douradex', c, .7, -1.4);
      if (T.i < T.rota.length && T.rota[T.i] === c) naSala('ratabrumga', c, .2, c === DUTO ? -1.2 + Math.sin(t * 2) * .5 : .2);
      if (c === DEP && !O.corre) naSala('rosengo', c, -.2, [-3.1, -1.9, -.4][Math.min(2, O.fase)]);
      if (c === COR_O && O.corre) naSala('rosengo', c, 0, -3 + O.corre * 1.2);
      if (B.cam === c) naSala('bibilulu', c, Math.sin(t) * .8, -.6);
      if (!P.janela && ((P.fase === 1 && c === PORT) || (P.fase === 2 && c === COZ))) naSala('passarex', c, 1.1, -2.1);
      if (A.i >= A.rota.length && c === COR_O) naSala('acerolito', c, .9, -3.2);
    } else {
      const naPorta = (n, s, dz = 0) => { const m = F[n]; m.visible = true; m.position.set(s * 3.75, ALT[n] / 2, -.85 + dz); m.rotation.y = -s * Math.PI / 2; };
      if (A.i >= A.rota.length && G.luz.L && !G.porta.L) naPorta('acerolito', -1);
      if (D.i >= D.rota.length && G.luz.R && !G.porta.R) naPorta('douradex', 1);
      if (B.vida > 0) { const m = F.bibilulu; m.visible = true; m.rotation.set(0, olhar, Math.sin(t * 2) * .15); const e = .45 + B.vida * .055; m.scale.set(e, e, 1); m.position.set(B.x * Math.max(.2, 1 - B.vida / 12) + Math.sin(t * 1.4) * .25, 1.55 + Math.sin(t * 2.3) * .18, -1.35); }
      if (P.janela > 0) { const m = F.passarex; m.visible = true; m.rotation.set(0, 0, 0); m.position.set(Math.sin(t * .7) * .1, 1.2, -3.5); }
    }
  }
  const est = $q('.estatica').getContext('2d');
  function quadroLaco(agora) {
    raf = requestAnimationFrame(quadroLaco);
    const dt = Math.min(.05, (agora - ultimo) / 1000), t = agora / 1000; ultimo = agora;
    if (G.rodando && !G.jump) noite(dt);
    const w = Math.round(innerWidth / innerHeight * 360); if (canvas.width !== w) R.setSize(w, 360, false);
    olhar += (olharAlvo - olhar) * Math.min(1, dt * 7);
    if (G.jump) susto(dt); else {
      posiciona(t);
      G.apagao = Math.max(0, G.apagao - dt);
      lampada.color.setHex(0xffd8a0); lampada.intensity = G.bat <= 0 ? .4 : G.apagao > 0 && Math.random() < .6 ? .5 : 9;
    }
    for (const [k, s] of [['L', -1], ['R', 1]]) {
      const p = portas[k], alvo = G.porta[k] ? 1.15 : 3.45; p.porta.position.y += (alvo - p.porta.position.y) * Math.min(1, dt * 11);
      p.luz.intensity = G.luz[k] ? 12 : 0; p.bP.material.emissive.setHex(G.porta[k] ? 0xd02010 : 0x300806); p.bL.material.emissive.setHex(G.luz[k] ? 0xd8c860 : 0x201c08);
      p.bP.position.x = s * (G.porta[k] ? 2.945 : 2.92);
    }
    tampa.position.z += ((G.duto ? -1.4 : -2.62) - tampa.position.z) * Math.min(1, dt * 9); bDuto.material.emissive.setHex(G.duto ? 0x20c8f0 : 0x082830);
    if (G.vent && G.bat > 0) pas.rotation.z += dt * 17;
    fone.position.y = .91 + (G.ligou > 0 ? Math.abs(Math.sin(t * 30)) * .03 : 0); goiaba.rotation.y += dt * 2;
    btn('pE').classList.toggle('warn', G.ace.i >= 3 && !G.porta.L || G.ros.corre > 0 && !G.porta.L);
    const hr = Math.min(6, Math.floor(G.t / HORA));
    $q('.hora').innerHTML = `${hr || 12} AM<br><small style="font-size:18px">uma noite</small>`;
    $q('.bat span').textContent = Math.ceil(Math.max(0, G.bat)) + '%'; const bb = $q('.bat b'); bb.style.width = Math.max(0, G.bat) + '%'; bb.style.background = G.bat > 25 ? '#9fe3aa' : '#ff5d4e';
    $q('.bat small').textContent = 'gasto ' + '▮'.repeat(1 + G.porta.L + G.porta.R + G.duto + (G.luz.L || G.luz.R) + G.cams);
    G.msgT -= dt; $q('.msg').textContent = G.msgT > 0 ? G.msg : '';
    btn('reboot').style.display = G.quebrada === G.cam ? '' : 'none';
    estT = Math.max(0, estT - dt);
    const cheia = G.cams && (G.quebrada === G.cam || G.bat <= 0), op = cheia ? 1 : estT > 0 ? .85 : G.cams ? .09 : 0; $q('.estatica').style.opacity = op;
    if (op) { const im = est.createImageData(96, 60); for (let i = 0; i < im.data.length; i += 4) { const v = Math.random() * 255; im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = 255; } est.putImageData(im, 0, 0); }
    if (G.cams) { const s = salas[G.cam]; s.view.aspect = innerWidth / innerHeight; s.view.updateProjectionMatrix(); const o = Math.sin(t * .6) * .09; s.view.rotateY(o); R.render(scene, s.view); s.view.rotateY(-o); }
    else { cam.aspect = innerWidth / innerHeight; cam.fov = cam.aspect < 1.5 ? 76 : 66; cam.updateProjectionMatrix(); cam.position.set(0, 1.5, .55); cam.rotation.set(olharY + (G.jump ? (Math.random() - .5) * .03 : 0), olhar, 0); R.render(scene, cam); }
  }
  function fechar(venceu) {
    cancelAnimationFrame(raf); removeEventListener('keydown', tecla, true); removeEventListener('pointermove', pm); removeEventListener('pointerup', pu);
    scene.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) { o.material.map && o.material.map.dispose(); o.material.dispose(); } });
    R.dispose(); R.forceContextLoss(); ov.remove(); G.rodando = false; fim(venceu);
  }
  nova();
  tela('PLANTÃO NO CLUBEX', `<p style="text-align:center">Uma noite. Sobreviva das 12h às 6h. Tudo que você liga gasta bateria.<br>Arraste (ou mova o mouse) pra olhar pros lados. Dá pra clicar nos botões e objetos do escritório.</p>${guia()}<p style="text-align:center;opacity:.7">${E.isTouch ? '' : 'A porta esq · D porta dir · Q/E luzes · W duto · S câmeras · 1-8 trocar · X assobio · R reiniciar câmera · F sai'}</p>`, 'COMEÇAR O PLANTÃO', () => { G.rodando = true; diz('12 AM. Boa sorte.', 3); });
  raf = requestAnimationFrame(quadroLaco);
  return { fechar, get G() { return G; }, cheat() { G.t = HORA * 6 - .1; G.rodando = true; ov.querySelector('.tela')?.remove(); }, pega, acao };
}
