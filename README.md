# n8n + Evolution API WhatsApp AI Agent (`LLMFork` TypeScript Starter)

> **LLMFork — B2B DevOps & Cost-Control Platform for AI Agents**

- Agent Hub: [EN](https://llmfork.com/agents/n8n) · [PT-BR](https://llmfork.com/pt-br/agents/n8n) · [ES (LATAM)](https://llmfork.com/es/agents/n8n) · [ZH (中文)](https://llmfork.com/zh/agents/n8n)
- Interactive Savings Calculator: [EN](https://llmfork.com/#calculator) · [PT-BR](https://llmfork.com/pt-br/#calculator) · [ES (LATAM)](https://llmfork.com/es/#calculator) · [ZH (中文)](https://llmfork.com/zh/#calculator)

---

## EN — Dual-Protocol Auto-Cache, Whisper & RAG on One Key

This TypeScript-first starter kit pairs an importable `n8n` workflow (`workflow.json`) with a typed Node.js 22 client (`src/index.ts`) wired to `https://api.llmfork.com/v1`:

- **Voice Notes (`POST /v1/audio/transcriptions`):** Transcribes incoming WhatsApp `audioMessage` payloads with `openai/whisper-1`.
- **Catalog & FAQ RAG (`POST /v1/embeddings`):** Generates embeddings via `openai/text-embedding-3-small` under the same `sk-lfrk-v1-...` key.
- **Dual-Protocol RAM `Auto-Cache` on `/v1/chat/completions` (`n8n`, `Dify`, `Evolution API`):** Standard OpenAI-compatible nodes calling `anthropic/*` models trigger volatile RAM `Auto-Cache` (`ttl: "5m"`, `1.25x` write on repeat #2 within 5 minutes). Breakpoints target repeated `system`/`developer` content blocks **without mutating `tools` JSON schemas**, cutting repeated prompt input cost up to **~88%–97.5%** (`~50–80%` total `n8n` workflow bill reduction depending on output share).
- **2026 Cache-Read & Context Cliff Reference:**
  - `0.025x`: `anthropic/claude-fable-5.2` (linear up to `1M`)
  - `0.05x`: `anthropic/claude-opus-5.5`, `anthropic/claude-sonnet-5.5` (linear up to `1M`), and `openai/gpt-6.2` / `openai/gpt-6.1` (`> 272K` cliff)
  - `0.0606x`: `deepseek/deepseek-v4-pro` (`$0` cache write)
  - `0.10x`: `anthropic/claude-haiku-5.5` (`<= 100K`; `5.00x` threshold `> 100K`), `anthropic/claude-haiku-4.5`, and `anthropic/claude-sonnet-4.6` (`> 200K` cliff)
  - `0.25x`: `x-ai/grok-4.7` (`> 200K` cliff)
- **Glass-Box Response Telemetry & Strict Model Integrity:**
  - **Common response headers:** `X-LLMFork-Cache-Ratio` (observed cache-read share `0.00–1.00`, cumulative in RAM on SSE and per-request on non-SSE, letting you audit real cache hits against silent `1.00x` billing), `X-LLMFork-Upstream-Class` (commercial upstream pool class — reports pool tier only; it does not prove model identity or prevent billing), and `X-LLMFork-Loop-Saved-Uusd` (60s Loop Breaker savings).
  - **Model integrity:** Strict canonical model matching (`ZERO silent downgrades`) + conditional `X-LLMFork-Resolved-Model` (emitted on opt-in routing such as `llmfork/budget-guard`).
  - **Zero-cost `llmfork/ping` (`$0.00`):** `verifyDryRunPing()` checks connectivity and auth at `$0.00` balance, returning `X-LLMFork-Mode: dry_run`, `X-LLMFork-Cost-Uusd: 0`, and `X-LLMFork-Settlement-Status: PING_FREE`.
  - **ZDR-safe attribution:** Pass optional opaque `X-LLMFork-Tag` and `X-LLMFork-Session-Id` headers (`tag` / `sessionId` in `runWhatsAppAgentTurn`) — never put phone numbers or customer PII in headers.
  - **Task Budget Passes (`62` Models / `17` Labs):** Scope automation keys with `maxSpendUusd` caps so misbehaving workflows stop cleanly at `HTTP 402` (`key_spend_cap_exceeded`), then use **In-Place Extend** to top up without changing `n8n` credentials or losing your cached `system` prefix.
- **Live npm Packages (Turnkey Install & Ephemeral CLI):**
  - **Community node (`n8n-nodes-llmfork@0.1.0`):** In `n8n`, go to `Settings -> Community Nodes -> Install -> n8n-nodes-llmfork` as the turnkey option alongside `workflow.json` (zero runtime dependencies, `BigInt` microdollar telemetry, Whisper, Embeddings, Chat Completions, and `Auto-Cache` TTL policy).
  - **Ephemeral CLI (`llmfork-run@0.1.0`):** Run `npx llmfork-run@0.1.0 --cap 1.00 -- claude` for terminal or CI smoke checks (process-bound ephemeral pass, 0 bytes written to disk, auto-revoked on exit/`SIGINT`/`SIGTERM`).

### Quickstart (EN)

```bash
cp .env.example .env
export LLMFORK_API_KEY="sk-lfrk-v1-YOUR_KEY"
npm install
npm run typecheck
npm start
```

Import `workflow.json` into `n8n`, keep the static system prompt prefix deterministic (`>= 1,024` tokens) ahead of dynamic user messages, and configure `LLMFORK_API_KEY`, `EVOLUTION_API_URL`, `EVOLUTION_INSTANCE`, and `EVOLUTION_API_KEY`.

Funding (EN): Top up with `USDC`/`USDT` across 7 networks (**Arbitrum One, Base, Polygon, BNB Smart Chain, TON, Tron TRC-20, Ethereum ERC-20**) at live per-network minimums and processing rates shown in Console. See [llmfork.com/pay](https://llmfork.com/pay).

---

## PT-BR — Auto-Cache nos Dois Protocolos, Whisper e RAG sem IOF

Este starter kit TypeScript-first combina um fluxo pronto para importar no `n8n` (`workflow.json`) com um cliente tipado em Node.js 22 (`src/index.ts`) apontando para `https://api.llmfork.com/v1`:

- **Áudios do WhatsApp (`POST /v1/audio/transcriptions`):** Transcreve notas de voz via `openai/whisper-1`.
- **RAG de Catálogos (`POST /v1/embeddings`):** Gera embeddings via `openai/text-embedding-3-small` na mesma chave `sk-lfrk-v1-...`, evitando múltiplos fornecedores no cartão.
- **`Auto-Cache` Dual-Protocol no `/v1/chat/completions` (`n8n`, `Dify`, `Evolution API`):** Mesmo usando nós padrão OpenAI no `n8n` com modelos `anthropic/*`, o gateway ativa o `Auto-Cache` em RAM volátil (`ttl: "5m"`, `1.25x` na repetição #2 em 5 minutos) marcando blocos `system`/`developer` **sem mutar schemas JSON de `tools`**. Economia de **até ~88%–97.5%** nos tokens de input repetidos (**~50–80%** na fatura total do fluxo `n8n`, variando conforme a proporção de saída).
- **Tarifas e Degraus 2026:**
  - `0.025x`: Claude Fable 5.2 (linear até `1M`)
  - `0.05x`: Opus 5.5, Sonnet 5.5 (lineares até `1M`) e GPT-6.2 / GPT-6.1 (degrau `> 272K`)
  - `0.0606x`: DeepSeek V4 Pro (escrita `$0`)
  - `0.10x`: Haiku 5.5 (`<= 100K`; `5.00x > 100K`), Haiku 4.5 e Sonnet 4.6 (degrau `> 200K`)
  - `0.25x`: Grok 4.7 (degrau `> 200K`)
- **Telemetria Glass-Box e Integridade de Modelo:**
  - **Headers comuns de resposta:** `X-LLMFork-Cache-Ratio` (fração observada de cache-read `0.00–1.00`, acumulada em RAM no SSE e por chamada no non-SSE, permitindo auditar o cache real contra cobrança oculta a `1.00x`), `X-LLMFork-Upstream-Class` (classe comercial do pool upstream — informa apenas a classe do pool e não comprova identidade do modelo nem impede cobrança) e `X-LLMFork-Loop-Saved-Uusd`.
  - **Integridade:** correspondência canônica estrita (`ZERO silent downgrades`) + header condicional `X-LLMFork-Resolved-Model` (ex.: em `llmfork/budget-guard`).
  - **Checagem gratuita `llmfork/ping` (`$0.00`):** `verifyDryRunPing()` retorna `X-LLMFork-Mode: dry_run`, `X-LLMFork-Cost-Uusd: 0` e `X-LLMFork-Settlement-Status: PING_FREE`.
  - **Headers opcionais ZDR-safe:** `X-LLMFork-Tag` e `X-LLMFork-Session-Id` aceitam apenas identificadores opacos de projeto/sessão (nunca envie telefone ou dados pessoais).
- **Economia no Brasil (`+11.92%` cartão + IOF + spread vs 7 redes cripto):** Cartões internacionais somam ~5.5% de taxa + `3.5%` de IOF + ~2.5% de spread cambial (`+11.92%`). Com `USDC`/`USDT` em 7 redes (**Arbitrum One, Base, Polygon, BNB Smart Chain, TON, Tron TRC-20 e Ethereum ERC-20**, com mínimos e taxas em tempo real no Console) você zera essa perda e ainda emite recibos PDF com CNPJ ([llmfork.com/pt-br/pay](https://llmfork.com/pt-br/pay)).
- **Pacotes npm publicados (`62` Modelos / `17` Labs):**
  - **Node comunitário (`n8n-nodes-llmfork@0.1.0`):** `Settings -> Community Nodes -> Install -> n8n-nodes-llmfork` como alternativa turnkey ao lado de `workflow.json` (zero dependências de runtime, telemetria `BigInt`, Whisper, Embeddings e Chat Completions).
  - **CLI efêmero (`llmfork-run@0.1.0`):** `npx llmfork-run@0.1.0 --cap 1.00 -- claude` para verificações de terminal ou CI sem gravar chaves em disco.

### Início Rápido (PT-BR)

```bash
cp .env.example .env
export LLMFORK_API_KEY="sk-lfrk-v1-YOUR_KEY"
npm install
npm run typecheck
npm start
```

Importe `workflow.json` no `n8n` (mantenha o prefixo `system` fixo e idêntico entre turnos) e configure `LLMFORK_API_KEY`, `EVOLUTION_API_URL`, `EVOLUTION_INSTANCE` e `EVOLUTION_API_KEY`. Simule seu custo em [llmfork.com/pt-br/#calculator](https://llmfork.com/pt-br/#calculator) e veja o guia completo em [llmfork.com/pt-br/agents/n8n](https://llmfork.com/pt-br/agents/n8n).

---

## ES — Agentes n8n + WhatsApp con Auto-Cache Dual para LATAM

Este starter kit TypeScript-first conecta un flujo importable de `n8n` (`workflow.json`) con un cliente tipado en Node.js 22 (`src/index.ts`) apuntando a `https://api.llmfork.com/v1`:

- **Notas de voz (`POST /v1/audio/transcriptions`):** Transcribe audios `audioMessage` de WhatsApp con `openai/whisper-1`.
- **RAG de catálogos (`POST /v1/embeddings`):** Genera embeddings con `openai/text-embedding-3-small` bajo la misma llave `sk-lfrk-v1-...`.
- **`Auto-Cache` Dual-Protocol en `/v1/chat/completions` (`n8n`, `Dify`, `Evolution API`):** Tus nodos OpenAI en `n8n` activan `Auto-Cache` en RAM volátil (`ttl: "5m"`, escritura `1.25x` desde la repetición #2 en 5 minutos) sobre bloques `system`/`developer` de `anthropic/*` **sin mutar los esquemas JSON de `tools`**, reduciendo el costo del input repetido hasta **~88%–97.5%** (**~50–80%** en la factura total de `n8n`).
- **Tarifas y umbrales 2026:**
  - `0.025x`: Claude Fable 5.2 (lineal hasta `1M`)
  - `0.05x`: Opus 5.5, Sonnet 5.5 (lineales hasta `1M`) y GPT-6.2 / GPT-6.1 (umbral `> 272K`)
  - `0.0606x`: DeepSeek V4 Pro (escritura `$0`)
  - `0.10x`: Haiku 5.5 (`<= 100K`; `5.00x > 100K`), Haiku 4.5 y Sonnet 4.6 (umbral `> 200K`)
  - `0.25x`: Grok 4.7 (umbral `> 200K`)
- **Telemetría Glass-Box e integridad de modelo:**
  - **Cabeceras comunes:** `X-LLMFork-Cache-Ratio` (proporción observada de lectura en caché `0.00–1.00`, acumulada en RAM en SSE y por solicitud en non-SSE, para auditar frente a cobros ocultos de `1.00x`), `X-LLMFork-Upstream-Class` (clase comercial del pool upstream — informa solo la clase del pool; no demuestra identidad del modelo ni bloquea cobros) y `X-LLMFork-Loop-Saved-Uusd`.
  - **Integridad de modelo:** coincidencia canónica estricta (`ZERO silent downgrades`) + cabecera condicional `X-LLMFork-Resolved-Model` (en rutas opt-in como `llmfork/budget-guard`).
  - **Prueba gratuita `llmfork/ping` (`$0.00`):** `verifyDryRunPing()` valida credenciales con saldo `$0.00` devolviendo `X-LLMFork-Mode: dry_run`, `X-LLMFork-Cost-Uusd: 0` y `X-LLMFork-Settlement-Status: PING_FREE`.
  - **Cabeceras ZDR-safe:** `X-LLMFork-Tag` y `X-LLMFork-Session-Id` permiten etiquetar flujos sin enviar teléfonos ni PII.
- **Recarga LATAM sin bloqueos de tarjetas:** Fondea con `USDC`/`USDT` por 7 redes (**Arbitrum One, Base, Polygon, BNB Smart Chain, TON, Tron TRC-20 y Ethereum ERC-20**, con mínimos y tarifas en vivo en Console) sin rechazos bancarios ni impuestos cambiarios ([llmfork.com/es/pay](https://llmfork.com/es/pay)).
- **Paquetes npm publicados (`62` Modelos / `17` Labs):**
  - **Nodo comunitario (`n8n-nodes-llmfork@0.1.0`):** `Settings -> Community Nodes -> Install -> n8n-nodes-llmfork` como opción directa junto a `workflow.json` (cero dependencias de runtime, telemetría `BigInt`, Whisper, Embeddings y Chat Completions).
  - **CLI efímero (`llmfork-run@0.1.0`):** `npx llmfork-run@0.1.0 --cap 1.00 -- claude` para pruebas de terminal o CI sin escribir credenciales en disco.

### Inicio Rápido (ES)

```bash
cp .env.example .env
export LLMFORK_API_KEY="sk-lfrk-v1-YOUR_KEY"
npm install
npm run typecheck
npm start
```

Importa `workflow.json` en `n8n`, mantén estable el prefijo `system` (`>= 1,024` tokens) y configura `LLMFORK_API_KEY`, `EVOLUTION_API_URL`, `EVOLUTION_INSTANCE` y `EVOLUTION_API_KEY`. Calcula tu ahorro en [llmfork.com/es/#calculator](https://llmfork.com/es/#calculator) y consulta [llmfork.com/es/agents/n8n](https://llmfork.com/es/agents/n8n).

---

## ZH (中文) — n8n 官方社区节点、临时 CLI 与 62 个模型统一接入

本 TypeScript 启动套件同时提供可导入的 `n8n` 工作流（`workflow.json`）与 Node.js 22 示例客户端（`src/index.ts`），统一连接 `https://api.llmfork.com/v1`（覆盖 `62` 个模型 / `17` 家实验室）：

- **官方社区节点（`n8n-nodes-llmfork@0.1.0`）：** 在 `n8n` 中进入 `Settings -> Community Nodes -> Install -> n8n-nodes-llmfork`，即可作为 `workflow.json` 之外的开箱即用方案（零运行时依赖、`BigInt` 微美元遥测、Whisper 语音转写、Embeddings 向量嵌入、Chat Completions 与可选 `Auto-Cache` TTL 策略）。
- **临时零落盘 CLI（`llmfork-run@0.1.0`）：** 在终端或 CI 中执行 `npx llmfork-run@0.1.0 --cap 1.00 -- claude`，签发绑定进程的临时子密钥（0 字节写入磁盘，进程退出或收到 `SIGINT`/`SIGTERM` 自动吊销）。
- **诚实的 `Auto-Cache` 计费说明：** 内存 `Auto-Cache`（仅标记重复的 `system`/`developer` 块，不改写 `tools` JSON schema）仅对**重复命中的提示词输入 token** 提供 `~88%–97.5%` 折扣（`0.025x–0.10x` 缓存读取）；未命中输入与输出 token 始终按标准 `1.00x` 计费。
- **结算与最低充值：** 支持通过 `USDT`/`USDC`/`TON` 等网络预充值，各网络最低充值额度与通道费率均以控制台实时显示为准。

完整接入指南请访问 [llmfork.com/zh/agents/n8n](https://llmfork.com/zh/agents/n8n)，缓存成本估算请访问 [llmfork.com/zh/#calculator](https://llmfork.com/zh/#calculator)。
