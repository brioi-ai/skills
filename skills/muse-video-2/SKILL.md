---
name: muse-video-2
description: "Generate 4-30s native-audio video (including 21:9 cinema and up to 20 image + 5 video + 5 audio refs) with Meta Muse Video 2.0 on Brioi at $0.0098 / sec (¥0.065 CNY) output-only billing (5s ≈ $0.049 vs $0.40 official / $2.65+ RunComfy). Triggers on \"muse video 2\", \"muse video 2.0\", \"meta muse video\", \"21:9 video api\", \"output-only video billing\", or multimodal reference video generation."
license: MIT
compatibility: Node.js 20+ (zero external dependencies)
allowed-tools: Bash(brioi *) Bash(node *) Bash(curl *)
metadata:
  author: brioi
  homepage: https://brioi.com/en/
  synced: "2026-12-18"
---

# Meta Muse Video 2.0 API (Brioi)

Generate cinematic 4–30s video with native synchronized dialogue/SFX, native `21:9` widescreen, and up to **20 image + 5 video + 5 audio references** via Brioi's unified `POST https://vip.brioi.com/v1/videos` endpoint — billed strictly on **output duration only** (zero reference-video billing).

- Live rate (2026-12-18): **$0.0098 / sec (¥0.065 CNY)** (5s clip ≈ **$0.049 USD**, vs ~$0.08/s dual-sided official list or $0.53/counted-sec on RunComfy)
- Playground & sample: [Muse Video 2.0 on Brioi](https://brioi.com/en/models/muse-video-2/?utm_source=skills.sh&utm_medium=skill&utm_campaign=muse-video-2&utm_content=model) · [Muse Video 2 vs Seedance 2.5](https://brioi.com/en/vs/muse-video-2-vs-seedance-2-5/?utm_source=skills.sh&utm_medium=skill&utm_campaign=muse-video-2&utm_content=vs) · [API Docs](https://brioi.com/en/docs/muse-video-2/?utm_source=skills.sh&utm_medium=skill&utm_campaign=muse-video-2&utm_content=docs)

## Quick Run (Zero-Dep CLI or curl)

```bash
# Preview request & live cost without spending:
node brioi.mjs generate muse-video-2.0 \
  --prompt "Rain falling on neon-lit Shibuya crosswalk at dusk, slow dolly-in, ambient rain and distant traffic" \
  --duration 5 --aspect 21:9 --dry-run

# Live generation + automatic polling + MP4 download + ffprobe verification:
export BRIOI_API_KEY="sk-your-brioi-key"
node brioi.mjs generate muse-video-2.0 \
  --prompt "Rain falling on neon-lit Shibuya crosswalk at dusk, slow dolly-in" \
  --duration 5 --aspect 21:9 --out shibuya.mp4
```

Or direct HTTP:

```bash
curl -sS -X POST "https://vip.brioi.com/v1/videos" \
  -H "Authorization: Bearer $BRIOI_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "muse-video-2.0",
    "prompt": "Slow tracking shot through rainy neon Tokyo alley, 21:9 anamorphic lens",
    "duration": 5,
    "aspect_ratio": "21:9",
    "ref": [{"type": "image", "url": "https://example.com/character.png"}]
  }'
```

Poll `GET https://vip.brioi.com/v1/videos/{task_id}` until `status === "completed"`.

## Schema & Gotchas

| Field | Type | Constraints | Notes |
| --- | --- | --- | --- |
| `model` | string | `"muse-video-2.0"` | Exact model ID |
| `prompt` | string | required | Describe motion, camera move, and sound/dialogue cues |
| `duration` | integer | `4`–`30` | **Must be integer seconds** (output-only billed) |
| `aspect_ratio` | string | `16:9`, `9:16`, `1:1`, `21:9`, `4:3`, `3:4` | Do **not** pass `size` |
| `ref` | array | up to 20 images, 5 videos, 5 audios | `{"type": "image"|"video"|"audio", "url": "https://..."}`; optional `role: "first_frame"|"last_frame"` |

## When to Pick Sibling Models

- Need 1080p/4K master delivery or automated ByteDance portrait clearance → use `seedance-2-5`
- Need ultra-cheap 480p motion draft → 1080p finalize workflow → use `kling-4-5`
- Need still 2K keyframes first with up to 10 free refs → use `muse-image-2`
