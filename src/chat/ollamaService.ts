const OLLAMA_ENDPOINT = '/api/chat';
const MODEL = 'qwen3.5:4b';
const TIMEOUT_MS = 60_000;

export async function queryOllama(
  userMessage: string,
  systemPrompt: string,
): Promise<string> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);

  try {
    const res = await fetch(OLLAMA_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: controller.signal,
      body: JSON.stringify({
        model: MODEL,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userMessage },
        ],
        stream: false,
        options: { temperature: 0.1 },
      }),
    });

    if (!res.ok) {
      throw new Error(`Ollama returned ${res.status}: ${res.statusText}`);
    }

    const json = await res.json();
    let content: string = json.message?.content ?? '';

    // Strip <think>...</think> blocks that qwen3 produces by default
    content = content.replace(/^<think>[\s\S]*?<\/think>\s*/i, '');

    return content.trim();
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw new Error('Request timed out. The model may be loading — try again.');
    }
    throw err;
  } finally {
    clearTimeout(timer);
  }
}
