---
name: seedance-2-5
description: "Generate 4-30s audiovisual video (480p, 720p, 1080p, 4K) with ByteDance Seedance 2.5 on Brioi from $0.04824/s (480p) / $0.10872/s (720p) / $0.26928/s (1080p) with automated real-face portrait clearance and unified ref[] array — up to 2-11x cheaper than $0.53/s RunComfy. Triggers on \"seedance 2.5\", \"seedance api\", \"reference to video\", \"seedance portrait\", or \"4k video api\"."
license: MIT
compatibility: Node.js 20+ (zero external dependencies)
allowed-tools: Bash(brioi *) Bash(node *) Bash(curl *)
metadata:
  author: brioi
  homepage: https://brioi.com/en/
  synced: "2026-12-30"
---

# ByteDance Seedance 2.5 Video API (Brioi)

4–30s audiovisual video generation across `480p` / `720p` / `1080p` / `4k` with automated background real-face portrait clearance and unified `ref[]` multimodal references.

- Live rate (2026-12-30): **480p $0.04824/s · 720p $0.10872/s · 1080p $0.26928/s** (From $0.0483 / sec (¥0.3216 CNY)) — compare against RunComfy's `$0.53/counted-sec` (`$2.65–$5.30` per 5s clip).
- Playground & docs: [Seedance 2.5](https://brioi.com/en/models/seedance-2-5/?utm_source=skills.sh&utm_medium=skill&utm_campaign=seedance-2-5&utm_content=model) · [API Docs](https://brioi.com/en/docs/seedance-2-5/?utm_source=skills.sh&utm_medium=skill&utm_campaign=seedance-2-5&utm_content=docs)

## Recommended Draft-Then-Master Workflow

1. Iterate prompts & camera motion cheaply at `--resolution 480p` (`~$0.241` for 5s).
2. Lock final delivery at `--resolution 1080p` or `4k`.

```bash
export BRIOI_API_KEY="sk-your-brioi-key"
node brioi.mjs generate seedance-2-5 \
  --prompt "Cinematic tracking shot of a fashion model walking down Milan colonnade at golden hour" \
  --duration 5 --resolution 480p --aspect 16:9 \
  --ref https://example.com/portrait.jpg --role first_frame \
  --out draft.mp4
```

## Critical Schema Rules

- Always use `resolution` (`480p`/`720p`/`1080p`/`4k`) + `aspect_ratio` — **never** pass `size`.
- Pass public HTTPS URLs via `ref: [{type: "image"|"video"|"audio", url, role?: "first_frame"|"last_frame"}]`.
- Poll `GET https://vip.brioi.com/v1/videos/{id}` until `status === "completed"`.
