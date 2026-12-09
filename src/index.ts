const OPENAI_BASE_URL = (process.env.LLMFORK_BASE_URL ?? 'https://api.llmfork.com/v1').replace(/\/+$/, '');
const API_KEY = process.env.LLMFORK_API_KEY ?? 'sk-lfrk-v1-YOUR_KEY';

export interface ChatMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export interface GlassBoxTelemetry {
  /** Observed cache-read fraction (0.00-1.00), cumulative in RAM on SSE and per-request on non-SSE. */
  cacheRatio: string | null;
  /** Commercial upstream pool class reported by the gateway (does not prove model identity or prevent billing). */
  upstreamClass: string | null;
  /** Cumulative microdollars saved by the 60s Loop Breaker on this request/session. */
  loopSavedUusd: string | null;
  /** Conditional canonical model header emitted on opt-in routing such as llmfork/budget-guard. */
  resolvedModel: string | null;
}

export interface ChatCompletionResult extends GlassBoxTelemetry {
  id: string;
  model: string;
  replyText: string;
}

export interface DryRunPingResult {
  model: string;
  mode: string | null;
  costUusd: string | null;
  settlementStatus: string | null;
}

export interface WhatsAppAgentTurnParams {
  messages: ChatMessage[];
  model?: string;
  /** Optional ZDR-safe workflow label (e.g. "n8n-whatsapp-support"). Never pass phone numbers or PII. */
  tag?: string;
  /** Optional ZDR-safe opaque session identifier (e.g. hashed thread ID). Never pass PII. */
  sessionId?: string;
}

function extractGlassBoxTelemetry(headers: Headers): GlassBoxTelemetry {
  return {
    cacheRatio: headers.get('x-llmfork-cache-ratio'),
    upstreamClass: headers.get('x-llmfork-upstream-class'),
    loopSavedUusd: headers.get('x-llmfork-loop-saved-uusd'),
    resolvedModel: headers.get('x-llmfork-resolved-model'),
  };
}

export async function transcribeWhatsAppAudio(
  audioBytes: Uint8Array,
  fileName = 'voice-note.ogg',
): Promise<string> {
  const form = new FormData();
  const blob = new Blob([Uint8Array.from(audioBytes)], { type: 'audio/ogg' });
  form.append('file', blob, fileName);
  form.append('model', 'openai/whisper-1');

  const res = await fetch(`${OPENAI_BASE_URL}/audio/transcriptions`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${API_KEY}`,
    },
    body: form,
  });

  if (!res.ok) {
    throw new Error(`Transcription failed with HTTP ${res.status}: ${await res.text()}`);
  }

  const data = (await res.json()) as { text?: string };
  return data.text ?? '';
}

export async function createCatalogEmbedding(input: string): Promise<number[]> {
  const res = await fetch(`${OPENAI_BASE_URL}/embeddings`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: 'openai/text-embedding-3-small',
      input,
    }),
  });

  if (!res.ok) {
    throw new Error(`Embeddings request failed with HTTP ${res.status}: ${await res.text()}`);
  }

  const data = (await res.json()) as {
    data?: Array<{ embedding?: number[] }>;
  };
  return data.data?.[0]?.embedding ?? [];
}

/**
 * Verifies LLMFork auth, TLS, and Glass-Box dry-run headers at $0.00 balance using llmfork/ping.
 */
export async function verifyDryRunPing(): Promise<DryRunPingResult> {
  const model = 'llmfork/ping';
  const res = await fetch(`${OPENAI_BASE_URL}/chat/completions`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model,
      stream: false,
      messages: [{ role: 'user', content: 'WhatsApp agent connectivity check' }],
    }),
  });

  if (!res.ok) {
    throw new Error(`Ping check failed with HTTP ${res.status}: ${await res.text()}`);
  }

  return {
    model,
    mode: res.headers.get('x-llmfork-mode'),
    costUusd: res.headers.get('x-llmfork-cost-uusd'),
    settlementStatus: res.headers.get('x-llmfork-settlement-status'),
  };
}

export async function runWhatsAppAgentTurn(
  params: WhatsAppAgentTurnParams,
): Promise<ChatCompletionResult> {
  const model = params.model ?? 'anthropic/claude-sonnet-5.5';
  const headers: Record<string, string> = {
    Authorization: `Bearer ${API_KEY}`,
    'Content-Type': 'application/json',
  };

  if (params.tag && params.tag.trim().length > 0) {
    headers['X-LLMFork-Tag'] = params.tag.trim();
  }
  if (params.sessionId && params.sessionId.trim().length > 0) {
    headers['X-LLMFork-Session-Id'] = params.sessionId.trim();
  }

  const res = await fetch(`${OPENAI_BASE_URL}/chat/completions`, {
    method: 'POST',
    headers,
    body: JSON.stringify({
      model,
      stream: false,
      messages: params.messages,
    }),
  });

  if (!res.ok) {
    throw new Error(`Chat completion failed with HTTP ${res.status}: ${await res.text()}`);
  }

  const data = (await res.json()) as {
    id?: string;
    model?: string;
    choices?: Array<{ message?: { content?: string } }>;
  };

  return {
    id: data.id ?? '',
    model: data.model ?? model,
    replyText: data.choices?.[0]?.message?.content ?? '',
    ...extractGlassBoxTelemetry(res.headers),
  };
}

async function main(): Promise<void> {
  if (!process.env.LLMFORK_API_KEY) {
    process.stdout.write(
      'Set LLMFORK_API_KEY=sk-lfrk-v1-YOUR_KEY to run live requests (verifyDryRunPing works at $0.00 balance).\n',
    );
    return;
  }

  const ping = await verifyDryRunPing();
  process.stdout.write(
    `Ping OK: model=${ping.model} mode=${ping.mode ?? 'none'} costUusd=${ping.costUusd ?? 'none'} settlement=${ping.settlementStatus ?? 'none'}\n`,
  );

  const turn = await runWhatsAppAgentTurn({
    model: 'llmfork/ping',
    tag: 'n8n-whatsapp-starter',
    sessionId: 'smoke-session-01',
    messages: [
      {
        role: 'system',
        content: 'Keep static system instructions deterministic for Dual-Protocol RAM Auto-Cache.',
      },
      { role: 'user', content: 'WhatsApp agent connectivity check' },
    ],
  });

  process.stdout.write(
    `Turn OK: model=${turn.model} cacheRatio=${turn.cacheRatio ?? 'none'} upstreamClass=${turn.upstreamClass ?? 'none'} loopSavedUusd=${turn.loopSavedUusd ?? 'none'} resolvedModel=${turn.resolvedModel ?? 'none'}\n`,
  );
}

if (import.meta.url === `file://${process.argv[1]}`) {
  void main();
}
