export function build(E, L) { const { THREE } = E; L.rect = { x0: -4, x1: 4, z0: -4, z1: 4 }; E.add(new THREE.AmbientLight(0xffffff, 2)); L.hint = () => null; }
