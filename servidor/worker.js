// CLUBEX · servidor de salas (Cloudflare Worker + Durable Object). Plano GRÁTIS.
// Ele só entrega mensagens: cada jogador conecta por WebSocket com o seu id e manda { to, ... }; o servidor repassa pro id certo.
// Quem manda a partida continua sendo o anfitrião (no navegador dele). O servidor não guarda nada em disco.
export class Hub {
  constructor() { this.socks = new Map(); this.links = new Map(); }
  async fetch(req) {
    if (req.headers.get('Upgrade') !== 'websocket') return new Response('Clubex hub ok · ' + this.socks.size + ' conectados', { headers: { 'access-control-allow-origin': '*' } });
    const id = (new URL(req.url).searchParams.get('id') || '').replace(/[^A-Za-z0-9_-]/g, '').slice(0, 40);
    if (!id) return new Response('falta id', { status: 400 });
    const [cli, srv] = Object.values(new WebSocketPair());
    srv.accept();
    const velho = this.socks.get(id); if (velho) { try { velho.close(4000, 'outra aba') } catch (e) {} }
    this.socks.set(id, srv);
    srv.send(JSON.stringify({ k: 'hello', n: this.socks.size }));
    srv.addEventListener('message', ev => {
      if (typeof ev.data !== 'string' || ev.data.length > 20000) return;
      let m; try { m = JSON.parse(ev.data); } catch (e) { return; }
      if (m.k === 'ping') { srv.send('{"k":"pong"}'); return; }
      const to = String(m.to || ''); const dest = this.socks.get(to);
      if (!dest) { if (m.k === 'conn') srv.send(JSON.stringify({ k: 'nopeer', from: to, cid: m.cid })); return; }
      m.from = id;
      try { dest.send(JSON.stringify(m)); } catch (e) { return; }
      (this.links.get(id) || this.links.set(id, new Set()).get(id)).add(to);
      (this.links.get(to) || this.links.set(to, new Set()).get(to)).add(id);
    });
    const sai = () => {
      if (this.socks.get(id) !== srv) return;
      this.socks.delete(id);
      for (const o of this.links.get(id) || []) { const d = this.socks.get(o); if (d) try { d.send(JSON.stringify({ k: 'gone', from: id })); } catch (e) {} const l = this.links.get(o); if (l) l.delete(id); }
      this.links.delete(id);
    };
    srv.addEventListener('close', sai); srv.addEventListener('error', sai);
    return new Response(null, { status: 101, webSocket: cli });
  }
}
export default {
  async fetch(req, env) { return env.HUB.get(env.HUB.idFromName('clubex')).fetch(req); },
};
