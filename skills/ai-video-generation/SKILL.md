---
name: ai-video-generation
description: "Generate AI video across 8+ frontier models (Meta Muse Video 2.0 from $0.0097/s, Seedance 2.5 from $0.0482/s, Kling 4.5 Preview, PixVerse V7, Sora, MAGI-2, Wan 3.0, HappyWan) using one Brioi API key and unified POST /v1/videos endpoint with 0% top-up fee and auto failure refund. Triggers on \"ai video generation\", \"text to video\", \"image to video\", \"generate video\", \"video api\", or comparing video API costs."
license: MIT
compatibility: Node.js 20+ (zero external dependencies)
allowed-tools: Bash(brioi *) Bash(node *) Bash(curl *)
metadata:
  author: brioi
  homepage: https://brioi.com/en/
  synced: "2026-12-18"
---

# AI Video Generation Router (Brioi)

Route any text-to-video, image-to-video, or multimodal reference-to-video request across 8+ frontier models on **one unified endpoint (`POST https://vip.brioi.com/v1/videos`)** and one refundable balance (0% top-up fee, automatic refund on generation failure).

## Model Decision Matrix (Live Rates Synced 2026-12-18)

| Model ID | Best For | Brioi Live Rate | Skill / Docs |
| --- | --- | --- | --- |
| `muse-video-2.0` | Lowest cost + 21:9 cinema + 20 img / 5 vid / 5 audio refs (output-only billing) | **$0.0098 / sec (¥0.065 CNY)** | `muse-video-2` · [Try Free](https://brioi.com/en/models/muse-video-2/?utm_source=skills.sh&utm_medium=skill&utm_campaign=ai-video-generation&utm_content=muse2#playground) |
| `seedance-2-5` | 480p draft → 1080p/4K master + automated portrait clearance | **From $0.0483 / sec (¥0.3216 CNY)** | `seedance-2-5` · [Try Free](https://brioi.com/en/models/seedance-2-5/?utm_source=skills.sh&utm_medium=skill&utm_campaign=ai-video-generation&utm_content=sd25#playground) |
| `kling-4.5-preview` | 480p motion draft → 1080p commercial finalize | **From $0.0297 / sec (¥0.198 CNY)** | `kling-4-5` · [Try Free](https://brioi.com/en/models/kling-4-5-preview/?utm_source=skills.sh&utm_medium=skill&utm_campaign=ai-video-generation&utm_content=kling45#playground) |
| `pixverse-v7` | Stylized & social short clips | **From $0.0212 / sec (¥0.1408 CNY)** | `pixverse-v7` · [Try Free](https://brioi.com/en/models/pixverse-v7/?utm_source=skills.sh&utm_medium=skill&utm_campaign=ai-video-generation&utm_content=pv7#playground) |
| `sora` | OpenAI Sora narrative scenes | **From $0.053 / sec (¥0.35 CNY)** | [Try Free](https://brioi.com/en/models/sora/?utm_source=skills.sh&utm_medium=skill&utm_campaign=ai-video-generation&utm_content=sora#playground) |
| `magi-2` | Long 4–30s continuous takes with character refs | **$0.0405 / sec (¥0.27 CNY)** | [Try Free](https://brioi.com/en/models/magi-2/?utm_source=skills.sh&utm_medium=skill&utm_campaign=ai-video-generation&utm_content=magi2#playground) |

## Cost Audit vs Alternatives

```bash
node brioi.mjs audit --preset video-batch --clips 50 --seconds 5
```

Always check live pricing before batch runs: `node brioi.mjs price --category video`.
