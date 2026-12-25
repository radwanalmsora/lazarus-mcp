<p align="center"><img src="assets/banner.svg" alt="Lazarus" width="100%"></p>

[![Lazarus MCP server](https://mcprush.com/badge/lazarus-mcp/card.svg)](https://mcprush.com/to/lazarus-mcp?ref=badge)

# Lazarus MCP

**Great projects die quietly. Lazarus brings them back.**

Lazarus is a Model Context Protocol (MCP) server. Give your AI assistant an abandoned GitHub repository and it diagnoses the failure, forks it, builds it with the runtime of its era, helps repair it, and certifies the result once the build is green.

> Status: **v1.0.0 (first release).** The server logic is tested against a simulated GitHub. Run it on a few real repositories before relying on it.

## How it works

<p align="center"><img src="assets/revival-flow.svg" alt="Diagnose, time travel, build, repair, certify" width="420"></p>

## Supported ecosystems

<p align="center"><img src="assets/languages/node.svg" width="130" alt="Node.js"> <img src="assets/languages/python.svg" width="130" alt="Python"> <img src="assets/languages/go.svg" width="130" alt="Go"> <img src="assets/languages/rust.svg" width="130" alt="Rust"> <img src="assets/languages/java.svg" width="130" alt="Java"> <img src="assets/languages/dotnet.svg" width="130" alt=".NET"> <img src="assets/languages/cpp.svg" width="130" alt="C++"></p>

Detection looks at the repository root. See [Languages](docs/LANGUAGES.md).

## Quick start

Requirements: Node.js 20+ and a GitHub token. There are no dependencies to install.

```bash
git clone https://github.com/radwanalmsora/lazarus-mcp.git
cd lazarus-mcp && npm test
```

Add to your MCP host configuration:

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

Then ask: *"Use Lazarus to diagnose owner/repo and revive it."*

## MCP tools

| Tool | Purpose | Writes? |
|---|---|---|
| `diagnose_repo` | Autopsy: age, license, ecosystem, causes | No |
| `start_revival` | Fork, create branch, add build workflow | Your fork |
| `check_build` | Build status and failure log | No |
| `read_file` | Read a file from the revival branch | No |
| `suggest_fix` | Ask your own model for a patch | No |
| `apply_fix` | Commit a reviewed patch | Your fork |
| `certify_revival` | `REVIVAL.md` and badge after a green build | Your fork |

## Architecture

<img src="assets/architecture.svg" alt="Architecture" width="100%">

<img src="assets/safety.svg" alt="Safety boundaries" width="100%">

## Documentation

[Installation](docs/INSTALL.md) · [Configuration](docs/CONFIGURATION.md) · [Tools](docs/TOOLS.md) · [Architecture](docs/ARCHITECTURE.md) · [Languages](docs/LANGUAGES.md) · [Packages](docs/PACKAGES.md) · [Publishing](docs/PUBLISHING.md) · [FAQ](docs/FAQ.md) · [Roadmap](docs/ROADMAP.md) · [Security](SECURITY.md) · [Disclaimer](DISCLAIMER.md) · [Contributing](CONTRIBUTING.md) · [Changelog](CHANGELOG.md)

## Contact us

**Radwan Almsora** · [retwan.tech@gmail.com](mailto:retwan.tech@gmail.com)

Bugs and ideas: open a GitHub issue. Security reports: see [SECURITY.md](SECURITY.md).

## Disclaimer

Lazarus is provided "as is", without warranty. Not every project can be revived, and a green build does not prove that software is safe or correct. Respect each project's license. Read the full [disclaimer](DISCLAIMER.md).

## License

[MIT](LICENSE) © 2026 Radwan Almsora. Revived projects keep their own licenses.
