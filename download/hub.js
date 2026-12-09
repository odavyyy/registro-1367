// CLUBEX · endereço do servidor de salas (Cloudflare Worker, plano grátis). Veja a pasta servidor/ do repositório.
// Vazio = sem servidor: o jogo tenta ligar os jogadores direto (WebRTC/PeerJS), que falha em várias redes.
// Dá pra testar sem editar: ?hub=wss://seu-worker.workers.dev
export const HUB_URL = 'wss://clubex-hub.snowyou-pm.workers.dev';
