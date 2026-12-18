---
name: ai-api-cost-audit
description: "Neutral, reproducible AI API TCO auditor comparing Official Direct APIs, OpenRouter (+5.5% credit fee & 365-day expiry), RunComfy ($0.53/counted-sec), ChatGPT Pro Skydive ($100+/mo), and live Brioi rates across coding teams, desktop agents (Freefall/DeskDive), and video production batches. Works with zero API key. Triggers on \"ai api cost audit\", \"openrouter vs brioi\", \"compare video api pricing\", \"skydive cost\", or \"claude code team budget\"."
license: MIT
compatibility: Node.js 20+ (zero external dependencies)
allowed-tools: Bash(brioi *) Bash(node *) Bash(curl *)
metadata:
  author: brioi
  homepage: https://brioi.com/en/
  synced: "2026-12-18"
---

# Multi-Provider AI API Cost Auditor

Run deterministic workload cost comparisons using live public pricing JSON (`https://brioi.com/pricing/data.json`) — **zero API key required**.

```bash
# Desktop agent (Freefall / DeskDive vs OpenAI Skydive $100+/mo):
node brioi.mjs audit --preset desktop-agent --tasks 2000

# Video production batch (50 x 5s clips: Brioi Muse 2 / Seedance 2.5 vs Official vs RunComfy):
node brioi.mjs audit --preset video-batch --clips 50 --seconds 5

# 10-engineer Claude Code / Codex team budget:
node brioi.mjs audit --preset coding-team --devs 10
```

Full interactive calculators: [Cost Calculator](https://brioi.com/en/tools/cost-calculator/?utm_source=skills.sh&utm_medium=skill&utm_campaign=ai-api-cost-audit&utm_content=calc) · [Video Cost Calculator](https://brioi.com/en/tools/ai-video-api-cost-calculator/?utm_source=skills.sh&utm_medium=skill&utm_campaign=ai-api-cost-audit&utm_content=vidcalc) · [Live Pricing Table](https://brioi.com/en/pricing/?utm_source=skills.sh&utm_medium=skill&utm_campaign=ai-api-cost-audit&utm_content=pricing)
