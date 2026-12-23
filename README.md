# VS Code Portable + OmniAI (134+ IAs Grátis em Rodízio Automático)

Ambiente **VS Code Portable** em Português (Brasil) com **9Router embutido**, sincronização automática de **134+ modelos gratuitos** de 7 provedores e **rodízio automático (round-robin)** para nunca ficar sem tokens.

## Screenshots

### VS Code Portable + OmniAI Auto (Continue)
![VS Code Portable com OmniAI](docs/screenshots/vscode-omniai-chat.jpg)

### Abertura Limpa + Barra de Status em Tempo Real (`🟢 OmniAI 100% | ⚡ 134 IAs`)
![VS Code Abertura Limpa](docs/screenshots/vscode-clean-start.png)

### Combo `gratis` com Sincronização Automática
![Combo Gratis](docs/screenshots/combo-gratis.png)

### Painel de Controle Embutido (9Router)
![Dashboard 9Router](docs/screenshots/9router-dashboard.jpg)

---

## Recursos

- **7 Provedores Grátis Integrados:**
  - **NVIDIA Build (NIM)** — sincronização ao vivo de modelos
  - **OpenRouter Free** — filtro automático apenas `:free` / preço `0`
  - **AIHubMix Free** — 45+ modelos `-free` sincronizados ao vivo
  - **FreeAI** — `auto/coding:free` + novos modelos ao vivo
  - **Groq**, **Cerebras** e **Google Gemini** — sincronização ao vivo ao conectar a chave
- **Rodízio Automático (Round-Robin) + Fallback:** cada requisição alterna automaticamente entre as IAs disponíveis no combo `gratis` (e pula para a próxima em caso de limite/erro).
- **VS Code 100% Portable (PT-BR):** salva extensões, configurações e **última sessão** automaticamente, com launcher `.exe` nativo sem janela de terminal.
- **Extensão OmniAI Status Bar:** bolinhas coloridas (`🟢` / `🟡` / `🔴`), `%` em tempo real e card detalhado ao passar o mouse.

## Estrutura do Repositório

- `omniai-status-bar/` — Extensão nativa de barra de status em tempo real para o VS Code.
- `9router-custom/` — Customizações do 9Router (provedores FreeAI/AIHubMix/NVIDIA, auto-sync do combo `gratis`, rodízio round-robin, bandeiras SVG e endpoint `/api/public-status`).
- `portable-config/` — Configurações do VS Code Portable (`settings.json`, `argv.json`, `config.yaml` do Continue).
- `docs/screenshots/` — Capturas de tela do projeto em funcionamento.
