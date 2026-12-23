# Architecture
![Architecture](../assets/architecture.svg)

| File | Role |
|---|---|
| `src/index.js` | MCP JSON-RPC over stdio |
| `src/tools.js` | Tool definitions and safety checks |
| `src/github.js` | GitHub REST client |
| `src/ecosystems.js` | Detection, era versions, workflow templates |
| `src/llm.js` | Bring-your-own-key model calls |

**Time travel** picks an approximate runtime from the year of the last push. It is a heuristic: override it with `version`. It does not pin dependencies to that date.
