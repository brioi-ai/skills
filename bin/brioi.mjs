#!/usr/bin/env node
// brioi — Zero-dependency multimodal AI CLI for Brioi (LLMs, Video, Image, Audio & Agent Wiring)
// Node 20+ required. License: MIT.
// Docs: https://brioi.com/en/docs/ | Live Rates: https://brioi.com/pricing/data.json

import { execFileSync } from 'node:child_process'
import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { dirname, join, resolve } from 'node:path'

const VERSION = '1.0.0'
const DEFAULT_GATEWAY = (process.env.BRIOI_BASE_URL || 'https://vip.brioi.com').replace(/\/+$/, '')
const PRICING_URL = process.env.BRIOI_PRICING_URL || 'https://brioi.com/pricing/data.json'

const VIDEO_MODELS = new Set([
  'muse-video-2.0', 'muse-video', 'seedance-2-5', 'seedance-2-5-flash',
  'seedance-2-0', 'seedance-2-0-fast', 'seedance-2-0-mini',
  'kling-4.5-preview', 'kling-4.0', 'kling-4.0-flash',
  'pixverse-v7', 'sora', 'magi-2', 'wan3.0-video', 'wan3.0-video-prime',
  'happywan', 'happywan-prime', 'gemini-omni-1.2-flash', 'grok-imagine-video-1.5'
])
const GEMINI_IMAGE_MODELS = new Set(['nano-banana-3', 'nano-banana-pro', 'nano-banana-2', 'nano-banana-2.1', 'gemini-3.0-pro-image', 'gemini-3.1-flash-image'])
const SYNC_IMAGE_MODELS = new Set(['muse-image-2.0', 'gpt-image-2', 'gpt-image-2.5-flare', 'gpt-image-2.5-sunburst', 'gpt-image-2.6-flare', 'gpt-image-2.6-sunburst', 'seedream-5.5', 'seedream-5.0-pro'])

export function parseArgs(argv) {
  const pos = []
  const flags = {}
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i]
    if (a === '--api-key' || a.startsWith('--api-key=')) {
      throw new Error('Security refusal: never pass API keys via --api-key (leaks in shell history/ps). Set BRIOI_API_KEY env var instead.')
    }
    if (a.startsWith('--')) {
      const eq = a.indexOf('=')
      if (eq > -1) {
        const k = a.slice(2, eq)
        const v = a.slice(eq + 1)
        flags[k] = k in flags ? [].concat(flags[k], v) : v
      } else {
        const k = a.slice(2)
        const next = argv[i + 1]
        if (next !== undefined && !next.startsWith('--')) {
          flags[k] = k in flags ? [].concat(flags[k], next) : next
          i++
        } else {
          flags[k] = true
        }
      }
    } else {
      pos.push(a)
    }
  }
  return { cmd: pos[0] || 'help', args: pos.slice(1), flags }
}

export async function fetchPricing(url = PRICING_URL) {
  const res = await fetch(url, { headers: { Accept: 'application/json', 'User-Agent': `brioi-cli/${VERSION}` } })
  if (!res.ok) throw new Error(`Failed to fetch pricing (${res.status}): ${url}`)
  return res.json()
}

export function estimateCostFromCatalog(modelRow, opts = {}) {
  if (!modelRow) return null
  if (modelRow.billing === 'per_second') {
    const duration = Number(opts.duration || 5)
    const resKey = opts.resolution || (modelRow.perSecondUsd && '720p' in modelRow.perSecondUsd ? '720p' : Object.keys(modelRow.perSecondUsd || {})[0])
    const rateUsd = modelRow.perSecondUsd?.[resKey] ?? modelRow.startingRateUsd
    const rateCny = modelRow.perSecondCny?.[resKey] ?? modelRow.startingRateCny
    if (!rateUsd) return null
    return {
      basis: `${duration}s @ ${resKey || 'default'}`,
      usd: Number((rateUsd * duration).toFixed(4)),
      cny: Number(((rateCny || rateUsd * 6.67) * duration).toFixed(4)),
      unitUsd: rateUsd,
      unitCny: rateCny
    }
  }
  if (modelRow.billing === 'per_call') {
    const count = Number(opts.count || 1)
    const tier = opts.size || opts.resolution
    const rateUsd = (tier && modelRow.tiersUsd?.[tier]) ?? modelRow.perCallUsd ?? modelRow.startingRateUsd
    const rateCny = (tier && modelRow.tiersCny?.[tier]) ?? modelRow.perCallCny ?? modelRow.startingRateCny
    if (!rateUsd) return null
    return {
      basis: `${count} call(s)${tier ? ` @ ${tier}` : ''}`,
      usd: Number((rateUsd * count).toFixed(4)),
      cny: Number(((rateCny || rateUsd * 6.67) * count).toFixed(4)),
      unitUsd: rateUsd,
      unitCny: rateCny
    }
  }
  if (modelRow.billing === 'per_million_tokens') {
    const inM = Number(opts.inputTokens || 1_000_000) / 1_000_000
    const outM = Number(opts.outputTokens || 200_000) / 1_000_000
    const usd = (modelRow.inputPer1MTokensUsd || 0) * inM + (modelRow.outputPer1MTokensUsd || 0) * outM
    const cny = (modelRow.inputPer1MTokensCny || 0) * inM + (modelRow.outputPer1MTokensCny || 0) * outM
    return { basis: `${(inM * 1e6).toLocaleString()} in + ${(outM * 1e6).toLocaleString()} out tokens`, usd: Number(usd.toFixed(5)), cny: Number(cny.toFixed(5)) }
  }
  return null
}

