// O Serjão dos Espetos e a churrasqueira dele (v2.18: saiu da avenida.js pra ser usado também na praça).
// montaChurrasqueira(E, L, { x, z })  → monta o Serjão em pé, a churrasqueira com brasa, os espetos e a fumaça.
//   devolve { serj, grelha, espetos, luz, tick(t), some(), volta() } — tick(t) anima a brasa e a fumaça (chame no L.update)
// pedido(E, o)  → o menu do Serjão ("só asso se pedirem"): espeto, ESPETÃO (5 moedas) ou só olhar.
//   o.saudacao: falas da primeira vez · o.volta: fala quando já pediu antes · o.espetos: pra esconder um espeto quando entrega
export const SJ = '#ffb070';

export function montaChurrasqueira(E, L, o) {
  const { THREE, lam, basic, box } = E;
  const SX = o.x, SZ = o.z;
  const serj = E.add(E.club('serjao', 1.85)); serj.position.set(SX + .4, 0, SZ); const circ = E.circle(SX + .4, SZ, .35);
  const grelha = new THREE.Group(); E.add(grelha);
  const pe = box(.9, .75, .5, lam({ color: 0x3a3a3e }), SX - .5, .38, SZ - .1, { solid: true });
  const tampo = box(.95, .06, .55, lam({ color: 0x1a1a1a }), SX - .5, .78, SZ - .1, { occ: false });
  const brasa = E.add(new THREE.Mesh(new THREE.PlaneGeometry(.8, .45), basic({ color: 0xff6a1a }))); brasa.rotation.x = -Math.PI / 2; brasa.position.set(SX - .5, .79, SZ - .1);
  const espM = lam({ color: 0x8a4a22 }), espetos = [];
  for (let k = 0; k < 4; k++) { const e = box(.06, .06, .5, espM, SX - .8 + k * .2, .86, SZ - .1, { occ: false }); espetos.push(e); }
  const luz = E.add(new THREE.PointLight(0xff7a2a, 8, 4, 1.6)); luz.position.set(SX - .5, 1.1, SZ - .1);
  const smokeM = basic({ color: 0xbab0a8, transparent: true, opacity: .35, depthWrite: false });
  const smoke = []; for (let k = 0; k < 6; k++) { const s = E.add(new THREE.Mesh(new THREE.SphereGeometry(.12, 5, 4), smokeM)); s.userData.ph = k / 6; smoke.push(s); }
  let forte = 0;
  const tick = t => {
    for (const s of smoke) { const k = (t * .35 + s.userData.ph) % 1; s.position.set(SX - .5 + Math.sin(k * 6 + s.userData.ph * 9) * .15, .9 + k * 2.2 * (1 + forte), SZ - .1); s.scale.setScalar((.6 + k * 2.4) * (1 + forte)); s.material.opacity = .35 * (1 - k); }
    luz.intensity = 7 + Math.sin(t * 9) * 1.5 + forte * 8; if (forte > 0) forte = Math.max(0, forte - .01);
  };
  return {
    serj, espetos, fumaca: smoke, luz, brasa, tick, pe, tampo, SX, SZ,
    hitbox: (w = 1.2, h = 1.9, d = 1) => E.hitbox(w, h, d, SX, .95, SZ),
    fumacaForte: () => { forte = 1; },
    // o Serjão sai de cena (levado pelo Passarex): some o boneco e a colisão dele
    some() { serj.visible = false; circ.r = 0; },
    volta() { serj.visible = true; circ.r = .35; },
  };
}

// o menu do Serjão: igual em todo lugar (só asso se pedirem)
export async function pedido(E, o = {}) {
  const S = E.state;
  if (!S.flags.espeto && o.saudacao) await E.conversa(o.saudacao);
  else await E.conversa([['SERJÃO', o.volta || 'Voltou! Vai querer o quê? É só pedir.', SJ]]);
  const temEspetao = E.META.inv && E.META.inv.espetao;
  const ops = ['Pedir um espeto', temEspetao ? 'Já tenho o ESPETÃO' : `Comprar o ESPETÃO (5 🪙 · você tem ${E.saldo()})`, 'Só tô olhando'];
  const i = await E.choice('Serjão dos Espetos', ops, 2, 12);
  if (i === 2) { await E.conversa([['SERJÃO', 'Tranquilo. Sem pedido, sem espeto. É a regra.', SJ]]); return; }
  if (i === 1) {
    if (temEspetao) { await E.conversa([['SERJÃO', 'Esse aí é pra vida toda. Cuida bem dele.', SJ]]); return; }
    if (E.saldo() < 5) { await E.conversa([['SERJÃO', 'O ESPETÃO é 5 moedas, parceiro. Junta mais umas aí pela cidade e volta.', SJ]]); return; }
    E.META.gastas = (E.META.gastas || 0) + 5; E.salvarMeta();
    for (let k = 0; k < 8; k++) E.later(k * .2, () => E.noiseHit(.3, .08, 3000, null, 'highpass'));
    await E.conversa([['SERJÃO', 'O ESPETÃO! Ninguém pede o ESPETÃO! Hoje é dia!', SJ], ['SERJÃO', 'Toma. Um metro de espeto. Carrega com orgulho.', SJ], ['VOCÊ', '(Você ganhou o ESPETÃO do Serjão. Ele está no inventário, e já está na sua mão.)']]);
    E.ganhaItem('espetao'); E.segurar('espetao');
    E.conquista('espeto'); return;
  }
  for (let k = 0; k < 5; k++) E.later(k * .25, () => E.noiseHit(.3, .08, 3000, null, 'highpass'));
  await E.conversa([['SERJÃO', 'Pedido feito! Ó o barulhinho...', SJ], ['SERJÃO', 'Espetinho no capricho, com farofa. Toma!', SJ], ['VOCÊ', '(Você ganhou um espeto do Serjão. Ele está no inventário: dá pra segurar ou comer.)']]);
  E.ganhaItem('espeto');
  S.flags.espeto = true; E.save(); E.conquista('espeto'); if (o.espetos && o.espetos[0]) o.espetos[0].visible = false;
}
