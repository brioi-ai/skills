---
name: opencode-setup
description: "Configure anomalyco/opencode with Brioi using @ai-sdk/anthropic (with required /v1 baseURL + setCacheKey: true for prompt caching) or @ai-sdk/openai Responses API, plus 1-click CC Switch deeplink import. Triggers on \"opencode custom provider\", \"opencode anthropic\", \"opencode brioi\", or \"opencode prompt caching\"."
license: MIT
compatibility: Node.js 20+ (zero external dependencies)
allowed-tools: Bash(brioi *) Bash(node *) Bash(curl *)
metadata:
  author: brioi
  homepage: https://brioi.com/en/
  synced: "2026-12-18"
---

# OpenCode + Brioi Setup

Source-verified `~/.config/opencode/opencode.json` configuration preserving Anthropic prompt caching (`setCacheKey: true`) and 1M context / vision modalities.

- Interactive generator + 1-click CC Switch import: [OpenCode Integration on Brioi](https://brioi.com/en/integrations/opencode/?utm_source=skills.sh&utm_medium=skill&utm_campaign=opencode-setup&utm_content=int)

```bash
export BRIOI_API_KEY="sk-your-brioi-key"
node brioi.mjs wire opencode --apply
# Or import via CC Switch:
node brioi.mjs deeplink opencode
```