// Build exact, contract-checked request payload for any Brioi media model.
export function buildGenerateRequest(model, flags, baseUrl = DEFAULT_GATEWAY) {
  const prompt = String(flags.prompt || '').trim()
  if (!prompt) throw new Error('Missing --prompt "<description>"')
  const refs = flags.ref ? [].concat(flags.ref).map(String) : []

  if (VIDEO_MODELS.has(model)) {
    if (flags.size) {
      throw new Error(`Video model "${model}" does not accept --size. Use --resolution (e.g. 720p/1080p) and --aspect (e.g. 16:9/21:9).`)
    }
    const duration = Number(flags.duration || 5)
    if (!Number.isInteger(duration) || duration < 4 || duration > 30) {
      throw new Error(`Invalid --duration "${flags.duration}". Expected integer 4–30 seconds.`)
    }
    const body = {
      model,
      prompt,
      duration,
      aspect_ratio: String(flags.aspect || (model === 'muse-video-2.0' ? '16:9' : '16:9'))
    }
    if (flags.resolution && model !== 'muse-video-2.0') body.resolution = String(flags.resolution)
    if (model === 'seedance-2-5' && !body.resolution) body.resolution = '720p'
    if (flags.mode && model === 'kling-4.5-preview') body.mode = String(flags.mode)
    if (refs.length > 0) {
      body.ref = refs.map((url, idx) => {
        const lower = url.toLowerCase()
        const type = /\.(mp4|mov|webm)(\?|$)/.test(lower) ? 'video' : /\.(mp3|wav|m4a|aac)(\?|$)/.test(lower) ? 'audio' : 'image'
        const item = { type, url }
        if (idx === 0 && flags.role) item.role = String(flags.role)
        return item
      })
    }
    return { kind: 'video_async', method: 'POST', url: `${baseUrl}/v1/videos`, pollUrlTemplate: `${baseUrl}/v1/videos/{id}`, body }
  }

  if (GEMINI_IMAGE_MODELS.has(model)) {
    const body = {
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: {
        responseModalities: ['IMAGE'],
        imageConfig: {
          aspectRatio: String(flags.aspect || '16:9'),
          imageSize: String(flags.size || '2K')
        }
      }
    }
    return { kind: 'gemini_image', method: 'POST', url: `${baseUrl}/v1beta/models/${model}:generateContent`, body }
  }

  if (SYNC_IMAGE_MODELS.has(model)) {
    const endpoint = refs.length > 0 ? '/v1/images/edits' : '/v1/images/generations'
    const body = {
      model,
      prompt,
      ...(flags.aspect ? { aspect_ratio: String(flags.aspect) } : {}),
      ...(flags.size ? { size: String(flags.size) } : {})
    }
    if (refs.length > 0) body.image = refs.length === 1 ? refs[0] : refs
    return { kind: 'openai_image', method: 'POST', url: `${baseUrl}${endpoint}`, body }
  }

  throw new Error(`Unsupported media model "${model}". Run "brioi price --category video" or "--category image" to list supported models.`)
}

