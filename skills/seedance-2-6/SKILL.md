---
name: seedance-2-6
description: "Generate 4-30s native-audio video with ByteDance Seedance 2.6 and 2.6 Flash on Brioi over two live routes: unified per-second POST /v1/videos (seedance-2-6 / seedance-2-6-flash, strict first/last frame) or Volcengine Ark native POST /api/v3/contents/generations/tasks (doubao-seedance-2-6-261215 / doubao-seedance-2-6-flash-261215, 720p/1080p/4K + up to 30/10/10 refs). Triggers on \"seedance 2.6\", \"seedance 2.6 flash\", \"doubao-seedance-2-6\", or \"seedance 2.6 api\"."
license: MIT
compatibility: Node.js 20+ (zero external dependencies)
allowed-tools: Bash(brioi *) Bash(node *) Bash(curl *)
metadata:
  author: brioi
  homepage: https://brioi.com/en/
  synced: "2026-12-30"
---

# ByteDance Seedance 2.6 & 2.6 Flash Video API (Brioi)

Two production routes live on one Brioi balance:

1. **Unified Per-Second (`POST https://vip.brioi.com/v1/videos`)**: `seedance-2-6` (From $0.109 / sec (¥0.7248 CNY)) and `seedance-2-6-flash` (From $0.044 / sec (¥0.2928 CNY)) — transparent flat per-second billing, **strict `first_frame` / `last_frame`**, multimodal `ref[]`, default `aspect_ratio: "9:16"` (pass `"16:9"` explicitly for landscape).
2. **Volcengine Ark Native (`POST https://vip.brioi.com/api/v3/contents/generations/tasks`)**: `doubao-seedance-2-6-261215` (720p / 1080p / 4K, up to 30 images + 10 videos + 10 audio refs) and `doubao-seedance-2-6-flash-261215` (720p / 1080p, up to 10 images + 5 videos + 5 audio refs).

- Live estimates (2026-12-30): Per-second **From $0.109 / sec (¥0.7248 CNY)** (Flagship) / **From $0.044 / sec (¥0.2928 CNY)** (Flash) · Ark native **2.6 Flagship: 720p 5s ≈ $0.726 · 1080p 5s ≈ $1.8 · 4K 5s ≈ $2.89 | 2.6 Flash: 720p 5s ≈ $0.29 · 1080p 5s ≈ $0.583 (settled on actual completion_tokens)**
- Playground, guide & docs (2026-12-30): [Seedance 2.6 Playground](https://brioi.com/en/models/seedance-2-6/?utm_source=skills.sh&utm_medium=skill&utm_campaign=seedance-2-6&utm_content=model) · [Seedance 2.6 API Guide](https://brioi.com/en/articles/seedance-2-6-api/?utm_source=skills.sh&utm_medium=skill&utm_campaign=seedance-2-6&utm_content=guide) · [Seedance 2.6 vs 2.5 vs Muse Video 2.0](https://brioi.com/en/vs/seedance-2-6-vs-seedance-2-5-vs-muse-video-2/?utm_source=skills.sh&utm_medium=skill&utm_campaign=seedance-2-6&utm_content=vs) · [Per-Second Docs](https://brioi.com/en/docs/seedance-2-6-video-generation/?utm_source=skills.sh&utm_medium=skill&utm_campaign=seedance-2-6&utm_content=docs-v1) · [Volcengine Native Docs](https://brioi.com/en/docs/seedance-volcengine/?utm_source=skills.sh&utm_medium=skill&utm_campaign=seedance-2-6&utm_content=docs)

## Quick Run A: Unified Per-Second (`/v1/videos`, First/Last Frame Ready)

```bash
curl -sS -X POST "https://vip.brioi.com/v1/videos" \
  -H "Authorization: Bearer $BRIOI_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "seedance-2-6-flash",
    "prompt": "Rain-lit neon alley tracking shot, crisp footsteps and city ambience",
    "duration": 5,
    "aspect_ratio": "16:9",
    "first_frame": "https://example.com/start.jpg",
    "last_frame": "https://example.com/end.jpg"
  }'
```

## Quick Run B: Volcengine Ark Native HTTP (4K & 30/10/10 Refs)

```bash
curl -sS -X POST "https://vip.brioi.com/api/v3/contents/generations/tasks" \
  -H "Authorization: Bearer $BRIOI_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "doubao-seedance-2-6-flash-261215",
    "content": [
      {"type": "text", "text": "Golden-hour rooftop breeze, @image1 turns slowly toward glowing city lights, natural wind ambience"},
      {"type": "image_url", "image_url": {"url": "https://example.com/character.png"}, "role": "reference_image"}
    ],
    "resolution": "720p",
    "ratio": "16:9",
    "duration": 5,
    "generate_audio": true
  }'
```

Poll `GET https://vip.brioi.com/api/v3/contents/generations/tasks/{task_id}` until `status === "succeeded"`, then download `content.video_url`.

## Critical 2.6 Route Differences vs. 2.5

- Need **strict `first_frame`/`last_frame`** or flat per-second billing? Use `seedance-2-6` / `seedance-2-6-flash` on `POST /v1/videos` (remember default `aspect_ratio` is `"9:16"`).
- Need **4K output (`"4k"` lowercase)**, 30/10/10 refs, or audio-only input? Use `doubao-seedance-2-6-261215` / `doubao-seedance-2-6-flash-261215` on Ark native (rejects `480p`, `duration: -1`, `draft: true`, `first_frame`/`last_frame`, `callback_url`).
- Need `480p` low-cost drafts or video editing/extension? Route those shots to `seedance-2-5` on the same balance.
