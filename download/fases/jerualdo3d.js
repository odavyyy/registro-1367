// O JERUALDO EM CUBINHOS (v1.17.0): só aparece no final C, em cima da cabeça do Piado Supremo, se ele foi solto por trás da prisão (S.flags.jerualdo, vilarejo.js).
// É enfeite com pontaria ruim: joga coisas, mas são precisos CINCO acertos para custar um coração. Não muda os ataques do chefe.
//   criaJerualdo(E, R, o) → { g, tick(dt, luta), voando(), limpa() }      o: { cabeca, pai, P: posição do jogador, estoura, machuca, st: () => estado do chefe }
import { vox } from './piado.js';
export const ACERTOS = 5, VIDA_EXTRA = 1.03;
export function criaJerualdo(E, R, o) {
  const { THREE } = E, u = .1, U = Math.random, m = E.lam({ vertexColors: true, emissive: 0x1a1006 }), V3 = (x, y, z) => new THREE.Vector3(x, y, z), M = (geo, pai, x = 0, y = 0, z = 0) => { const k = new THREE.Mesh(geo, m); k.position.set(x, y, z); pai.add(k); return k; };
  const g = new THREE.Group(), corpo = new THREE.Group(); g.add(corpo); o.cabeca.add(g); g.position.set(0, 2.28, -.1);
  M(vox(THREE, 11, 14, 10, u, (x, y, z, a, b, c) => { if ((x / 5.3) ** 2 + (y / 7) ** 2 + (z / 4.8) ** 2 > 1) return 0; if (z > 2.4) { for (const s of [-1, 1]) { const dx = x - s * 2, dy = y - 1.6; if (Math.abs(dx) < 1.1 && Math.abs(dy) < 1.6) return Math.abs(dx - .4 * -s) < .6 && dy < .2 && dy > -1.2 ? 0xa81a2a : 0xffffff; } if (y > 3 && y < 4.2 && Math.abs(Math.abs(x) - 2) < 1.6) return 0x3a1c08; if (Math.abs(x) < 3 && y < -1.8 && y > -4) return y > -2.8 && (a & 1) ? 0xffffff : 0x4a0a1a; } return (a + b) % 4 === 0 || (a - b + 40) % 4 === 0 ? 0xb8701a : 0xf0b030; }), corpo, 0, .95);
  const coroa = new THREE.Group(); coroa.position.y = 1.55; corpo.add(coroa); for (const [r, h] of [[-.75, 5], [-.38, 7], [0, 9], [.38, 7], [.75, 5]]) M(vox(THREE, 3, h, 2, u, (x, y, z, a, b) => b > h - 3 && a !== 1 ? 0 : b % 3 === 0 ? 0x2a7a3a : 0x3a9a4a, { oy: 0 }), coroa).rotation.z = r;
  M(vox(THREE, 14, 11, 1, u, (x, y, z, a, b) => Math.abs(x) > 3.4 + (10 - b) * .36 ? 0 : (a + b) % 5 ? 0x7a1a3a : 0x641230, { oy: -9 }), corpo, 0, 1.3, -.52).rotation.x = .24;
  const aro = new THREE.Mesh(new THREE.TorusGeometry(.17, .025, 5, 14), E.basic({ color: 0xffe9a0 })); aro.position.set(.2, 1.12, .5); corpo.add(aro);
  const bracos = [-1, 1].map(s => { const b = new THREE.Group(); b.position.set(s * .5, 1, .05); corpo.add(b); M(vox(THREE, 2, 6, 2, u, (x, y, z, a, b) => b < 2 ? 0xffe08a : 0x2a1420, { oy: -6 }), b); return b; }), pernas = [-1, 1].map(s => M(vox(THREE, 2, 4, 3, u, (x, y, z, a, b, c) => b === 0 ? 0x2a1420 : c === 1 ? 0x2a1420 : 0, { oy: -4 }), corpo, s * .22, .36, .1));
  // o que ele joga: colher, rodela, a própria folha e um sapato que não é dele
  const COISAS = [vox(THREE, 3, 9, 2, .07, (x, y, z, a, b) => b > 5 || a === 1 ? 0xb07a42 : 0), vox(THREE, 7, 7, 2, .07, x2 => 0, {}), vox(THREE, 3, 8, 2, .07, (x, y, z, a, b) => b % 3 ? 0x3a9a4a : 0x2a7a3a), vox(THREE, 4, 4, 8, .07, (x, y, z, a, b, c) => b < 2 || c < 3 ? (b === 0 ? 0xf0f0f0 : 0xc8304a) : 0)];
  COISAS[1] = vox(THREE, 7, 7, 2, .07, (x, y) => { const d = Math.hypot(x, y); return d > 3.5 || d < 1 ? 0 : d > 2.7 ? 0xb8701a : 0xffd84a; });
  const voa = Array.from({ length: 4 }, () => { const k = new THREE.Mesh(COISAS[0], m); k.visible = false; k.scale.setScalar(1.25); o.pai.add(k); return { m: k, on: false, v: V3() }; });
  let t = 0, cd = 3, lanca = 0, n = 0, bateu = 0, ri = 0; const de = V3();
  function joga() { const q = voa.find(k => !k.on); if (!q) return; q.on = true; q.m.visible = true; q.m.geometry = COISAS[n++ % 4]; g.getWorldPosition(de); de.y += 1.2; q.m.position.copy(de); const T = 1.5, ex = (U() - .5) * 3.4, ez = (U() - .5) * 3.4; q.v.set((o.P.x + ex - de.x) / T, (.6 - de.y + 6 * T * T) / T, (o.P.z + ez - de.z) / T); lanca = .4; E.tone(700, .1, .03, 'square', null, 0, 0, 1100); }
  return { g, corpo, voando: () => voa.filter(q => q.on).length, limpa() { voa.forEach(q => { q.on = false; q.m.visible = false; }); cd = 3; bateu = 0; }, ri() { ri = 1.6; },
    tick(dt, luta) {
      t += dt; lanca = Math.max(0, lanca - dt); ri = Math.max(0, ri - dt); const st = o.st(), tonto = st === 'tonto', susto = st === 'mira' || st === 'furia';
      corpo.rotation.z = tonto ? Math.sin(t * 5) * .5 : Math.sin(t * 2.4) * .08; corpo.rotation.x = susto ? .35 : ri ? -.25 + Math.sin(t * 24) * .08 : 0; corpo.rotation.y = tonto ? t * 4 : Math.sin(t * .8) * .25; corpo.position.y = ri || !luta ? Math.abs(Math.sin(t * 9)) * .16 : Math.abs(Math.sin(t * 3)) * .05; coroa.rotation.z = Math.sin(t * 6) * (susto ? .3 : .1); coroa.scale.y = susto ? 1.35 : 1;
      bracos[0].rotation.set(0, 0, tonto ? -2.4 : susto ? -2.8 + Math.sin(t * 30) * .3 : ri ? -2.2 + Math.sin(t * 20) * .4 : -.5 + Math.sin(t * 3) * .15); bracos[1].rotation.set(lanca ? -2.8 + (1 - lanca / .4) * 3 : 0, 0, tonto ? 2.4 : susto ? 2.8 + Math.sin(t * 30) * .3 : ri ? 2.2 - Math.sin(t * 20) * .4 : lanca ? .2 : .7 + Math.sin(t * 4) * .5); pernas.forEach((p, i) => { p.rotation.x = susto ? Math.sin(t * 26 + i * 3) * .7 : Math.sin(t * 5 + i * 3) * .15; });
      if (luta && !tonto && !susto && (cd -= dt) <= 0) { cd = 3.4 + U() * 2.4; joga(); }
      for (const q of voa) if (q.on) { q.v.y -= 12 * dt; const p = q.m.position; p.addScaledVector(q.v, dt); q.m.rotation.x += dt * 8; q.m.rotation.z += dt * 5; const perto = Math.hypot(p.x - o.P.x, p.z - o.P.z) < .75 && p.y < 1.9; if (perto || p.y < .1) { q.on = false; q.m.visible = false; o.estoura(p, 4, 0xffd84a, 3); E.noiseHit(.07, .1, 900, null, 'bandpass'); if (perto && luta) { ri = 1.4; E.tone(190, .09, .06, 'square'); if (++bateu >= ACERTOS) { bateu = 0; o.machuca(); } } } }
    } };
}
