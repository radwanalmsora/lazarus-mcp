# Tool reference
| Tool | Arguments (`*` required) |
|---|---|
| `diagnose_repo` | `repo*` |
| `start_revival` | `repo*`, `ecosystem`, `version`, `os` |
| `check_build` | `fork*` |
| `read_file` | `fork*`, `path*` |
| `suggest_fix` | `fork*`, `log*`, `files*` (up to 8) |
| `apply_fix` | `fork*`, `message*`, `files*` (`path`, `content`; up to 20) |
| `certify_revival` | `fork*` |

## Typical session
`diagnose_repo` → `start_revival` → `check_build` → `read_file` / `suggest_fix` → review → `apply_fix` → `check_build` → `certify_revival`
