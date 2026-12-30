# Brioi Agent Skills & Multimodal CLI

[![CI](https://github.com/brioi-ai/skills/actions/workflows/ci.yml/badge.svg)](https://github.com/brioi-ai/skills/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![Node.js >=20](https://img.shields.io/badge/node-%3E%3D20-brightgreen.svg)](https://nodejs.org)

18 focused **Agent Skills** (`SKILL.md` + `skills.sh.json` + `.claude-plugin`) and a **zero-dependency Node.js CLI (`brioi`)** for:

1. **Generating production video, image, and audio straight from your coding agent** — Sand AI **MAGI-2.5** (`4–30s` `1080p` native audio, up to **70 multimodal refs**: 50 images + 10 videos + 10 audio clips, `$0.0735/s` base & flat `1.6×` video-ref billing with zero stacked input duration), **Seedance 2.6 / 2.5** (`480p–4K`), Meta **Muse Video 2.0** (`4–30s`, `21:9`, output-only billing from `$0.0098/s`), **Muse Image 2.0**, **Kling 4.5 Preview**, **Nano Banana 3** (`1K–8K`), **PixVerse V7**, and **Seed Audio 1.5**.
2. **Source-verified, non-destructive agent wiring & diagnostics** — **Freefall**, **DeskDive**, **OpenCode**, **Hermes Agent v12+**, **Claude Code**, **Codex CLI**, **OpenClaw**, and validated **`ccswitch://`** one-click deeplinks.
3. **Neutral multi-provider TCO cost auditing** — compare Official Direct vs OpenRouter (+5.5% fee) vs RunComfy (`$0.53/counted-sec`) vs ChatGPT Pro Skydive (`$100+/mo`) vs live Brioi rates (`0` API key required).

[![Open in Claude Code](https://img.shields.io/badge/Open_in_Claude_Code-→-191919?style=for-the-badge&logo=claude&logoColor=D97757)](https://claude.ai/code/new?q=Read%20README.md%20and%20skills%2Fagent-wire%2FSKILL.md.%20Ask%20me%20which%20tool%20I%20use%20%28Claude%20Code%2C%20Codex%2C%20OpenCode%2C%20Hermes%2C%20Freefall%2C%20DeskDive%2C%20or%20video%20generation%29%2C%20then%20run%20a%20--dry-run%20preview%20with%20bin%2Fbrioi.mjs%20before%20applying%20any%20change.&repo=brioi-ai%2Fskills)
[![Import Skills to CC Switch](https://img.shields.io/badge/Import_to_CC_Switch-1--Click-E1A34A?style=for-the-badge)](ccswitch://v1/import?resource=skill&repo=brioi-ai%2Fskills&branch=main&enabled=true)

---

## Install (Pick Any Channel)

### 1. Directly from `brioi.com` (Official Well-Known Discovery v0.2.0)

```bash
# Install all 18 skills directly from https://brioi.com:
npx skills add https://brioi.com

# Or install a single focused skill:
npx skills add https://brioi.com --skill magi-2-5
npx skills add https://brioi.com --skill seedance-2-6
npx skills add https://brioi.com --skill muse-video-2
npx skills add https://brioi.com --skill freefall-setup
npx skills add https://brioi.com --skill agent-wire
```

### 2. From GitHub or Claude Code Plugin Marketplace

```bash
# Skills CLI (works with Claude Code, Codex, OpenCode, Cursor, Hermes, Antigravity)
npx skills add brioi-ai/skills

# Claude Code native plugin commands (/brioi:muse-video-2, /brioi:agent-wire, ...)
/plugin marketplace add brioi-ai/skills
/plugin install brioi@brioi-skills
```

### 3. Zero-Dependency CLI

```bash
# No API key needed for live pricing, cost audits, dry-runs, or config diagnostics:
node bin/brioi.mjs price --category video
node bin/brioi.mjs audit --preset desktop-agent
node bin/brioi.mjs wire freefall        # dry-run preview
node bin/brioi.mjs doctor               # catches /v1, CWD_CONFIG_UNTRUSTED, max_tokens & aggregate traps

# Live media generation (prints upfront USD/CNY cost, polls, downloads, runs ffprobe):
export BRIOI_API_KEY="sk-your-brioi-key"
node bin/brioi.mjs generate muse-video-2.0 \
  --prompt "Rain falling on neon-lit Shibuya crosswalk at dusk, slow dolly-in, 21:9 cinema" \
  --duration 5 --aspect 21:9 --out shibuya.mp4
```

---

## Live 6-Model Desktop Agent Benchmark (`2026-12-18`)

Reproduce directly against any OpenAI/Anthropic-compatible gateway with `BRIOI_API_KEY=... node benchmarks/desktop-agent-bench.mjs` (1280×720 desktop UI screenshot + streaming SSE + tool call `click_point` + 2-turn Anthropic prompt cache verification, all routed through **one Brioi `auto`-group key**):

| Model | Wire Protocol | Verified Tools | TTFT (ms) | Total (ms) | Tool Call | Prompt Cache Hit | Exact Billed Cost / Turn |
| --- | --- | --- | ---: | ---: | :---: | :---: | ---: |
| `claude-haiku-5-5` (warm) | Anthropic `/v1/messages` | Freefall, DeskDive, OpenCode, Hermes | **2,702** | **3,399** | PASS | **2,792 tok (100%)** | **¥0.00006** (~`$0.000009`) |
| `claude-sonnet-5-5` (warm) | Anthropic `/v1/messages` | OpenCode, Hermes, DeskDive, Claude Code | **1,855** | **3,106** | PASS | Active | **¥0.00110** (~`$0.00016`) |
| `gpt-6-luna` | OpenAI `/v1/chat/completions` | Freefall decider & planner | 3,867 | 4,375 | PASS | — | **¥0.00001** (~`$0.0000015`) |
| `gpt-6.2-sol` | OpenAI `/v1/responses` | DeskDive, Codex, OpenCode, Hermes | 4,976 | 5,158 | PASS | — | **¥0.00012** (~`$0.000018`) |
| `deepseek-v4.1-flash-1214` | OpenAI `/v1/chat/completions` | DeskDive (`thinking=false` / `max_tokens≥600`) | 2,840 | 2,840 | PASS | — | **¥0.00012** (~`$0.000018`) |
| `gemini-3.8-flash` | OpenAI `/v1/chat/completions` | Freefall, DeskDive (`gemini` gap filled) | 8,280 | 8,280 | PASS | — | **¥0.00016** (~`$0.000024`) |

> **Honest capability note:** Brioi does not host `gpt-4o-mini-transcribe` or `gemini-live-1` WebSocket STT. Both `freefall-setup` and `deskdive-setup` pair local **$0 `whisper-local` (`whisper.cpp`)** on-device speech-to-text with Brioi's vision/tool/reasoning models.

---

## All 18 Skills

### Media Generation (11)
- `magi-2-5` · `seedance-2-6` · `muse-video-2` · `muse-image-2` · `seedance-2-5` · `kling-4-5` · `nano-banana-3` · `pixverse-v7` · `seed-audio-1-5` · `ai-video-generation` · `ai-image-generation`

### Agent Setup & Doctor (5)
- `agent-wire` · `freefall-setup` · `deskdive-setup` · `opencode-setup` · `hermes-agent-setup`

### Cost & Pricing Intelligence (2)
- `ai-api-cost-audit` · `brioi-multimodal-api`

---

## Links

- Live Pricing JSON (zero key): `https://brioi.com/pricing/data.json` · MAGI-2.5 6-Platform Benchmark JSON: `https://brioi.com/pricing/magi-2-5.json`
- MAGI-2.5 Interactive Cost Calculator: `https://brioi.com/en/tools/magi-2-5-cost-calculator/`
- Interactive Integrations & CC Switch 1-Click Importer: `https://brioi.com/en/integrations/`
- Free Browser Playground: `https://brioi.com/en/models/`
- Reproducible Benchmark Report & `data.json`: `https://brioi.com/en/articles/skydive-alternatives-benchmark/`
- Enterprise Invoicing & NDA: `https://brioi.com/en/enterprise/`
