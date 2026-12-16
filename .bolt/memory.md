# Project memory

## Product intent & audience

- Replicar o painel do bot de trading "Elliot Bot v4" (referência dos vídeos) para Pocket Option (opções binárias, OTC), como painel desktop vertical compacto que fica ao lado do navegador da corretora.
- Motor de execução observado: velas S5, expiração 5s, cooldown de 5–10s entre entradas (intervalos reais observados: 8s–31s), sync com relógio do servidor (ts % 5 === 0).
- Gerenciamento de valor: modo Compound / Soros All-In — stake = min(floor(saldo × %), $20.000) (teto por ordem da Pocket Option); dobra ~a cada vitória até o teto, depois repete $20.000 fixo. Bot respeita saldo disponível mesmo se o operador digitar valor maior.
- Operação apenas como simulação visual; nenhuma ordem real é enviada.

## Brand personality & voice

- Fintech/trading profissional, "Dark Cyber" denso e técnico; visual idêntico ao dos vídeos, não genérico.
- Respostas em português (usuário escreve em PT com muitos typos).

## Visual design & UX direction

- Janela: ~400–430px × 860–900px, barra de título escura (#0b0d12) com logo "Elliot Bot v4" + controles de janela (_, □, ×).
- Cores: body #0f1218; cards #171b24 com borda 1px #252b38, radius 10px; inputs #10131a borda #2a3140 radius 6px; destaque amarelo/ouro #eab308/#facc15; verde neon #22c55e/#4ade80 (start/win/online); vermelho/laranja #ef4444/#f97316 (stop/loss); texto #f3f4f6; labels #9ca3af (10–11px, uppercase, letter-spacing 0.06em).
- Hierarquia: header com logo neon glitch (rosa #ec4899 + ciano #06b6d4) + relógio HH:MM:SS tabular-nums; bloco conexão (input SSID monoespaçado, toggle Demo/Real segmentado, dropdown ativo com badge payout 92%); parâmetros (pills de expiração 5s/15s/30s/1m com 5s dourado; input valor com modo Auto Compound; seletor de estratégia Trend S5/Reversal/MHI/AI Auto); toggles switch (Martingale, Auto Compound/Soros, Stop Win verde, Stop Loss vermelho); botão START/STOP full-width 40px radius 8px; terminal de logs monospace 11px formato `[HH:MM:SS] ATIVO | PUT | 5s | $valor | WIN +$x`; footer com bolinha verde pulsante "Online", Wins/Losses/Winrate, saldo em tempo real em verde.
- Stack: Vite + React, Tailwind, Lucide icons, alias `@/` (ver `.bolt/prompt`).

## Decisions, constraints & rationale

- Painel "Runner Bot Pocket Option" implementado e validado (build/lint sem erros): dark cyber, logo neon, relógio S5, expiração, intervalo entre entradas, Demo/Real, Compound/Martingale, console, saldo, wins, conexão, Start/Stop, pausa, reset; lint inicial apontou controles de risco não usados — resolvido ligando-os à UI.
- Toggles de risco conectados à interface em vez de removidos.
- Credenciais (SSID/sessão) só via input seguro do usuário; nunca hardcodar tokens, mesmo de demo.

## Open questions & assumptions

- Integração real com a Pocket Option (API/websocket) ainda não definida — atualmente tudo é simulação.
- Definir: estratégia de sinal real (indicadores?), percentual padrão do compound, comportamento de Martingale em loss, payout variável (90–92%).
- Assumpção: painel é UI/simulação até o usuário pedir execução real.