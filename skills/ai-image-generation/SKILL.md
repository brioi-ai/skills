---
name: ai-image-generation
description: "Generate or edit production images across Kuaishou Kling Image 4.0 (native 2K/4K/8K async + 10 refs + series), Meta Muse Image 2.0 (2K + 10 free refs), Nano Banana 3 (1K-8K), GPT Image 2 / 2.6 (GIF & mask edits), Seedream 5.5, and Midjourney from one Brioi balance. Triggers on \"kling image 4\", \"ai image generation\", \"generate image\", \"image editing api\", \"8k image\", or comparing image API prices."
license: MIT
compatibility: Node.js 20+ (zero external dependencies)
allowed-tools: Bash(brioi *) Bash(node *) Bash(curl *)
metadata:
  author: brioi
  homepage: https://brioi.com/en/
  synced: "2026-12-30"
---

# AI Image Generation Router (Brioi)

Pick the optimal image API for resolution, reference count, mask/GIF editing, and unit price (live rates synced 2026-12-30):

| Model ID | Strength | Brioi Live Rate | Playground |
| --- | --- | --- | --- |
| `kling-image-4.0` | Native 2K/4K/8K async + up to 10 refs & coherent series | **From $0.054 / call (¥0.36 CNY)** | [Try Free](https://brioi.com/en/models/kling-image-4-0/?utm_source=skills.sh&utm_medium=skill&utm_campaign=ai-image-generation&utm_content=klingimg4#playground) |
| `muse-image-2.0` | Native 2K + up to 10 free ref images | **$0.0075 / call (¥0.05 CNY)** | [Try Free](https://brioi.com/en/models/muse-image-2/?utm_source=skills.sh&utm_medium=skill&utm_campaign=ai-image-generation&utm_content=museimg#playground) |
| `nano-banana-3` | Native 1K / 2K / 4K / 8K ultra-res | **From $0.0165 / call (¥0.11 CNY)** | [Try Free](https://brioi.com/en/models/nano-banana-3/?utm_source=skills.sh&utm_medium=skill&utm_campaign=ai-image-generation&utm_content=nb3#playground) |
| `gpt-image-2` | Crisp text rendering & 1K/2K/4K flat per-image pricing | **From $0.03 / call (¥0.20 CNY)** | [Try Free](https://brioi.com/en/models/gpt-image-2/?utm_source=skills.sh&utm_medium=skill&utm_campaign=ai-image-generation&utm_content=gptimg2#playground) |
| `seedream-5.5` | Commercial posters & Seedance matching keyframes | **From $0.0137 / call (¥0.091 CNY)** | [Try Free](https://brioi.com/en/models/seedream-5-5/?utm_source=skills.sh&utm_medium=skill&utm_campaign=ai-image-generation&utm_content=sd55#playground) |

```bash
node brioi.mjs price --category image
node brioi.mjs generate muse-image-2.0 --prompt "Editorial studio lighting..." --aspect 16:9 --dry-run
```
