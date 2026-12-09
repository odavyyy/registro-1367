# Servidor de salas do Clubex (Cloudflare, plano grátis)

Por que: o jogo ligava os jogadores direto (WebRTC), e isso falha em várias redes (celular, escola, Wi-Fi com bloqueio). Com este servidorzinho, todo mundo conversa **pelo servidor**, então funciona em qualquer rede. O servidor só repassa mensagens; ele não guarda nada.

Custo: **R$ 0**. O plano grátis do Cloudflare Workers + Durable Objects dá para uma turma de amigos jogando (100 mil requisições por dia; cada 20 mensagens do jogo contam 1).

## Jeito mais fácil (só no navegador, sem instalar nada)
1. Entre em https://dash.cloudflare.com (crie a conta grátis, se precisar).
2. **Workers & Pages → Create → Import a repository** → escolha `odavyyy/registro-1367`.
3. Em **Root directory** coloque `servidor`. Deixe o resto como está e clique **Save and Deploy**.
4. Quando terminar, copie o endereço (algo como `https://clubex-hub.SEU-NOME.workers.dev`).
5. Troque `https` por `wss` e cole em `download/hub.js`:
   `export const HUB_URL = 'wss://clubex-hub.SEU-NOME.workers.dev';`
   (ou me mande o endereço que eu coloco e subo).

## Jeito pelo terminal
```
cd servidor
npx wrangler login
npx wrangler deploy
```

## Testar sem editar nada
Abra o jogo com `?hub=wss://clubex-hub.SEU-NOME.workers.dev` no final do endereço. No mural do Clubex deve aparecer "🟢 Servidor online".
