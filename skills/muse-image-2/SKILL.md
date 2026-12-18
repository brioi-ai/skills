---
name: muse-image-2
description: "Generate or edit native 2K images with up to 10 free reference images using Meta Muse Image 2.0 on Brioi ($0.0075 / call (¥0.05 CNY)) via OpenAI-compatible /v1/images/generations and /v1/images/edits. Triggers on \"muse image 2\", \"muse image 2.0\", \"meta muse image\", \"2k image api\", or multi-reference image editing."
license: MIT
compatibility: Node.js 20+ (zero external dependencies)
allowed-tools: Bash(brioi *) Bash(node *) Bash(curl *)
metadata:
  author: brioi
  homepage: https://brioi.com/en/
  synced: "2026-12-18"
---

# Meta Muse Image 2.0 API (Brioi)

Native 2K generation and multi-reference image editing (up to 10 reference images at no extra per-image ref fee) over OpenAI-compatible `/v1/images/generations` and `/v1/images/edits`.

- Live rate (2026-12-18): **$0.0075 / call (¥0.05 CNY)**
- Playground & comparison: [Muse Image 2.0](https://brioi.com/en/models/muse-image-2/?utm_source=skills.sh&utm_medium=skill&utm_campaign=muse-image-2&utm_content=model) · [Muse Image 2 vs GPT Image 2](https://brioi.com/en/vs/muse-image-2-vs-gpt-image-2/?utm_source=skills.sh&utm_medium=skill&utm_campaign=muse-image-2&utm_content=vs) · [Docs](https://brioi.com/en/docs/muse-image-2/?utm_source=skills.sh&utm_medium=skill&utm_campaign=muse-image-2&utm_content=docs)

## Usage

```bash
export BRIOI_API_KEY="sk-your-brioi-key"
node brioi.mjs generate muse-image-2.0 \
  --prompt "Minimalist matte white studio product shot of a titanium watch, crisp studio lighting" \
  --aspect 1:1 --out watch.png
```

For multi-reference editing, pass one or more `--ref https://...` flags (automatically switches to `POST /v1/images/edits`).

## When to Pick Siblings

- Need native **4K or 8K** print/architectural resolution → use `nano-banana-3`
- Need animated GIF output or PNG mask editing → check [GPT Image 2.6](https://brioi.com/en/models/gpt-image-2-6/?utm_source=skills.sh&utm_medium=skill&utm_campaign=muse-image-2&utm_content=gpt-image)
