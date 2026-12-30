// ENTRADA PELO PORTAL (v1.19.0) · ao começar uma fase, o protagonista sai de um rasgo no céu (ou no teto) e cai no cenário.
// Cada lugar tem o seu portal (forma, cores, o que sai dele), o seu jeito de cair, o ponto de queda e a câmera. Toca uma vez por fase em cada campanha
// (S.flags.entradas) e sempre no começo de um capítulo. Nunca no passeio com amigos. Dá para pular, como toda cena.
//   alt: altura do portal · dx, dz: de onde ele vem, em relação ao ponto de queda · raio
//   forma: [pontas, quanto elas saem, achatado (1 = redondo), quadrado 0..1, giro]   cor: [borda, meio, fundo]   sai: o que cai junto (cor, tamanho [x, y, z], quantos)
//   queda: 'braco' (se debatendo) · 'cabeca' (mergulho) · 'gira' · 'pe'       pouso: 'agacha' · 'joelho' · 'rola'        po: cor da poeira · som: [grave, ruído]
//   cam: ângulo de cada plano em volta do ponto de queda (0 = atrás de você) e a distância
const BASE = { alt: 15, dx: 0, dz: 1.2, raio: 1.7, forma: [0, 0, 1, 0, 1], cor: ['#ffffff', '#ff8fb1', '#241726'], sai: null, queda: 'braco', pouso: 'agacha', po: 0xb8b0a0, som: [70, 500], cam: [2.5, 1.2, 2.7], dist: 4.2 };
export const ENTRADAS = {
  colinas: { alt: 17, dz: 2.4, raio: 2.2, forma: [6, .16, 1, 0, .5], cor: ['#fff6d8', '#ff9fc8', '#5a3a8a'], sai: ['#ffffff', [.16, .05, .16], 16], queda: 'braco', pouso: 'rola', po: 0x9fd39a, som: [92, 420], cam: [2.3, 1.1, 2.75], dist: 5 },   // a TV cospe você no meio do desenho: portal de nuvem
  amarelas: { alt: 2.62, dz: .2, raio: 1.05, forma: [2, .1, .55, .35, .2], cor: ['#fff6b0', '#c8b040', '#15120a'], sai: ['#d8cc80', [.3, .04, .3], 9], queda: 'cabeca', pouso: 'joelho', po: 0xd8cc80, som: [58, 260], cam: [2.75, 2.2, 2.6], dist: 2.6 },   // o forro cede: um buraco baixo, e as placas do teto caem junto
  sonho: { alt: 22, dx: -2, dz: 3, raio: 2.6, forma: [5, .3, 1, 0, .3], cor: ['#ffe9a0', '#8a6aff', '#120a34'], sai: ['#ffe9a0', [.09, .09, .09], 26], queda: 'gira', pouso: 'pe', po: 0x9a8aff, som: [130, 900], cam: [-2.7, .7, 2.8], dist: 5.4 },   // uma estrela rasgada; ele desce devagar
  brinquedo: { alt: 5.4, dz: .8, raio: 1.25, forma: [4, .08, 1, .95, 1.6], cor: ['#ffd23a', '#4aa8ff', '#e84a6a'], sai: ['#ff5a5a', [.2, .2, .2], 14], queda: 'gira', pouso: 'rola', po: 0xffe0a0, som: [180, 700], cam: [2.4, 1.5, 2.7], dist: 3.6 },   // uma caixa que se abre por cima, com blocos
  upperflags: { alt: 15, dz: 2, raio: 2, forma: [8, .22, 1, 0, -.6], cor: ['#ffe0f0', '#ff6aa8', '#4a1040'], sai: ['#fff0fa', [.24, .1, .1], 12], queda: 'pe', pouso: 'pe', po: 0xffc0dc, som: [110, 1100], cam: [2.7, 1.6, 2.5], dist: 4.6 },
  bicho: { alt: 10.6, dz: 1.2, raio: 1.5, forma: [2, .55, .5, 0, .12], cor: ['#b8ffd8', '#2f8a5a', '#04120c'], sai: ['#e8dcb0', [.26, .01, .17], 26], queda: 'braco', pouso: 'joelho', po: 0xe8dcb0, som: [64, 1600], cam: [2.6, .9, 2.75], dist: 4.4 },   // um olho no alto do arquivo, chovendo fichas
  navio: { alt: 19, dx: -3, dz: 2, raio: 2.7, forma: [3, .14, .8, 0, 2.2], cor: ['#d8f4ff', '#2a7aa8', '#04101c'], sai: ['#a8dcf4', [.05, .3, .05], 26], queda: 'cabeca', pouso: 'joelho', po: 0xa8dcf4, som: [48, 300], cam: [2.2, 1.1, 2.65], dist: 4.8 },   // redemoinho de cabeça para baixo
  salabranca: { alt: 2.9, dz: .3, raio: 1, forma: [0, 0, .75, 1, 0], cor: ['#e8f4ff', '#5a6a80', '#0c1018'], sai: ['#ffffff', [.05, .05, .05], 12], queda: 'pe', pouso: 'agacha', po: 0xffffff, som: [52, 2400], cam: [2.75, 1.9, 2.55], dist: 3 },   // uma tela de TV no teto
  avenida: { alt: 16, dx: 1.6, dz: 1, raio: 1.9, forma: [7, .34, .7, 0, .9], cor: ['#ffb070', '#7a4a9a', '#07080c'], sai: ['#ffa860', [.05, .05, .3], 18], queda: 'braco', pouso: 'joelho', po: 0x8a8478, som: [55, 380], cam: [2.35, 1.3, 2.7], dist: 4.6 },
  centro: { alt: 20, dz: 2, raio: 2.3, forma: [4, .4, 1, 0, .7], cor: ['#c8d8ff', '#4a5ab8', '#080a1c'], sai: ['#c8d8ff', [.04, .4, .04], 18], queda: 'cabeca', pouso: 'agacha', po: 0x9aa0b0, som: [60, 340], cam: [2.5, 1.2, 2.7], dist: 5 },
  floresta: { alt: 14, dx: -1.4, dz: 1, raio: 1.9, forma: [9, .12, 1, 0, .4], cor: ['#e8c0ff', '#7a3cd8', '#140828'], sai: ['#c890ff', [.08, .08, .08], 30], queda: 'braco', pouso: 'rola', po: 0x9a6ae0, som: [76, 520], cam: [2.6, 1.6, 2.7], dist: 4.4 },   // anel de esporos
  matagale: { alt: 15, dz: 1, raio: 1.8, forma: [5, .45, .8, 0, -.3], cor: ['#d8ffb0', '#3a8a3a', '#06140a'], sai: ['#6aa84a', [.2, .02, .12], 28], queda: 'braco', pouso: 'rola', po: 0x6a8a4a, som: [68, 460], cam: [2.75, 2, 2.6], dist: 3.6 },
  arvore: { alt: 3.46, dz: .4, raio: 1.3, forma: [3, .5, .7, 0, .25], cor: ['#ffb060', '#8a4a20', '#0a0502'], sai: ['#7a4a28', [.06, .5, .06], 14], queda: 'cabeca', pouso: 'joelho', po: 0x8a5a38, som: [44, 260], cam: [2.75, 2.2, 2.6], dist: 3 },   // um nó da madeira que se abre
  portoes: { alt: 24, dz: 3, raio: 3, forma: [12, .1, 1, 0, .25], cor: ['#fffbe0', '#ffd23a', '#fff2c0'], sai: ['#ffe680', [.12, .12, .03], 24], queda: 'pe', pouso: 'pe', po: 0xfff6d8, som: [196, 1800], cam: [2.4, .8, 2.8], dist: 6 },   // um sol: aqui ninguém cai, desce
  ilha: { alt: 19, dx: 3, dz: 1, raio: 2.3, forma: [10, .2, 1, 0, 1.1], cor: ['#fff0b0', '#ff9a4a', '#5a1a3a'], sai: ['#f0c040', [.16, .02, .07], 26], queda: 'gira', pouso: 'rola', po: 0xf0dca0, som: [84, 480], cam: [2.3, 1, 2.75], dist: 5 },
  vilarejo: { alt: 14, dx: 1, dz: .6, raio: 1.6, forma: [6, .3, .7, 0, .6], cor: ['#ffd890', '#5a48a8', '#0c0a20'], sai: ['#8a7ae0', [.07, .07, .07], 20], queda: 'braco', pouso: 'agacha', po: 0x8a80a0, som: [62, 420], cam: [2.6, 2, 2.6], dist: 3.6 },
};
const suave = k => { k = Math.max(0, Math.min(1, k)); return k * k * (3 - 2 * k); };

