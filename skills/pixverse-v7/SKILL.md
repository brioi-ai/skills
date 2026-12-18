---
name: pixverse-v7
description: "Generate fast stylized and commercial video with PixVerse V7 on Brioi (From $0.0212 / sec (¥0.1408 CNY)) over unified POST /v1/videos. Triggers on \"pixverse v7\", \"pixverse api\", or stylized video generation."
license: MIT
compatibility: Node.js 20+ (zero external dependencies)
allowed-tools: Bash(brioi *) Bash(node *) Bash(curl *)
metadata:
  author: brioi
  homepage: https://brioi.com/en/
  synced: "2026-12-18"
---

# PixVerse V7 Video API (Brioi)

Fast stylized and commercial video synthesis via Brioi's unified `POST https://vip.brioi.com/v1/videos`.

- Live rate (2026-12-18): **From $0.0212 / sec (¥0.1408 CNY)**
- Playground & docs: [PixVerse V7](https://brioi.com/en/models/pixverse-v7/?utm_source=skills.sh&utm_medium=skill&utm_campaign=pixverse-v7&utm_content=model) · [Docs](https://brioi.com/en/docs/pixverse-v7-video-generation/?utm_source=skills.sh&utm_medium=skill&utm_campaign=pixverse-v7&utm_content=docs)

```bash
export BRIOI_API_KEY="sk-your-brioi-key"
node brioi.mjs generate pixverse-v7 \
  --prompt "Dynamic anime camera orbit around a cyberpunk street food stall in rain" \
  --duration 5 --aspect 16:9 --out pixverse.mp4
```