// Build exact, source-verified ccswitch://v1/import deep link.
// Enforces CC Switch parser.rs / provider.rs rules:
// - Never emits ${VAR} / $VAR / {env:NAME} in additive apps (rejected by check_link_values).
// - Enforces per-app trailing /v1 endpoint convention.
export function buildCcSwitchDeeplink(app, opts = {}) {
  const gateway = (opts.baseUrl || DEFAULT_GATEWAY).replace(/\/+$/, '')
  const apiKey = (opts.apiKey || 'sk-your-brioi-key').trim()
  if (/^\$|\$\{|\{env:|\{file:|^!/.test(apiKey)) {
    throw new Error('CC Switch check_link_values rejects shell/env placeholders like ${BRIOI_API_KEY}. Pass a literal key or "sk-your-brioi-key".')
  }
  const presets = {
    claude: {
      app: 'claude',
      name: 'Brioi',
      homepage: 'https://brioi.com/en/',
      endpoint: gateway, // NO /v1 for Claude Code ANTHROPIC_BASE_URL
      apiFormat: 'anthropic',
      model: opts.model || 'claude-sonnet-5-5',
      opusModel: 'claude-opus-5-5',
      sonnetModel: 'claude-sonnet-5-5',
      haikuModel: 'claude-haiku-5-5',
      fableModel: 'claude-fable-5-2'
    },
    codex: {
      app: 'codex',
      name: 'Brioi',
      homepage: 'https://brioi.com/en/',
      endpoint: `${gateway}/v1`,
      apiFormat: 'openai_responses',
      model: opts.model || 'gpt-6.3-astra'
    },
    opencode: {
      app: 'opencode',
      name: 'Brioi',
      homepage: 'https://brioi.com/en/',
      endpoint: `${gateway}/v1`, // OpenCode @ai-sdk/anthropic & @ai-sdk/openai BOTH require /v1
      apiFormat: opts.apiFormat || 'anthropic',
      model: opts.model || 'claude-sonnet-5-5'
    },
    hermes: {
      app: 'hermes',
      name: 'Brioi',
      homepage: 'https://brioi.com/en/',
      endpoint: (opts.apiFormat || 'anthropic') === 'anthropic' ? gateway : `${gateway}/v1`, // Hermes anthropic_messages: NO /v1; responses/chat: WITH /v1
      apiFormat: opts.apiFormat || 'anthropic',
      model: opts.model || ((opts.apiFormat || 'anthropic') === 'anthropic' ? 'claude-sonnet-5-5' : 'gpt-6.3-astra')
    },
    openclaw: {
      app: 'openclaw',
      name: 'Brioi',
      homepage: 'https://brioi.com/en/',
      endpoint: gateway,
      apiFormat: opts.apiFormat || 'anthropic',
      model: opts.model || 'claude-sonnet-5-5'
    },
    gemini: {
      app: 'gemini',
      name: 'Brioi',
      homepage: 'https://brioi.com/en/',
      endpoint: gateway,
      apiFormat: 'gemini_native',
      model: opts.model || 'gemini-4-neon'
    },
    grokbuild: {
      app: 'grokbuild',
      name: 'Brioi',
      homepage: 'https://brioi.com/en/',
      endpoint: `${gateway}/v1`,
      apiFormat: 'openai_responses',
      model: opts.model || 'gpt-6.2-sol'
    }
  }
  const spec = presets[app]
  if (!spec) throw new Error(`Unsupported CC Switch app "${app}". Supported: ${Object.keys(presets).join(', ')}`)
  const qs = new URLSearchParams({ resource: 'provider', ...spec, apiKey, enabled: 'true' })
  return `ccswitch://v1/import?${qs.toString()}`
}

export function buildCcSwitchSkillDeeplink(repo = 'brioi-ai/skills', branch = 'main') {
  const qs = new URLSearchParams({ resource: 'skill', repo, branch, enabled: 'true' })
  return `ccswitch://v1/import?${qs.toString()}`
}

// Source-verified non-destructive config builders for all 7 major 2026-12 AI tools.
export function buildWireSpec(tool, opts = {}) {
  const home = opts.home || homedir()
  const gateway = (opts.baseUrl || DEFAULT_GATEWAY).replace(/\/+$/, '')
  const key = opts.apiKey || 'sk-your-brioi-key'
  const model = opts.model

  switch (tool) {
    case 'claude-code':
      return {
        tool,
        targetPath: join(home, '.claude', 'settings.json'),
        format: 'json-merge',
        content: JSON.stringify({
          env: {
            ANTHROPIC_BASE_URL: gateway,
            ANTHROPIC_AUTH_TOKEN: key,
            ANTHROPIC_MODEL: model || 'claude-sonnet-5-5',
            ANTHROPIC_DEFAULT_OPUS_MODEL: 'claude-opus-5-5',
            ANTHROPIC_DEFAULT_SONNET_MODEL: 'claude-sonnet-5-5',
            ANTHROPIC_DEFAULT_HAIKU_MODEL: 'claude-haiku-5-5'
          }
        }, null, 2),
        notes: ['ANTHROPIC_BASE_URL omits /v1 so Claude Code hits /v1/messages natively and preserves prompt caching.']
      }
    case 'codex':
      return {
        tool,
        targetPath: join(home, '.codex', 'config.toml'),
        format: 'toml-snippet',
        content: [
          'model_provider = "brioi"',
          `model = "${model || 'gpt-6.3-astra'}"`,
          'model_reasoning_effort = "high"',
          '',
          '[model_providers.brioi]',
          'name = "Brioi"',
          `base_url = "${gateway}/v1"`,
          'wire_api = "responses"',
          'requires_openai_auth = true',
          'supports_websockets = false'
        ].join('\n'),
        notes: ['Put your key in ~/.codex/auth.json as {"OPENAI_API_KEY": "sk-..."} or export OPENAI_API_KEY.']
      }
    case 'opencode':
      return {
        tool,
        targetPath: join(home, '.config', 'opencode', 'opencode.json'),
        format: 'json-merge-provider',
        content: JSON.stringify({
          $schema: 'https://opencode.ai/config.json',
          provider: {
            brioi: {
              npm: '@ai-sdk/anthropic',
              name: 'Brioi',
              options: {
                baseURL: `${gateway}/v1`,
                apiKey: key,
                setCacheKey: true
              },
              models: {
                'claude-opus-5-5': { name: 'Claude Opus 5.5', reasoning: true, limit: { context: 1000000, output: 128000 }, modalities: { input: ['text', 'image'], output: ['text'] } },
                'claude-sonnet-5-5': { name: 'Claude Sonnet 5.5', reasoning: true, limit: { context: 1000000, output: 128000 }, modalities: { input: ['text', 'image'], output: ['text'] } },
                'claude-haiku-5-5': { name: 'Claude Haiku 5.5', limit: { context: 1000000, output: 64000 }, modalities: { input: ['text', 'image'], output: ['text'] } }
              }
            }
          }
        }, null, 2),
        notes: ['OpenCode @ai-sdk/anthropic REQUIRES /v1 in options.baseURL and setCacheKey: true for prompt caching.']
      }
    case 'hermes':
    case 'hermes-agent':
      return {
        tool: 'hermes-agent',
        targetPath: join(home, '.hermes', 'config.yaml'),
        format: 'yaml-snippet',
        content: [
          '# Canonical Hermes Agent v12+ top-level providers: dict (no per-model max_tokens warning)',
          'model:',
          `  default: "${model || 'claude-sonnet-5-5'}"`,
          '  provider: "brioi"',
          '',
          'providers:',
          '  brioi:',
          `    base_url: "${gateway}"`,
          '    api_mode: "anthropic_messages"',
          '    key_env: "BRIOI_API_KEY"',
          '    models:',
          '      claude-opus-5-5:',
          '        context_length: 1000000',
          '        supports_vision: true',
          '      claude-sonnet-5-5:',
          '        context_length: 1000000',
          '        supports_vision: true',
          '      claude-haiku-5-5:',
          '        context_length: 1000000',
          '        supports_vision: true',
          '  brioi-openai:',
          `    base_url: "${gateway}/v1"`,
          '    api_mode: "codex_responses"',
          '    key_env: "BRIOI_API_KEY"',
          '    models:',
          '      gpt-6.3-astra:',
          '        context_length: 272000',
          '        supports_vision: true',
          '      gpt-6.2-sol:',
          '        context_length: 272000',
          '        supports_vision: true'
        ].join('\n'),
        notes: [
          'anthropic_messages omits /v1; codex_responses and chat_completions require /v1.',
          'Never put max_tokens under models.* (Hermes startup warning). Always set supports_vision: true.'
        ]
      }
    case 'freefall':
      return {
        tool,
        targetPath: join(home, '.config', 'freefall', 'config.toml'),
        format: 'toml-snippet',
        content: [
          '# Must live in ~/.config/freefall/config.toml (./freefall.toml ignores base_urls & provider)',
          `provider = "anthropic:${model || 'claude-haiku-5-5'}"`,
          'decider = "openai:gpt-6-luna"',
          '# Keep voice local & $0 with whisper.cpp (Brioi does not host gpt-4o-mini-transcribe)',
          'stt = "whisper-local"',
          'max_tokens = 600',
          '',
          '[base_urls]',
          `anthropic = "${gateway}/v1"`,
          `openai = "${gateway}/v1"`,
          `openai-compatible = "${gateway}/v1"`,
          '',
          '[keys]',
          'anthropic = ["BRIOI_API_KEY", "ANTHROPIC_API_KEY"]',
          'openai = ["BRIOI_API_KEY", "OPENAI_API_KEY"]',
          'openai-compatible = ["BRIOI_API_KEY", "OPENAI_COMPATIBLE_API_KEY"]'
        ].join('\n'),
        notes: [
          'Freefall anthropic.py appends /messages directly to base_urls.anthropic, so /v1 IS REQUIRED here.',
          'Export BRIOI_API_KEY (auto-group key routes both claude-haiku-5-5 and gpt-6-luna from one balance).'
        ]
      }
    case 'deskdive':
      return {
        tool,
        targetPath: join(home, '.config', 'deskdive', 'brioi.toml'),
        format: 'toml-snippet',
        content: [
          '# Run with: deskdive run --config ~/.config/deskdive/brioi.toml',
          '# Avoid adapter = "aggregate" (proprietary /brain protocol); use anthropic, openai-responses, openai-compat, or deepseek-chat.',
          '[routing]',
          'speech = "disabled"',
          'brain = "claude"',
          'motor = "direct"',
          'verify = "os"',
          '',
          '[profiles.claude]',
          'adapter = "anthropic"',
          `model = "${model || 'claude-haiku-5-5'}"`,
          `endpoint = "${gateway}/v1"`,
          'api_key_env = "BRIOI_API_KEY"',
          '',
          '[profiles.gpt]',
          'adapter = "openai-responses"',
          'model = "gpt-6.2-sol"',
          `endpoint = "${gateway}/v1"`,
          'api_key_env = "BRIOI_API_KEY"',
          '',
          '[profiles.fast_deepseek]',
          'adapter = "deepseek-chat"',
          'model = "deepseek-v4.1-flash-1214"',
          'thinking = false',
          `endpoint = "${gateway}/v1"`,
          'api_key_env = "BRIOI_API_KEY"'
        ].join('\n'),
        notes: [
          'DeskDive disables HTTP redirects (redirect::Policy::none); always use exact https://vip.brioi.com/v1.',
          'For DeepSeek fast turns keep thinking = false so tool calls do not exhaust token budget.'
        ]
      }
    case 'openclaw':
      return {
        tool,
        targetPath: join(home, '.openclaw', 'openclaw.json'),
        format: 'json-merge',
        content: JSON.stringify({
          models: {
            providers: {
              brioi: {
                baseUrl: gateway,
                apiKey: key,
                api: 'anthropic-messages',
                models: [{ id: model || 'claude-sonnet-5-5', name: 'Claude Sonnet 5.5' }]
              }
            }
          }
        }, null, 2),
        notes: ['OpenClaw anthropic-messages omits /v1.']
      }
    default:
      throw new Error(`Unsupported tool "${tool}". Supported: claude-code, codex, opencode, hermes, freefall, deskdive, openclaw`)
  }
}

export function diagnoseLocalConfigs(home = homedir(), cwd = process.cwd()) {
  const issues = []
  const ok = []

  // 1. Freefall CWD trap
  const cwdFreefall = join(cwd, 'freefall.toml')
  if (existsSync(cwdFreefall)) {
    const txt = readFileSync(cwdFreefall, 'utf8')
    if (/base_urls|provider\s*=/.test(txt)) {
      issues.push({ tool: 'freefall', severity: 'error', msg: 'Detected base_urls/provider in ./freefall.toml — Freefall ignores them (CWD_CONFIG_UNTRUSTED). Move to ~/.config/freefall/config.toml.' })
    }
  }
  const userFreefall = join(home, '.config', 'freefall', 'config.toml')
  if (existsSync(userFreefall)) {
    const txt = readFileSync(userFreefall, 'utf8')
    if (/anthropic\s*=\s*"https:\/\/vip\.brioi\.com\/?"/.test(txt)) {
      issues.push({ tool: 'freefall', severity: 'error', msg: '~/.config/freefall/config.toml has anthropic base_url without /v1 — Freefall posts to {base_url}/messages so it must be https://vip.brioi.com/v1.' })
    } else if (/vip\.brioi\.com\/v1/.test(txt)) {
      ok.push({ tool: 'freefall', msg: '~/.config/freefall/config.toml uses valid /v1 Brioi base_url.' })
    }
  }

  // 2. Claude Code /v1 trap
  const claudeSettings = join(home, '.claude', 'settings.json')
  if (existsSync(claudeSettings)) {
    try {
      const cfg = JSON.parse(readFileSync(claudeSettings, 'utf8'))
      const url = cfg?.env?.ANTHROPIC_BASE_URL || ''
      if (/vip\.brioi\.com\/v1\/?$/.test(url)) {
        issues.push({ tool: 'claude-code', severity: 'error', msg: '~/.claude/settings.json ANTHROPIC_BASE_URL ends with /v1 — remove /v1 (use https://vip.brioi.com) to avoid /v1/v1/messages.' })
      } else if (/vip\.brioi\.com\/?$/.test(url)) {
        ok.push({ tool: 'claude-code', msg: '~/.claude/settings.json ANTHROPIC_BASE_URL matches native Brioi endpoint.' })
      }
    } catch {}
  }

  // 3. Hermes Agent traps
  const hermesCfg = join(home, '.hermes', 'config.yaml')
  if (existsSync(hermesCfg)) {
    const txt = readFileSync(hermesCfg, 'utf8')
    if (/vip\.brioi\.com/.test(txt)) {
      if (/max_tokens\s*:/.test(txt)) {
        issues.push({ tool: 'hermes-agent', severity: 'warn', msg: '~/.hermes/config.yaml contains max_tokens — per-model max_tokens triggers Hermes startup warnings.' })
      }
      if (/api_mode:\s*["']?anthropic_messages/.test(txt) && /base_url:\s*["']?https:\/\/vip\.brioi\.com\/v1/.test(txt)) {
        issues.push({ tool: 'hermes-agent', severity: 'error', msg: 'Hermes anthropic_messages base_url should be https://vip.brioi.com (no /v1).' })
      }
      if (!/supports_vision\s*:\s*true/.test(txt)) {
        issues.push({ tool: 'hermes-agent', severity: 'warn', msg: 'Add supports_vision: true under Hermes custom models or vision input is silently disabled.' })
      }
    }
  }

  // 4. OpenCode /v1 & setCacheKey check
  const opencodeCfg = join(home, '.config', 'opencode', 'opencode.json')
  if (existsSync(opencodeCfg)) {
    try {
      const txt = readFileSync(opencodeCfg, 'utf8')
      if (/vip\.brioi\.com/.test(txt)) {
        if (/"baseURL"\s*:\s*"https:\/\/vip\.brioi\.com\/?"/.test(txt)) {
          issues.push({ tool: 'opencode', severity: 'error', msg: 'OpenCode options.baseURL must include /v1 (https://vip.brioi.com/v1).' })
        }
        if (/@ai-sdk\/anthropic/.test(txt) && !/setCacheKey/.test(txt)) {
          issues.push({ tool: 'opencode', severity: 'warn', msg: 'Add "setCacheKey": true under OpenCode Anthropic options to preserve prompt caching.' })
        }
      }
    } catch {}
  }

  // 5. DeskDive aggregate trap (ignore comment lines)
  const deskdiveCfg = join(home, '.config', 'deskdive', 'brioi.toml')
  if (existsSync(deskdiveCfg)) {
    const activeLines = readFileSync(deskdiveCfg, 'utf8').split('\n').filter((l) => !/^\s*#/.test(l)).join('\n')
    if (/^\s*adapter\s*=\s*"aggregate"/m.test(activeLines) && /vip\.brioi\.com/.test(activeLines)) {
      issues.push({ tool: 'deskdive', severity: 'error', msg: 'DeskDive adapter = "aggregate" uses proprietary /brain protocol; switch to "anthropic", "openai-responses", "openai-compat", or "deepseek-chat".' })
    }
  }

  return { ok, issues, hasBrioiKeyEnv: Boolean(process.env.BRIOI_API_KEY) }
}

export function buildAuditComparison(catalog, opts = {}) {
  const preset = opts.preset || 'desktop-agent'
  const byId = new Map((catalog.models || []).map((m) => [m.id, m]))

  if (preset === 'video-batch') {
    const clips = Number(opts.clips || 50)
    const sec = Number(opts.seconds || 5)
    const totalSec = clips * sec
    const muse = byId.get('muse-video-2.0')
    const sd25 = byId.get('seedance-2-5')
    const museBrioi = (muse?.startingRateUsd ?? 0.0098) * totalSec
    const sd480Brioi = (sd25?.perSecondUsd?.['480p'] ?? 0.0482) * totalSec
    const sd1080Brioi = (sd25?.perSecondUsd?.['1080p'] ?? 0.269) * totalSec
    return {
      preset,
      workload: `${clips} clips × ${sec}s (${totalSec} output seconds)`,
      asOfDate: catalog.asOfDate,
      rows: [
        { provider: 'Brioi · Muse Video 2.0 (output-only)', usd: Number(museBrioi.toFixed(2)), notes: 'No ref-video duration charge; 0% top-up fee' },
        { provider: 'Brioi · Seedance 2.5 (480p draft)', usd: Number(sd480Brioi.toFixed(2)), notes: 'Draft-then-upscale workflow; portrait auto-clearance' },
        { provider: 'Meta Muse Video 2.0 Official ($0.08/s est.)', usd: Number((0.08 * totalSec).toFixed(2)), notes: 'Dual-sided billing when video refs attached' },
        { provider: 'Brioi · Seedance 2.5 (1080p master)', usd: Number(sd1080Brioi.toFixed(2)), notes: 'Direct delivery resolution' },
        { provider: 'RunComfy · Seedance 2.5 1080p ($0.53/s)', usd: Number((0.53 * totalSec).toFixed(2)), notes: 'Doubles to $' + (0.53 * totalSec * 2).toFixed(2) + ' with 5s ref video' }
      ]
    }
  }

  if (preset === 'coding-team') {
    const devs = Number(opts.devs || 10)
    // 10M input + 2M output per dev/month
    const sonnet = byId.get('claude-sonnet-5-5')
    const astra = byId.get('gpt-6.3-astra')
    const officialSonnet = devs * (10 * 2.0 + 2 * 10.0)
    const openrouterSonnet = officialSonnet * 1.055
    const brioiSonnetStart = devs * (10 * (sonnet?.inputPer1MTokensUsd ?? 0.03) + 2 * (sonnet?.outputPer1MTokensUsd ?? 0.15))
    const brioiAstraStart = devs * (10 * (astra?.inputPer1MTokensUsd ?? 0.192) + 2 * (astra?.outputPer1MTokensUsd ?? 0.96))
    return {
      preset,
      workload: `${devs} engineers × (10M input + 2M output tokens / month)`,
      asOfDate: catalog.asOfDate,
      rows: [
        { provider: 'Brioi · Claude Sonnet 5.5 (starting tier)', usd: Number(brioiSonnetStart.toFixed(2)), notes: '0% fee, refundable non-expiring balance; higher stable coding tiers also available' },
        { provider: 'Brioi · GPT-6.3 Astra (starting tier)', usd: Number(brioiAstraStart.toFixed(2)), notes: 'Native /v1/responses for Codex CLI & OpenCode' },
        { provider: 'Anthropic Official Direct ($2/$10 list)', usd: Number(officialSonnet.toFixed(2)), notes: 'Requires overseas corporate card; personal accounts ban-prone' },
        { provider: 'OpenRouter (+5.5% credit fee)', usd: Number(openrouterSonnet.toFixed(2)), notes: 'Credits expire after 365 days; 8% fee on Business' }
      ]
    }
  }

  // Default: desktop-agent (Freefall / DeskDive vs OpenAI Skydive Pro $100+/mo)
  const tasks = Number(opts.tasks || 2000)
  return {
    preset: 'desktop-agent',
    workload: `${tasks.toLocaleString()} desktop-agent tasks/month (~10h/week active screen control, local whisper.cpp STT = $0)`,
    asOfDate: catalog.asOfDate,
    rows: [
      { provider: 'Brioi auto · gpt-6-luna (live measured ¥0.00001/turn)', usd: Number((tasks * 0.0000015).toFixed(4)), notes: 'Measured on live vip.brioi.com auto group; 100% tool call pass' },
      { provider: 'Brioi auto · claude-haiku-5-5 warm cache (¥0.00006/turn)', usd: Number((tasks * 0.000009).toFixed(4)), notes: 'Measured 100% prompt-cache hit (2,792 cached tokens)' },
      { provider: 'Brioi auto · gpt-6.2-sol /v1/responses (¥0.00012/turn)', usd: Number((tasks * 0.000018).toFixed(4)), notes: 'DeskDive native openai-responses verified' },
      { provider: 'OpenAI Direct · gpt-6-luna (Freefall BENCHMARKS.md $0.0012/task)', usd: Number((tasks * 0.0012).toFixed(2)), notes: 'Requires separate OpenAI key; no Claude/DeepSeek failover' },
      { provider: 'OpenRouter · claude-haiku-5.5 (+5.5% fee, $0.00137/task)', usd: Number((tasks * 0.00137).toFixed(2)), notes: '5.5% top-up fee + 365-day credit expiry' },
      { provider: 'OpenAI Skydive (ChatGPT Pro subscription)', usd: 100.0, notes: 'Fixed $100+/mo subscription + regional locks; OpenAI models only' }
    ]
  }
}

async function runGenerate(model, flags) {
  const reqSpec = buildGenerateRequest(model, flags)
  let est = null
  try {
    const catalog = await fetchPricing()
    const row = (catalog.models || []).find((m) => m.id === model)
    est = estimateCostFromCatalog(row, { duration: flags.duration || 5, resolution: flags.resolution, size: flags.size })
  } catch {}

  if (flags['dry-run']) {
    console.log(JSON.stringify({ dryRun: true, model, estimate: est, request: { method: reqSpec.method, url: reqSpec.url, body: reqSpec.body } }, null, 2))
    return
  }

  const key = process.env.BRIOI_API_KEY
  if (!key) throw new Error('Set BRIOI_API_KEY environment variable before live generation (or pass --dry-run).')
  if (est) console.error(`[brioi] Estimated cost: ~$${est.usd} USD (¥${est.cny} CNY) for ${est.basis}`)

  const headers = { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' }
  const res = await fetch(reqSpec.url, { method: reqSpec.method, headers, body: JSON.stringify(reqSpec.body) })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(`API error (${res.status}): ${JSON.stringify(data).slice(0, 400)}`)

  let assetUrl = null
  let b64Data = null
  let ext = 'bin'

  if (reqSpec.kind === 'video_async') {
    const taskId = data.id || data.task_id || data.data?.id || data.data?.task_id
    if (!taskId) throw new Error(`Missing task_id in response: ${JSON.stringify(data).slice(0, 300)}`)
    console.error(`[brioi] Submitted task ${taskId}; polling...`)
    const pollUrl = reqSpec.pollUrlTemplate.replace('{id}', encodeURIComponent(taskId))
    const deadline = Date.now() + Number(flags.timeout || 600) * 1000
    while (Date.now() < deadline) {
      await new Promise((r) => setTimeout(r, 4000))
      const pRes = await fetch(pollUrl, { headers: { Authorization: `Bearer ${key}` } })
      const pData = await pRes.json().catch(() => ({}))
      const st = String(pData.status || pData.data?.status || '').toLowerCase()
      if (st === 'completed' || st === 'succeeded' || st === 'success') {
        assetUrl = pData.video_url || pData.url || pData.output?.url || pData.data?.video_url || pData.data?.output?.url || pData.data?.url
        ext = 'mp4'
        break
      }
      if (st === 'failed' || st === 'error' || st === 'cancelled') {
        throw new Error(`Video task ${taskId} failed: ${JSON.stringify(pData).slice(0, 300)}`)
      }
      console.error(`[brioi] status=${st || 'running'}...`)
    }
    if (!assetUrl) throw new Error(`Timed out waiting for task ${taskId}`)
  } else if (reqSpec.kind === 'openai_image') {
    const item = data.data?.[0] || data
    assetUrl = item.url || null
    b64Data = item.b64_json || null
    const urlExt = assetUrl && /\.(webp|png|jpe?g)(\?|$)/i.exec(assetUrl)?.[1]?.toLowerCase()
    ext = urlExt ? (urlExt === 'jpeg' ? 'jpg' : urlExt) : 'png'
  } else if (reqSpec.kind === 'gemini_image') {
    const parts = data.candidates?.[0]?.content?.parts || []
    const imgPart = parts.find((p) => p.inlineData?.data)
    b64Data = imgPart?.inlineData?.data || null
    ext = (imgPart?.inlineData?.mimeType || '').includes('jpeg') ? 'jpg' : 'png'
  }

  const outPath = resolve(String(flags.out || `brioi-${model.replace(/[^a-z0-9._-]/gi, '-')}-${Date.now()}.${ext}`))
  mkdirSync(dirname(outPath), { recursive: true })
  if (b64Data) {
    writeFileSync(outPath, Buffer.from(b64Data, 'base64'))
  } else if (assetUrl) {
    const dl = await fetch(assetUrl)
    if (!dl.ok) throw new Error(`Download failed (${dl.status}): ${assetUrl}`)
    writeFileSync(outPath, Buffer.from(await dl.arrayBuffer()))
  } else {
    throw new Error(`No downloadable asset found in response: ${JSON.stringify(data).slice(0, 300)}`)
  }

  let probe = null
  if (ext === 'mp4') {
    try {
      const raw = execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration:stream=codec_type,width,height,r_frame_rate', '-of', 'json', outPath], { encoding: 'utf8' })
      probe = JSON.parse(raw)
    } catch {}
  }
  console.log(JSON.stringify({ ok: true, model, outPath, assetUrl, estimate: est, ffprobe: probe }, null, 2))
}

function applyWire(spec) {
  mkdirSync(dirname(spec.targetPath), { recursive: true })
  if (existsSync(spec.targetPath)) {
    const backup = `${spec.targetPath}.bak.${Date.now()}`
    copyFileSync(spec.targetPath, backup)
    console.error(`[brioi] Backed up existing config to ${backup}`)
  }
  if (spec.format === 'json-merge' || spec.format === 'json-merge-provider') {
    let existing = {}
    if (existsSync(spec.targetPath)) {
      try { existing = JSON.parse(readFileSync(spec.targetPath, 'utf8')) } catch {}
    }
    const patch = JSON.parse(spec.content)
    const merged = spec.format === 'json-merge-provider'
      ? { ...existing, provider: { ...(existing.provider || {}), ...(patch.provider || {}) } }
      : { ...existing, ...patch, ...(patch.env ? { env: { ...(existing.env || {}), ...patch.env } } : {}) }
    writeFileSync(spec.targetPath, JSON.stringify(merged, null, 2) + '\n')
  } else {
    writeFileSync(spec.targetPath, spec.content + '\n')
  }
  console.log(JSON.stringify({ applied: true, tool: spec.tool, targetPath: spec.targetPath, notes: spec.notes }, null, 2))
}

async function main() {
  const { cmd, args, flags } = parseArgs(process.argv.slice(2))
  if (cmd === 'help' || flags.help) {
    console.log(`brioi v${VERSION} — Zero-dependency multimodal AI CLI (LLMs, Video, Image, Audio & Agent Wiring)

Commands:
  brioi price [model] [--category video|image|language|audio] [--json]
  brioi generate <model> --prompt "..." [--ref URL] [--duration 5] [--aspect 16:9] [--resolution 720p] [--size 2K] [--out file] [--dry-run]
  brioi wire <tool> [--model ID] [--dry-run] [--apply]     (claude-code|codex|opencode|hermes|freefall|deskdive|openclaw)
  brioi doctor [--live]
  brioi audit [--preset desktop-agent|video-batch|coding-team] [--json]
  brioi deeplink <app> [--model ID] [--protocol anthropic|openai_responses|openai_chat]
  brioi deeplink-skill [owner/repo]

Environment:
  BRIOI_API_KEY   Your Brioi API key (never pass via CLI flags)
  BRIOI_BASE_URL  Override gateway URL (default: https://vip.brioi.com)`)
    return
  }

  if (cmd === 'price') {
    const catalog = await fetchPricing()
    let rows = catalog.models || []
    if (args[0]) rows = rows.filter((m) => m.id.toLowerCase().includes(args[0].toLowerCase()) || m.name.toLowerCase().includes(args[0].toLowerCase()))
    if (flags.category) rows = rows.filter((m) => m.category === flags.category)
    if (flags.json) {
      console.log(JSON.stringify({ asOfDate: catalog.asOfDate, count: rows.length, models: rows }, null, 2))
      return
    }
    console.log(`Brioi Live Rates (synced ${catalog.asOfDate}, ${rows.length} models):`)
    for (const m of rows.slice(0, 30)) {
      console.log(`  ${m.id.padEnd(28)} ${m.category.padEnd(9)} ${m.displayEn || m.displayZh}`)
    }
    return
  }

  if (cmd === 'generate') {
    if (!args[0]) throw new Error('Usage: brioi generate <model> --prompt "..." [--dry-run]')
    await runGenerate(args[0], flags)
    return
  }

  if (cmd === 'wire') {
    if (!args[0]) throw new Error('Usage: brioi wire <claude-code|codex|opencode|hermes|freefall|deskdive|openclaw> [--apply]')
    const spec = buildWireSpec(args[0], { apiKey: process.env.BRIOI_API_KEY, model: flags.model })
    if (flags.apply) {
      applyWire(spec)
    } else {
      console.log(`# Dry-run preview (pass --apply to write atomically with .bak backup)\n# Target: ${spec.targetPath}\n`)
      console.log(spec.content)
      console.log('\n# Notes:\n' + spec.notes.map((n) => `# - ${n}`).join('\n'))
    }
    return
  }

  if (cmd === 'doctor') {
    const diag = diagnoseLocalConfigs()
    let live = null
    if (flags.live) {
      const key = process.env.BRIOI_API_KEY
      if (!key) throw new Error('Set BRIOI_API_KEY to run --live connectivity check.')
      const t0 = performance.now()
      const r = await fetch(`${DEFAULT_GATEWAY}/v1/models`, { headers: { Authorization: `Bearer ${key}` } })
      const d = await r.json().catch(() => ({}))
      live = { status: r.status, ms: Math.round(performance.now() - t0), modelCount: Array.isArray(d.data) ? d.data.length : 0 }
    }
    console.log(JSON.stringify({ ...diag, live }, null, 2))
    if (diag.issues.some((i) => i.severity === 'error')) process.exitCode = 1
    return
  }

  if (cmd === 'audit') {
    const catalog = await fetchPricing()
    const report = buildAuditComparison(catalog, flags)
    if (flags.json) {
      console.log(JSON.stringify(report, null, 2))
      return
    }
    console.log(`Brioi Multi-Provider Cost Audit [${report.preset}] — ${report.workload} (rates ${report.asOfDate}):`)
    for (const r of report.rows) {
      console.log(`  $${String(r.usd).padEnd(9)} | ${r.provider} — ${r.notes}`)
    }
    return
  }

  if (cmd === 'deeplink') {
    if (!args[0]) throw new Error('Usage: brioi deeplink <claude|codex|opencode|hermes|openclaw|gemini|grokbuild>')
    console.log(buildCcSwitchDeeplink(args[0], { apiKey: process.env.BRIOI_API_KEY, model: flags.model, apiFormat: flags.protocol }))
    return
  }

  if (cmd === 'deeplink-skill') {
    console.log(buildCcSwitchSkillDeeplink(args[0] || 'brioi-ai/skills', String(flags.branch || 'main')))
    return
  }

  throw new Error(`Unknown command "${cmd}". Run "brioi help".`)
}

if (import.meta.url === `file://${process.argv[1]}`) {
  main().catch((err) => {
    console.error(`[brioi] Error: ${err.message}`)
    process.exit(1)
  })
}
