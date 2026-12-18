---
name: kling-4-5
description: "Generate draft-then-finalize commercial video with Kling 4.5 Preview on Brioi (From $0.0297 / sec (¥0.198 CNY)). Supports cheap 480p draft previews and 1080p high-fidelity master renders over POST /v1/videos. Triggers on \"kling 4.5\", \"kling 4.5 preview\", \"kling api\", or \"draft finalize video\"."
license: MIT
compatibility: Node.js 20+ (zero external dependencies)
allowed-tools: Bash(brioi *) Bash(node *) Bash(curl *)
metadata:
  author: brioi
  homepage: https://brioi.com/en/
  synced: "2026-12-18"
---

# Kling 4.5 Preview Video API (Brioi)

Run fast 480p motion drafts and upscale locked shots to 1080p via Brioi's unified `POST https://vip.brioi.com/v1/videos`.

- Live rate (2026-12-18): **From $0.0297 / sec (¥0.198 CNY)**
- Playground & guide: [Kling 4.5 Preview](https://brioi.com/en/models/kling-4-5-preview/?utm_source=skills.sh&utm_medium=skill&utm_campaign=kling-4-5&utm_content=model) · [Kling 4.5 API Guide](https://brioi.com/en/articles/kling-4-5-api/?utm_source=skills.sh&utm_medium=skill&utm_campaign=kling-4-5&utm_content=guide) · [Docs](https://brioi.com/en/docs/kling-4-5-preview-video-generation/?utm_source=skills.sh&utm_medium=skill&utm_campaign=kling-4-5&utm_content=docs)

## Usage

```bash
export BRIOI_API_KEY="sk-your-brioi-key"
node brioi.mjs generate kling-4.5-preview \
  --prompt "Drone pull-back over misty Norwegian fjord at sunrise, crisp water reflections" \
  --duration 5 --resolution 480p --aspect 16:9 --out kling-draft.mp4
```
