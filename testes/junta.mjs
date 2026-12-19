// junta várias fotos de testes/saida numa só: node junta.mjs saida.png a b c d
import { chromium } from 'playwright-core'; import fs from 'node:fs'; import { SAIDA } from './apoio.mjs';
const [out, ...n] = process.argv.slice(2), b = await chromium.launch({ channel: 'chrome', headless: true }), p = await b.newPage({ viewport: { width: 1400, height: 400 * Math.ceil(n.length / 2) } });
await p.setContent(`<body style="margin:0;display:grid;grid-template-columns:1fr 1fr;background:#000">${n.map(x => `<img style="width:700px;height:400px;object-fit:contain" src="data:image/png;base64,${fs.readFileSync(`${SAIDA}/${x}.png`).toString('base64')}">`).join('')}`);
await p.screenshot({ path: `${SAIDA}/${out}.png` }); await b.close();
