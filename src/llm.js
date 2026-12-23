// Bring-your-own-key model call. Keys stay on the user's machine; never sent to GitHub.
export async function ask(system, prompt, env = process.env) {
  const post = async (url, headers, body) => {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'content-type': 'application/json', ...headers },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(120000),
    });
    if (!res.ok) throw new Error(`Model API ${res.status}: ${(await res.text()).slice(0, 300)}`);
    return res.json();
  };
  if (env.ANTHROPIC_API_KEY) {
    const data = await post('https://api.anthropic.com/v1/messages',
      { 'x-api-key': env.ANTHROPIC_API_KEY, 'anthropic-version': '2023-06-01' },
      { model: env.LAZARUS_MODEL || 'claude-sonnet-5-6', max_tokens: 16000, system,
        messages: [{ role: 'user', content: prompt }] });
    return data.content.filter(b => b.type === 'text').map(b => b.text).join('\n');
  }
  if (env.OPENAI_API_KEY) {
    if (!env.LAZARUS_MODEL) throw new Error('Set LAZARUS_MODEL when using OPENAI_API_KEY');
    const data = await post(`${env.OPENAI_BASE_URL || 'https://api.openai.com/v1'}/chat/completions`,
      { authorization: `Bearer ${env.OPENAI_API_KEY}` },
      { model: env.LAZARUS_MODEL, messages: [{ role: 'system', content: system }, { role: 'user', content: prompt }] });
    return data.choices[0].message.content;
  }
  throw new Error('No model key. Set ANTHROPIC_API_KEY or OPENAI_API_KEY, or let your MCP host write the fix and call apply_fix.');
}
