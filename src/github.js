// Minimal GitHub REST client (no dependencies).
export function parseRepo(input) {
  const m = String(input ?? '').trim()
    .replace(/^https?:\/\/github\.com\//i, '').replace(/\/+$/, '').replace(/\.git$/, '')
    .match(/^([A-Za-z0-9-]+)\/([A-Za-z0-9_.-]+)$/);
  if (!m || m[2] === '.' || m[2] === '..') throw new Error('Expected "owner/name" or a github.com repository URL');
  return { owner: m[1], repo: m[2], full: `${m[1]}/${m[2]}` };
}

export function client({ token = process.env.GITHUB_TOKEN, base = process.env.LAZARUS_GITHUB_API || 'https://api.github.com' } = {}) {
  async function request(method, path, body, { raw = false } = {}) {
    const res = await fetch(base + path, {
      method,
      headers: {
        accept: 'application/vnd.github+json',
        'user-agent': 'lazarus-mcp',
        ...(token ? { authorization: `Bearer ${token}` } : {}),
        ...(body ? { 'content-type': 'application/json' } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
      signal: AbortSignal.timeout(30000),
    });
    const text = await res.text();
    if (!res.ok) {
      const err = new Error(`GitHub ${method} ${path} -> ${res.status}: ${text.slice(0, 300)}`);
      err.status = res.status;
      throw err;
    }
    if (raw) return text;
    return text ? JSON.parse(text) : {};
  }
  return {
    hasToken: Boolean(token),
    get: (p, o) => request('GET', p, undefined, o),
    post: (p, b) => request('POST', p, b),
    put: (p, b) => request('PUT', p, b),
    patch: (p, b) => request('PATCH', p, b),
  };
}
