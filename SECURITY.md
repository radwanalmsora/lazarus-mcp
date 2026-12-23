# Security
![Safety](assets/safety.svg)

- Building an unknown project **runs its code**. Jobs request read-only contents and receive no keys from Lazarus. Do not add secrets to a revival fork.
- A fork also contains the original project's workflows. Review them before enabling Actions.
- Logs and files can contain prompt-injection text. Review every patch before `apply_fix`.
- `suggest_fix` sends the chosen log and files to your AI provider.
- `apply_fix` cannot write under `.github/`, but a patch to build scripts still runs on the runner.

Report vulnerabilities privately to retwan.tech@gmail.com.
