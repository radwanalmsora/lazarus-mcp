#!/usr/bin/env node
// MCP server over stdio (newline-delimited JSON-RPC 2.0). stdout is protocol only.
import { createInterface } from 'node:readline';
import { TOOLS, callTool } from './tools.js';

const send = msg => process.stdout.write(JSON.stringify({ jsonrpc: '2.0', ...msg }) + '\n');
const VERSIONS = ['2025-11-25', '2025-06-18', '2025-03-26', '2024-11-05'];

async function handle({ id, method, params }) {
  if (id === undefined) return; // notification
  if (method === 'initialize') return send({ id, result: {
    protocolVersion: VERSIONS.includes(params?.protocolVersion) ? params.protocolVersion : VERSIONS[0],
    capabilities: { tools: {} }, serverInfo: { name: 'lazarus-mcp', version: '1.0.0' } } });
  if (method === 'ping') return send({ id, result: {} });
  if (method === 'tools/list') return send({ id, result: { tools: TOOLS.map(({ run, ...t }) => t) } });
  if (method === 'tools/call') {
    try {
      const out = await callTool(params?.name, params?.arguments ?? {});
      return send({ id, result: { content: [{ type: 'text', text: JSON.stringify(out, null, 2) }] } });
    } catch (e) {
      return send({ id, result: { isError: true, content: [{ type: 'text', text: e.message }] } });
    }
  }
  send({ id, error: { code: -32601, message: `Method not found: ${method}` } });
}

createInterface({ input: process.stdin }).on('line', line => {
  if (!line.trim()) return;
  let msg;
  try { msg = JSON.parse(line); }
  catch { return send({ id: null, error: { code: -32700, message: 'Parse error' } }); }
  handle(msg).catch(e => console.error(e));
});
