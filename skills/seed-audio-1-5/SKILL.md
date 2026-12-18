---
name: seed-audio-1-5
description: "Run multilingual TTS, video-conditioned dubbing, and audio stem separation with ByteDance Seed Audio 1.5 on Brioi (From $0.0023 / sec (¥0.015 CNY)). Triggers on \"seed audio 1.5\", \"video dubbing api\", \"stem separation api\", or \"ai audio api\"."
license: MIT
compatibility: Node.js 20+ (zero external dependencies)
allowed-tools: Bash(brioi *) Bash(node *) Bash(curl *)
metadata:
  author: brioi
  homepage: https://brioi.com/en/
  synced: "2026-12-18"
---

# ByteDance Seed Audio 1.5 API (Brioi)

All-in-one speech synthesis, video-synced dubbing/foley, and vocal/instrumental stem separation from one Brioi balance.

- Live rate (2026-12-18): **From $0.0023 / sec (¥0.015 CNY)**
- Docs & guide: [Seed Audio 1.5](https://brioi.com/en/models/seed-audio-1-5/?utm_source=skills.sh&utm_medium=skill&utm_campaign=seed-audio-1-5&utm_content=model) · [Docs](https://brioi.com/en/docs/seed-audio/?utm_source=skills.sh&utm_medium=skill&utm_campaign=seed-audio-1-5&utm_content=docs)

Check live per-mode rates anytime:

```bash
node brioi.mjs price seed-audio-1.5 --json
```
