// O Magnific Cerolitos-Man (o Homem-Cerolitos): herói de malha amarela e roxa, cartola preta com aranha vermelha e o Acerolito no peito.
// Um desenho só, usado em todo lugar onde ele aparece (os Portões do Clubex, a vila de Acerolândia, o retrato da conversa).
export const CEROLITOS_W = 64, CEROLITOS_H = 112;
export function desenhaCerolitosMan(g) {
  g.fillStyle = '#6a2fb0'; g.fillRect(19, 66, 11, 38); g.fillRect(34, 66, 11, 38);   // calça roxa
  g.fillStyle = '#f2c81e'; g.fillRect(18, 100, 12, 8); g.fillRect(34, 100, 12, 8);   // botas amarelas
  g.fillStyle = '#f2c81e'; g.fillRect(16, 34, 32, 34);   // tronco
  g.fillStyle = '#6a2fb0'; g.beginPath(); g.moveTo(16, 38); g.lineTo(24, 38); g.lineTo(16, 60); g.fill(); g.beginPath(); g.moveTo(48, 38); g.lineTo(40, 38); g.lineTo(48, 60); g.fill();
  g.fillStyle = '#f2c81e'; g.fillRect(8, 36, 8, 22); g.save(); g.translate(50, 36); g.rotate(-.9); g.fillRect(0, 0, 8, 24); g.restore();   // braço esquerdo e o direito pra cima
  g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(66, 4); g.lineTo(58, 18); g.stroke();   // teia
  g.fillStyle = '#f2c81e'; g.beginPath(); g.ellipse(32, 24, 11, 12, 0, 0, 7); g.fill();   // cabeça
  g.fillStyle = '#fff'; g.strokeStyle = '#111'; g.lineWidth = 1.2; for (const [x, s] of [[26, -1], [38, 1]]) { g.beginPath(); g.moveTo(x, 20); g.lineTo(x + s * 5, 23); g.lineTo(x, 28); g.closePath(); g.fill(); g.stroke(); }
  g.strokeStyle = 'rgba(160,90,20,.55)'; g.lineWidth = .6; for (let y = 36; y < 68; y += 5) { g.beginPath(); g.moveTo(16, y); g.lineTo(48, y); g.stroke(); } for (let x = 20; x < 48; x += 6) { g.beginPath(); g.moveTo(x, 34); g.lineTo(x, 68); g.stroke(); }
  g.fillStyle = '#ffd23a'; g.beginPath(); g.arc(32, 48, 5, 0, 7); g.fill(); g.fillStyle = '#111'; g.fillRect(29, 41, 6, 4); g.fillRect(27, 44, 10, 1);   // o Acerolito no peito
  g.fillStyle = '#121014'; g.fillRect(21, 0, 22, 14); g.fillRect(16, 13, 32, 3);   // cartola
  g.fillStyle = '#d0202c'; g.beginPath(); g.arc(32, 8, 2.2, 0, 7); g.fill(); g.strokeStyle = '#d0202c'; g.lineWidth = .8; for (const s of [-1, 1]) for (const dy of [-2, 0, 2]) { g.beginPath(); g.moveTo(32, 8); g.lineTo(32 + s * 5, 8 + dy); g.stroke(); }
}
export function canvasCerolitosMan() { const c = document.createElement('canvas'); c.width = CEROLITOS_W; c.height = CEROLITOS_H; desenhaCerolitosMan(c.getContext('2d')); return c; }
