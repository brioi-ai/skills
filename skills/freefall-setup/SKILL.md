---
name: freefall-setup
description: "Configure walidboulanouar/freefall (open-source voice+screen alternative to OpenAI Skydive) with Brioi's single auto-group API key using source-verified ~/.config/freefall/config.toml, /v1 Anthropic base_url fix, $0 local whisper.cpp STT, and live-benchmarked claude-haiku-5-5 + gpt-6-luna winners. Triggers on \"freefall setup\", \"freefall api key\", \"openai skydive alternative\", \"freefall config.toml\", or \"CWD_CONFIG_UNTRUSTED\"."
license: MIT
compatibility: Node.js 20+ (zero external dependencies)
allowed-tools: Bash(brioi *) Bash(node *) Bash(curl *)
metadata:
  author: brioi
  homepage: https://brioi.com/en/
  synced: "2026-12-18"
---

# Freefall (OpenAI Skydive Alternative) + Brioi Setup

Source-verified setup for `walidboulanouar/freefall` using one Brioi `auto`-group API key to power Freefall's #1 100%-safe benchmark winners (`claude-haiku-5-5` planner + `gpt-6-luna` decider) with **$0 local voice STT**.

- Full benchmark & interactive generator: [Freefall Integration on Brioi](https://brioi.com/en/integrations/freefall/?utm_source=skills.sh&utm_medium=skill&utm_campaign=freefall-setup&utm_content=int) · [6-Model Live Benchmark](https://brioi.com/en/articles/skydive-alternatives-benchmark/?utm_source=skills.sh&utm_medium=skill&utm_campaign=freefall-setup&utm_content=bench)

## Write `~/.config/freefall/config.toml`

> **Important:** Do **not** place `base_urls`, `provider`, or `keys` in `./freefall.toml` — Freefall's `CWD_CONFIG_UNTRUSTED` silently ignores them. Also note `freefall/providers/anthropic.py` appends `/messages` directly, so `base_urls.anthropic` **must include `/v1`**.

```toml
provider = "anthropic:claude-haiku-5-5"
decider = "openai:gpt-6-luna"
stt = "whisper-local"   # $0 local Mac STT (Brioi does not host gpt-4o-mini-transcribe)
max_tokens = 600

[base_urls]
anthropic = "https://vip.brioi.com/v1"
openai = "https://vip.brioi.com/v1"
openai-compatible = "https://vip.brioi.com/v1"

[keys]
anthropic = ["BRIOI_API_KEY", "ANTHROPIC_API_KEY"]
openai = ["BRIOI_API_KEY", "OPENAI_API_KEY"]
openai-compatible = ["BRIOI_API_KEY", "OPENAI_COMPATIBLE_API_KEY"]
```

Or generate & verify automatically:

```bash
export BRIOI_API_KEY="sk-your-brioi-key"
node brioi.mjs wire freefall --apply
freefall doctor --ping --ping-spec anthropic:claude-haiku-5-5
```