const feixe = E => E.canvasTex(4, 32, g => { const q = g.createLinearGradient(0, 0, 0, 32); q.addColorStop(0, '#fff'); q.addColorStop(.35, '#777'); q.addColorStop(1, '#000'); g.fillStyle = q; g.fillRect(0, 0, 4, 32); });
// o rasgo: um disco com a borda na forma pedida, redemoinho por dentro e linhas de fita por cima
export function criaPortal(E, c) {
  const { THREE } = E, cor = c.cor.map(x => new THREE.Color(x)), g = new THREE.Group();
  const u = { t: { value: 0 }, abre: { value: 0 }, forma: { value: new THREE.Vector4(c.forma[0], c.forma[1], c.forma[2], c.forma[3]) }, giro: { value: c.forma[4] }, a: { value: cor[0] }, b: { value: cor[1] }, d: { value: cor[2] } };
  const mat = new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, side: THREE.DoubleSide, vertexShader: 'varying vec2 v; void main(){ v = uv*2. - 1.; gl_Position = projectionMatrix*modelViewMatrix*vec4(position, 1.); }',
    fragmentShader: `varying vec2 v; uniform float t, abre, giro; uniform vec4 forma; uniform vec3 a, b, d;
      float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233)))*43758.5453); }
      float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3. - 2.*f); return mix(mix(h(i), h(i + vec2(1,0)), f.x), mix(h(i + vec2(0,1)), h(i + vec2(1,1)), f.x), f.y); }
      void main(){
        vec2 p = floor(v*34. + .5)/34.; p.y /= max(.2, forma.z);                           // pixel grande, como o resto do jogo
        float an = atan(p.y, p.x) + t*giro*.35, r = mix(length(p), max(abs(p.x), abs(p.y)), forma.w);
        float bo = (.78 + forma.y*.5*cos(an*forma.x) + (n(vec2(an*3., t*1.3)) - .5)*.13) * abre; if (r > bo) discard;
        float k = r/max(bo, .001), z = 1./(k + .16), s = n(vec2(an*2.6 + z*1.4 - t*giro, z*2.2 + t*1.7));
        vec3 c = mix(d, b, smoothstep(.15, .8, k + (s - .5)*.55)); c = mix(c, a, smoothstep(.72, .98, k)); c += a*pow(s, 5.)*.7;
        float li = step(.5, fract(gl_FragCoord.y*.25)); c *= .86 + .14*li; c += (h(p*91. + floor(t*14.)) - .5)*.09;
        gl_FragColor = vec4(c*(1.05 + .75*smoothstep(.6, 1., k)), 1.); }` });
  const disco = new THREE.Mesh(new THREE.PlaneGeometry(c.raio * 2.5, c.raio * 2.5), mat); disco.rotation.x = Math.PI / 2; g.add(disco);
  // a coluna de luz que desce do rasgo, bem fraca
  const luz = new THREE.Mesh(new THREE.CylinderGeometry(c.raio * .75, c.raio * 1.15, c.alt, 14, 1, true), new THREE.MeshBasicMaterial({ color: cor[0], transparent: true, opacity: 0, alphaMap: feixe(E), blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false })); luz.position.y = -c.alt / 2; g.add(luz);
  return { g, disco, luz, u };
}

