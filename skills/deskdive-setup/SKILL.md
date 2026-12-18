---
name: deskdive-setup
description: "Configure lymvista/DeskDive (17MB native Rust OpenAI Skydive alternative) with Brioi using verified anthropic, openai-responses, openai-compat, and deepseek-chat TOML profiles while avoiding the aggregate 404 trap and DeepSeek thinking token truncation. Triggers on \"deskdive setup\", \"deskdive config\", \"deskdive api\", or \"Unknown brain adapter\"."
license: MIT
compatibility: Node.js 20+ (zero external dependencies)
allowed-tools: Bash(brioi *) Bash(node *) Bash(curl *)
metadata:
  author: brioi
  homepage: https://brioi.com/en/
  synced: "2026-12-18"
---

# DeskDive (Rust Skydive Alternative) + Brioi Setup

Source-verified TOML configuration for `lymvista/DeskDive` (`src/models/brain/{mod,chat,responses}.rs`).

- Interactive config generator: [DeskDive Integration on Brioi](https://brioi.com/en/integrations/deskdive/?utm_source=skills.sh&utm_medium=skill&utm_campaign=deskdive-setup&utm_content=int) · [6-Model Live Benchmark](https://brioi.com/en/articles/skydive-alternatives-benchmark/?utm_source=skills.sh&utm_medium=skill&utm_campaign=deskdive-setup&utm_content=bench)

## 3 Gotchas Verified Against DeskDive Rust Source

1. **Never use `adapter = "aggregate"`** for OpenAI/Anthropic gateways — DeskDive's `aggregate.rs` calls proprietary `/speech`, `/brain`, `/motor`, `/verify` paths and returns 404.
2. **Use exact `https://vip.brioi.com/v1`** — `transport.rs` sets `redirect::Policy::none()`.
3. **Set `thinking = false` on `deepseek-chat` fast profile** so reasoning tokens do not exhaust the per-turn budget before emitting tool calls.

```bash
export BRIOI_API_KEY="sk-your-brioi-key"
node brioi.mjs wire deskdive --apply
deskdive run --config ~/.config/deskdive/brioi.toml
```
