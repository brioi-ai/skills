---
name: nano-banana-3
description: "Generate ultra-high-resolution 1K, 2K, 4K, and native 8K images via Nano Banana 3 on Brioi (From $0.0165 / call (¥0.11 CNY)) over native Gemini /v1beta generateContent endpoint. Triggers on \"nano banana 3\", \"8k image api\", \"nano banana api\", or ultra-high-res AI image generation."
license: MIT
compatibility: Node.js 20+ (zero external dependencies)
allowed-tools: Bash(brioi *) Bash(node *) Bash(curl *)
metadata:
  author: brioi
  homepage: https://brioi.com/en/
  synced: "2026-12-18"
---

# Nano Banana 3 (1K–8K) Image API (Brioi)

Native `1K` / `2K` / `4K` / `8K` image generation via Gemini native `POST https://vip.brioi.com/v1beta/models/nano-banana-3:generateContent`.

- Live rate (2026-12-18): **From $0.0165 / call (¥0.11 CNY)**
- Playground & guide: [Nano Banana 3](https://brioi.com/en/models/nano-banana-3/?utm_source=skills.sh&utm_medium=skill&utm_campaign=nano-banana-3&utm_content=model) · [API Guide](https://brioi.com/en/articles/nano-banana-3-api/?utm_source=skills.sh&utm_medium=skill&utm_campaign=nano-banana-3&utm_content=guide)

## Usage

```bash
export BRIOI_API_KEY="sk-your-brioi-key"
node brioi.mjs generate nano-banana-3 \
  --prompt "Architectural visualization of a timber and glass cliffside pavilion at twilight" \
  --size 4K --aspect 16:9 --out pavilion-4k.png
```
