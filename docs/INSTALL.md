# Installation
1. Install Node.js 20 or later.
2. Unzip or clone the project and run `npm test`.
3. Create a GitHub **classic** token with the `public_repo` and `workflow` scopes, with a short expiry.
4. Add the server to your MCP host:

```json
{
  "mcpServers": {
    "lazarus": {
      "command": "node",
      "args": ["/absolute/path/to/lazarus-mcp/src/index.js"],
      "env": {
        "GITHUB_TOKEN": "your_github_token",
        "ANTHROPIC_API_KEY": "optional"
      }
    }
  }
}
```

VS Code uses a `servers` key with `"type": "stdio"` in `.vscode/mcp.json`; the command, args and env are the same. Never commit a file that contains your token.

If GitHub does not allow Actions to be enabled by API, open the **Actions** tab of your fork and enable it once.
