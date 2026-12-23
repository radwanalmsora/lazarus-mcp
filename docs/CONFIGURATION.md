# Configuration
| Variable | Required | Description |
|---|---|---|
| `GITHUB_TOKEN` | For writes | Forks, commits, build logs. Also raises API rate limits |
| `ANTHROPIC_API_KEY` | No | Used by `suggest_fix` |
| `OPENAI_API_KEY` | No | Alternative provider |
| `OPENAI_BASE_URL` | No | OpenAI-compatible endpoint |
| `LAZARUS_MODEL` | With OpenAI | Model name. Anthropic default: `claude-sonnet-5-6` |

Without a model key, your MCP host's own model can read the log and call `apply_fix`.
