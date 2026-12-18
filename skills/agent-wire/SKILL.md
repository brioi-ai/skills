---
name: agent-wire
description: "Safely configure and diagnose Claude Code, Codex CLI, OpenCode, Hermes Agent (v12+), Freefall, DeskDive, OpenClaw, and CC Switch deeplinks against Brioi without overwriting existing providers. Catches /v1 path traps, CWD_CONFIG_UNTRUSTED, Hermes max_tokens/supports_vision, DeskDive aggregate 404, and verifies prompt caching. Triggers on \"wire brioi\", \"setup opencode\", \"setup hermes\", \"setup freefall\", \"setup deskdive\", \"cc switch deeplink\", or \"fix api 404\"."
license: MIT
compatibility: Node.js 20+ (zero external dependencies)
allowed-tools: Bash(brioi *) Bash(node *) Bash(curl *)
metadata:
  author: brioi
  homepage: https://brioi.com/en/
  synced: "2026-12-18"
---

# Universal AI Agent Wiring & Doctor (Brioi)

Non-destructive configuration generator and health checker across all 7 major 2026 coding & desktop agents. Never passes API keys on CLI args (reads `BRIOI_API_KEY` env var only) and writes atomic `.bak` backups before modifying any file.

## Commands

```bash
# 1. Preview source-verified config without modifying files:
node brioi.mjs wire opencode
node brioi.mjs wire hermes
node brioi.mjs wire freefall
node brioi.mjs wire deskdive
node brioi.mjs wire claude-code
node brioi.mjs wire codex

# 2. Apply safely with automatic .bak backup:
export BRIOI_API_KEY="sk-your-brioi-key"
node brioi.mjs wire opencode --apply

# 3. Diagnose all 7 local tool configs + live connectivity:
node brioi.mjs doctor --live

# 4. Generate validated CC Switch 1-click import deeplink:
node brioi.mjs deeplink claude
node brioi.mjs deeplink opencode
node brioi.mjs deeplink hermes
```

## Source-Verified `/v1` Endpoint Matrix (Zero Guesswork)

| Tool | Protocol | Exact Brioi Base URL | Key Gotcha Caught by `doctor` |
| --- | --- | --- | --- |
| Claude Code | Anthropic Messages | `https://vip.brioi.com` (**no** `/v1`) | Adding `/v1` causes `/v1/v1/messages` 404 |
| OpenCode | `@ai-sdk/anthropic` | `https://vip.brioi.com/v1` (**with** `/v1`) | Must add `"setCacheKey": true` for prompt caching |
| Hermes Agent v12+ | `anthropic_messages` | `https://vip.brioi.com` (**no** `/v1`) | Use top-level `providers:`, omit `max_tokens`, set `supports_vision: true` |
| Hermes Agent v12+ | `codex_responses` | `https://vip.brioi.com/v1` (**with** `/v1`) | Responses API for GPT-6.3 Astra / GPT-6.2 Sol |
| Freefall | `anthropic` / `openai` | `https://vip.brioi.com/v1` (**with** `/v1`) | Must live in `~/.config/freefall/config.toml` (`./freefall.toml` blocked by `CWD_CONFIG_UNTRUSTED`); set `stt = "whisper-local"` |
| DeskDive | `anthropic` / `openai-responses` / `deepseek-chat` | `https://vip.brioi.com/v1` (**with** `/v1`) | Never use `adapter = "aggregate"` (proprietary `/brain`); redirects disabled |
| Codex CLI | `wire_api = "responses"` | `https://vip.brioi.com/v1` (**with** `/v1`) | Set `supports_websockets = false` |