// true = a cena vai tocar (e chama depois() no fim); false = não é o caso, siga sem ela
export function entradaPortal(E, L, id, depois) {
  const S = E.state, cfg = ENTRADAS[id]; if (!cfg || S.clubex || window.__semEntrada || !E.cena) return false;
  if (id === 'centro' && ((S.flags.centro || {}).st || 0) >= 2) return false;   // da luta em diante a chegada na praça já tem cena própria
  const V = S.flags.entradas = S.flags.entradas || {}; if (V[id]) return false; V[id] = 1; E.salvaFlags();
  const { THREE } = E, c = { ...BASE, ...cfg }, P = E.player, x = P.pos.x, z = P.pos.z, chao = E.ground(x, z), yaw = P.yaw, v3 = (a, b, d) => new THREE.Vector3(a, b, d);
  const frente = (dx, dz) => [x + Math.cos(yaw) * dx + Math.sin(yaw) * dz, z - Math.sin(yaw) * dx + Math.cos(yaw) * dz];   // dz > 0 = atrás de você
  const [px, pz] = frente(c.dx, c.dz), pt = criaPortal(E, c); L.group.add(pt.g); pt.g.position.set(px, chao + c.alt, pz);
  // o que cai junto
  const nS = c.sai ? c.sai[2] : 0, cai = nS ? new THREE.InstancedMesh(new THREE.BoxGeometry(...c.sai[1]), new THREE.MeshBasicMaterial({ color: c.sai[0], fog: false }), nS) : null, O = new THREE.Object3D(), sx = Array.from({ length: nS }, () => ({ a: Math.random() * 6.28, r: Math.random() * c.raio * .8, t: -Math.random() * 1.6, v: .7 + Math.random() * .6, g: Math.random() * 5 })); if (cai) { cai.frustumCulled = false; L.group.add(cai); }
  // a poeira do impacto
  const nP = 22, po = new THREE.InstancedMesh(new THREE.BoxGeometry(.13, .13, .13), new THREE.MeshBasicMaterial({ color: c.po, transparent: true, opacity: .85, depthWrite: false }), nP); po.frustumCulled = false; po.visible = false; L.group.add(po);
  const anel = new THREE.Mesh(new THREE.RingGeometry(.8, 1, 28), new THREE.MeshBasicMaterial({ color: c.po, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide })); anel.rotation.x = -Math.PI / 2; anel.position.set(x, chao + .06, z); L.group.add(anel);
  const K = E.corpoCena = { pos: v3(px, chao + c.alt + 1.2, pz), rx: 0, ry: yaw + Math.PI, rz: 0, esc: v3(1, 1, 1), est: { ar: 'desce' }, some: true };
  const Tq = Math.max(.85, Math.min(1.7, Math.sqrt(c.alt) * .4)) * (['sonho', 'portoes'].includes(id) ? 1.35 : 1), R = { t: 0, cai: -1, bate: -1, fecha: -1 }, calma = E.calma();
  const suga = E.post.suga.value, q = v3(0, 0, 0); let vivo = true;
  const anda = dt => {
    if (!vivo) return false; if (!R.pronto) return; R.t += dt; pt.u.t.value = R.t; const ab = suave(R.t / .8) * (R.fecha < 0 ? 1 : 1 - suave((R.t - R.fecha) / .7)); pt.u.abre.value = ab; pt.luz.material.opacity = .06 * ab;
    // o espaço torce em volta do rasgo, na imagem
    q.copy(pt.g.position).project(E.camera); const naTela = q.z < 1 && Math.abs(q.x) < 1.6 && Math.abs(q.y) < 1.6; suga.set(q.x * .5 + .5, q.y * .5 + .5, naTela ? .42 * ab * calma : 0, .34);
    if (cai) { sx.forEach((s, i) => { s.t += dt; const k = Math.max(0, s.t), y = c.alt - 4.6 * k * k * s.v; O.position.set(px + Math.cos(s.a + k) * s.r * (1 + k * .5), chao + Math.max(.04, y), pz + Math.sin(s.a + k) * s.r * (1 + k * .5)); O.rotation.set(s.g + k * 4 * (y > .04), s.a, k * 3 * (y > .04)); O.scale.setScalar(s.t < 0 || R.fecha > 0 && R.t - R.fecha > 2 ? .001 : 1); O.updateMatrix(); cai.setMatrixAt(i, O.matrix); }); cai.instanceMatrix.needsUpdate = true; }
    if (R.cai >= 0 && R.bate < 0) {
      const k = Math.min(1, (R.t - R.cai) / Tq), e = c.queda === 'pe' ? k * (.6 + .4 * k) : k * k; K.some = false; K.pos.set(px + (x - px) * k, chao + .8 + (c.alt + .5) * (1 - e), pz + (z - pz) * k);
      const nasce = Math.min(1, (R.t - R.cai) / .3); K.esc.setScalar(.25 + .75 * nasce); if (nasce < 1) K.esc.y *= 1.6 - .6 * nasce;   // sai esticado do rasgo
      if (c.queda === 'cabeca') { K.rx = k < .72 ? 2.7 * suave(k * 4) : 2.7 * (1 - suave((k - .72) / .28)); } else if (c.queda === 'gira') { K.rx = k * Math.PI * 2 * (c.alt > 8 ? 2 : 1); K.rz = Math.sin(k * 7) * .25; } else if (c.queda === 'braco') { K.rx = .75 * Math.sin(Math.PI * Math.min(1, k * 1.1)); K.rz = Math.sin(R.t * 7) * .22 * (1 - k); } else K.rz = Math.sin(R.t * 2) * .05;
      K.est = c.queda === 'pe' ? { ar: k < .8 ? 'sobe' : null } : { ar: 'desce' };
    }
    if (R.bate >= 0) {
      const k = R.t - R.bate; K.pos.set(x, chao + .8, z); K.esc.setScalar(1); K.rx = K.rz = 0;
      if (c.pouso === 'rola' && k < .75) { const g = Math.min(1, k / .7), [rx, rz] = frente(0, -1.15 * (1 - (1 - g) * (1 - g)) + 1.15); K.pos.set(rx, chao + .8 - .3 * Math.sin(g * Math.PI), rz); K.rx = g * Math.PI * 2; K.est = { gesto: { nome: 'rola', k: .5 } }; }
      else { const q0 = c.pouso === 'rola' ? k - .75 : k, dur = c.pouso === 'joelho' ? 1.5 : c.pouso === 'pe' ? .5 : 1.05; K.est = { pousou: Math.max(0, 1 - Math.max(0, q0 - (c.pouso === 'joelho' ? .55 : .12)) / (dur - (c.pouso === 'joelho' ? .55 : .12))) }; if (c.pouso === 'joelho') { K.rx = .4 * K.est.pousou; K.pos.y -= .1 * K.est.pousou; } }
      po.visible = k < 1; if (po.visible) { for (let i = 0; i < nP; i++) { const a = i / nP * 6.283 + (i % 3) * .2, d = .3 + k * (1.6 + (i % 4) * .5) * (1 - k * .3); O.position.set(x + Math.cos(a) * d, chao + .08 + Math.sin(Math.min(1, k * 1.4) * Math.PI) * (.25 + (i % 5) * .12), z + Math.sin(a) * d); O.rotation.set(k * 5, a, 0); O.scale.setScalar(Math.max(.01, (1 - k) * (.6 + (i % 3) * .4))); O.updateMatrix(); po.setMatrixAt(i, O.matrix); } po.instanceMatrix.needsUpdate = true; po.material.opacity = .85 * (1 - k); }
      anel.material.opacity = Math.max(0, .6 - k * .8); anel.scale.setScalar(.3 + k * 3.4);
    }
  };
  (L._anims || (L._anims = [])).push(anda);
  // câmera: nunca dentro de parede
  const ray = new THREE.Raycaster(), cam = (ang, dist, y) => { const a = yaw + ang, d = v3(Math.sin(a), 0, Math.cos(a)), de = v3(x, chao + Math.min(1.1, c.alt * .4), z), p = v3(x + d.x * dist, chao + y, z + d.z * dist); q.copy(p).sub(de); const l = q.length(); ray.set(de, q.clone().normalize()); ray.far = l + .3; const h = ray.intersectObjects(L.occluders, true).find(o => o.object.visible); if (h) p.copy(de).addScaledVector(q.normalize(), Math.max(.9, h.distance - .35)); return p; };
  const baixo = c.alt < 6, meio = () => v3(K.pos.x, K.pos.y, K.pos.z), som = c.som;
  E.cena(async C => {
    const topo = pt.g.position; C.corta(cam(c.cam[0], c.dist * (baixo ? 1 : .8), baixo ? .9 : 1.1), { x: topo.x, y: topo.y - (baixo ? .7 : c.alt * .12), z: topo.z });
    while (S.trans && S.trans.t < .95 && !C.pulou) await C.espera(.05);   // a tela ainda está abrindo
    R.pronto = true;
    E.glitchCena = .7; E.noiseHit(1.7, .2, som[1], null, 'bandpass'); E.tone(som[0], 2.2, .16, 'sawtooth', null, 0, 0, som[0] * 2.4); E.tone(som[0] * 6, 1.3, .03, 'sine', null, .15, 0, som[0] * 11);
    await C.espera(baixo ? .85 : 1.05);
    R.cai = R.t; E.noiseHit(.35, .3, 2200, null, 'highpass'); C.treme(.25); await C.espera(baixo ? .3 : .42);
    if (!baixo) {   // acompanha a queda, de lado e um pouco acima
      const lado = c.cam[1], ini = meio(), a = yaw + lado, pd = c.dist * 1.05; E.noiseHit(Tq, .22, 700, null, 'bandpass'); C.corta({ x: ini.x + Math.sin(a) * pd, y: ini.y + 2.2, z: ini.z + Math.cos(a) * pd }, ini);
      C.segue(() => ({ x: K.pos.x, y: K.pos.y - .8, z: K.pos.z }), { dist: pd, alt: 2.5, olhaY: .7, suave: 9 }); await C.espera(Math.max(.1, Tq * .5 - .2));
    }
    C.corta(cam(c.cam[2], c.dist * .85, baixo ? .75 : .55), { x, y: chao + (baixo ? 1.3 : 2.4), z }); C.camera(cam(c.cam[2], c.dist * .8, .6), { x, y: chao + .75, z }, Math.max(.12, Tq - (R.t - R.cai)));
    await C.espera(Math.max(.02, Tq - (R.t - R.cai)));
    R.bate = R.t; const leve = c.pouso === 'pe'; C.treme(leve ? .25 : 1.1); E.noiseHit(leve ? .3 : .55, leve ? .2 : .55, leve ? 500 : 190); E.tone(som[0], .4, leve ? .08 : .22, 'sine', null, 0, 0, 30); E.glitchCena = leve ? .3 : .7; E.vibra && E.vibra(leve ? .2 : .6, 180);
    C.camera(cam(c.cam[2] - .35, c.dist * .95, 1.25), { x, y: chao + 1, z }, 1.5); R.fecha = R.t + .35; await C.espera(1.5);
    C.camera(cam(0, 2.6, 1.7), { x: x - Math.sin(yaw) * 3, y: chao + 1.4, z: z - Math.cos(yaw) * 3 }, .7); await C.espera(.72);   // termina atrás de você, já na direção do jogo
  }).finally(() => { vivo = false; E.corpoCena = null; suga.z = 0; for (const o of [pt.g, cai, po, anel]) if (o) { o.removeFromParent(); o.traverse(m => { m.geometry && m.geometry.dispose(); m.material && m.material.dispose(); }); } if (E.L === L) depois(); });
  return true;
}
