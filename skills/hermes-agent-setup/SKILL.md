---
name: hermes-agent-setup
description: "Configure NousResearch/hermes-agent v12+ ~/.hermes/config.yaml using canonical top-level providers: dict (anthropic_messages without /v1 and codex_responses with /v1), explicit supports_vision: true, and zero max_tokens startup warnings. Triggers on \"hermes agent custom provider\", \"hermes config.yaml\", \"hermes providers\", or \"hermes vision\"."
license: MIT
compatibility: Node.js 20+ (zero external dependencies)
allowed-tools: Bash(brioi *) Bash(node *) Bash(curl *)
metadata:
  author: brioi
  homepage: https://brioi.com/en/
  synced: "2026-12-18"
---

# Hermes Agent v12+ + Brioi Setup

Source-verified `~/.hermes/config.yaml` setup aligned with `hermes_cli/config_providers.py`:

- Uses canonical v12+ top-level `providers:` dictionary (switch live with `/model custom:brioi:claude-sonnet-5-5`).
- Omits `/v1` on `anthropic_messages`; includes `/v1` on `codex_responses` / `chat_completions`.
- Omits per-model `max_tokens` (avoids Hermes startup warnings) and explicitly enables `supports_vision: true`.

- Interactive generator + 1-click CC Switch import: [Hermes Agent Integration on Brioi](https://brioi.com/en/integrations/hermes-agent/?utm_source=skills.sh&utm_medium=skill&utm_campaign=hermes-agent-setup&utm_content=int)

```bash
export BRIOI_API_KEY="sk-your-brioi-key"
node brioi.mjs wire hermes --apply
```
