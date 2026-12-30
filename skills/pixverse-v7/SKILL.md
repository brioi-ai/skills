---
name: pixverse-v7
description: "Generate 4-60s native-audio video up to 2K (480p/720p/1080p/2k) with up to 30 images + 5 videos + 5 audio refs using PixVerse V7 on Brioi (From $0.0212 / sec (¥0.1408 CNY)) over unified POST /v1/videos. Triggers on \"pixverse v7\", \"pixverse api\", \"60s video api\", or \"2k video api\"."
license: MIT
compatibility: Node.js 20+ (zero external dependencies)
allowed-tools: Bash(brioi *) Bash(node *) Bash(curl *)
metadata:
  author: brioi
  homepage: https://brioi.com/en/
  synced: "2026-12-30"
---

# PixVerse V7 Video API (Brioi)

Single-pass 4–60s native-audio video synthesis across `480p` / `720p` / `1080p` / `2k` with up to 30 image + 5 video + 5 audio references via Brioi's unified `POST https://vip.brioi.com/v1/videos`.

- Live rate (2026-12-30): **From $0.0212 / sec (¥0.1408 CNY)** (40% off official list rates in Brioi's `PixVerse` and `auto` groups; failed tasks auto-refund)
- Playground, guide & comparison: [PixVerse V7](https://brioi.com/en/models/pixverse-v7/?utm_source=skills.sh&utm_medium=skill&utm_campaign=pixverse-v7&utm_content=model) · [PixVerse V7 API Guide](https://brioi.com/en/articles/pixverse-v7-api/?utm_source=skills.sh&utm_medium=skill&utm_campaign=pixverse-v7&utm_content=guide) · [PixVerse V7 vs Kling 4.5 vs Muse Video 2.0](https://brioi.com/en/vs/pixverse-v7-vs-kling-4-5-vs-muse-video-2/?utm_source=skills.sh&utm_medium=skill&utm_campaign=pixverse-v7&utm_content=vs) · [Docs](https://brioi.com/en/docs/pixverse-v7-video-generation/?utm_source=skills.sh&utm_medium=skill&utm_campaign=pixverse-v7&utm_content=docs)

```bash
export BRIOI_API_KEY="sk-your-brioi-key"
node brioi.mjs generate pixverse-v7 \
  --prompt "Dynamic camera orbit around a rain-lit street food stall, natural ambient sound" \
  --duration 5 --aspect 16:9 --out pixverse.mp4
```

## Schema & Billing Notes

- Native audio (`generate_audio`), reference images (up to 30), and reference audio (up to 5) incur $0 extra; reference videos settle on `(output + actual_ref_video_seconds) × rate`.
- `last_frame` is unsupported and `first_frame` cannot be mixed with general `ref[]`; audio refs require at least one image or video ref.
