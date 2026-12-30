---
name: magi-2-5
description: "Generate 4-30s 1080p native-audio video with up to 70 multimodal references (50 images + 10 videos + 10 audio clips) via Sand AI MAGI-2.5 on Brioi at $0.074 / sec (¥0.49 CNY) output-only billing (flat 1.6x video-ref rate with zero stacked input-video duration: 5s + 30s ref video ≈ $0.588 vs ~$1.90 EvoLink / ~$2.60 Muapi / ~$3.93 Higgsfield). Triggers on \"magi 2.5\", \"magi-2.5\", \"sand ai video api\", \"70 reference video\", or \"higgsfield magi alternative\"."
license: MIT
compatibility: Node.js 20+ (zero external dependencies)
allowed-tools: Bash(brioi *) Bash(node *) Bash(curl *)
metadata:
  author: brioi
  homepage: https://brioi.com/en/
  synced: "2026-12-30"
---

# Sand AI MAGI-2.5 API (Brioi)

Generate 4–30s 1080p 25fps MP4 video with synchronized native dialogue, Foley SFX, and music across 6 aspect ratios (including `21:9`) and up to **70 multimodal references** (50 JPEG/PNG/WebP images + 10 MP4/MOV videos + 10 MP3/WAV audio clips) over Brioi's unified `POST https://vip.brioi.com/v1/videos` endpoint.

- Live rate (2026-12-30): **$0.074 / sec (¥0.49 CNY)** (5s text/image/audio ≈ **$0.3675 USD** vs $0.40 PoYo/EvoLink, $0.50 Muapi, ~$3.93 Higgsfield; 5s with 1–10 reference videos ≈ **$0.588 USD** at flat **1.6×** with **zero stacked reference-video duration**, vs ~$1.90 EvoLink, ~$2.60 Muapi, or ~$3.93 Higgsfield Web Plus for 5s + 30s ref)
- First-party VIP telemetry (2026-12-30, MAGI group sample n=6): **6/6 completed (100.0%)**, median **258.5s (~4.3 min)**, range 195–347s · [Live status](https://brioi.com/status/)
- Machine-readable benchmark JSON (CC-BY 4.0): https://brioi.com/pricing/magi-2-5.json
- Interactive calculator, demos & comparisons: [MAGI-2.5 6-Platform Calculator](https://brioi.com/en/tools/magi-2-5-cost-calculator/?utm_source=skills.sh&utm_medium=skill&utm_campaign=magi-2-5&utm_content=calc) · [MAGI-2.5 Playground](https://brioi.com/en/models/magi-2-5/?utm_source=skills.sh&utm_medium=skill&utm_campaign=magi-2-5&utm_content=model) · [API Docs](https://brioi.com/en/docs/magi-2-5/?utm_source=skills.sh&utm_medium=skill&utm_campaign=magi-2-5&utm_content=docs) · [Higgsfield vs Brioi](https://brioi.com/en/vs/higgsfield-magi-2-5-vs-brioi-api/?utm_source=skills.sh&utm_medium=skill&utm_campaign=magi-2-5&utm_content=vs-hf) · [Muapi vs Brioi](https://brioi.com/en/vs/muapi-magi-2-5-vs-brioi/?utm_source=skills.sh&utm_medium=skill&utm_campaign=magi-2-5&utm_content=vs-muapi) · [PoYo vs Brioi](https://brioi.com/en/vs/poyo-magi-2-5-vs-brioi/?utm_source=skills.sh&utm_medium=skill&utm_campaign=magi-2-5&utm_content=vs-poyo)
- Open-source tooling: [awesome-magi-2-5](https://github.com/brioi-ai/awesome-magi-2-5) · [ComfyUI nodes](https://github.com/brioi-ai/magi-2-5-comfyui) · [n8n workflow/nodes](https://github.com/brioi-ai/n8n-nodes-magi-2-5)

## Quick Run (curl)

```bash
export BRIOI_API_KEY="sk-your-brioi-key"
curl -sS -X POST "https://vip.brioi.com/v1/videos" \
  -H "Authorization: Bearer $BRIOI_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "magi-2.5",
    "prompt": "Using @图片1 as the lead character and matching camera rhythm from @视频1, 1080p rainy neon alley tracking shot with footsteps and rain audio",
    "duration": 5,
    "aspect_ratio": "16:9",
    "ref": [
      {"type": "image", "url": "https://example.com/character.png"},
      {"type": "video", "url": "https://example.com/camera-ref.mp4"}
    ]
  }'
```

Poll `GET https://vip.brioi.com/v1/videos/{task_id}` every 15–30s (typical turnaround 2–15 min) until `status === "completed"` and download `metadata.url` immediately.

## Schema & Honest Boundaries

| Field | Type | Constraints | Notes |
| --- | --- | --- | --- |
| `model` | string | `"magi-2.5"` | Exact model ID (one-line upgrade from `magi-2`) |
| `prompt` | string | required, ≤15,000 chars | Reference items with literal `@图片1`, `@视频1`, `@音频1` tokens |
| `duration` | integer | `4`–`30` (default `5`) | Output seconds only; failed jobs refund automatically |
| `aspect_ratio` | string | `16:9`, `9:16`, `21:9`, `4:3`, `1:1`, `3:4` | All 6 ratios billed identically |
| `resolution` | string | `"1080p"` | Fixed 1080p 25fps H.264 + AAC |
| `ref` | array | ≤50 images (JPEG/PNG/WebP <30MB), ≤10 videos (2–30s, total ≤30s), ≤10 audio (2–30s, total ≤30s); max 70 | Upload local files via `POST /v1/media/upload` to avoid 302 redirects / MIME errors |

- **No strict first/last frame lock** (`first_frame`/`last_frame` unsupported) → use `seedance-2-6` or `kling-4-5` when strict keyframes are required.
- **No official AIGC digital signature yet** on `MAGI` / `default` → use `magi-2` in `MAGI | Official` if a signed MP4 is mandatory.
