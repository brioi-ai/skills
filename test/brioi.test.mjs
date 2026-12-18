import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import {
  parseArgs,
  buildGenerateRequest,
  buildCcSwitchDeeplink,
  buildCcSwitchSkillDeeplink,
  buildWireSpec,
  diagnoseLocalConfigs,
  buildAuditComparison
} from '../bin/brioi.mjs'

test('refuses --api-key flag to prevent shell history leakage', () => {
  assert.throws(() => parseArgs(['generate', 'muse-video-2.0', '--api-key', 'sk-secret']), /Security refusal/)
  assert.throws(() => parseArgs(['wire', 'opencode', '--api-key=sk-secret']), /Security refusal/)
})

test('video generation contract rejects --size and builds ref[] correctly', () => {
  assert.throws(() => buildGenerateRequest('muse-video-2.0', { prompt: 'test', size: '1080p' }), /does not accept --size/)
  const req = buildGenerateRequest('muse-video-2.0', {
    prompt: 'Rain on Shibuya neon asphalt',
    duration: '5',
    aspect: '21:9',
    ref: ['https://example.com/char.png', 'https://example.com/cam.mp4', 'https://example.com/sfx.mp3']
  })
  assert.equal(req.url, 'https://vip.brioi.com/v1/videos')
  assert.equal(req.body.duration, 5)
  assert.equal(req.body.aspect_ratio, '21:9')
  assert.deepEqual(req.body.ref.map((r) => r.type), ['image', 'video', 'audio'])
})

test('image generation contracts route Muse Image 2.0 and Nano Banana 3 accurately', () => {
  const muse = buildGenerateRequest('muse-image-2.0', { prompt: 'Studio watch photo', aspect: '1:1' })
  assert.equal(muse.url, 'https://vip.brioi.com/v1/images/generations')
  const edit = buildGenerateRequest('muse-image-2.0', { prompt: 'Swap background', ref: 'https://example.com/a.png' })
  assert.equal(edit.url, 'https://vip.brioi.com/v1/images/edits')
  const nb3 = buildGenerateRequest('nano-banana-3', { prompt: '8K architectural render', size: '8K' })
  assert.equal(nb3.url, 'https://vip.brioi.com/v1beta/models/nano-banana-3:generateContent')
  assert.equal(nb3.body.generationConfig.imageConfig.imageSize, '8K')
})

test('CC Switch deeplinks enforce per-app /v1 rules and reject env var syntax', () => {
  assert.throws(() => buildCcSwitchDeeplink('opencode', { apiKey: '${BRIOI_API_KEY}' }), /check_link_values/)
  const claude = new URL(buildCcSwitchDeeplink('claude', { apiKey: 'sk-test-123' }))
  assert.equal(claude.searchParams.get('endpoint'), 'https://vip.brioi.com')
  assert.equal(claude.searchParams.get('apiFormat'), 'anthropic')

  const opencode = new URL(buildCcSwitchDeeplink('opencode', { apiKey: 'sk-test-123' }))
  assert.equal(opencode.searchParams.get('endpoint'), 'https://vip.brioi.com/v1')

  const hermesAnth = new URL(buildCcSwitchDeeplink('hermes', { apiKey: 'sk-test-123', apiFormat: 'anthropic' }))
  assert.equal(hermesAnth.searchParams.get('endpoint'), 'https://vip.brioi.com')
  const hermesResp = new URL(buildCcSwitchDeeplink('hermes', { apiKey: 'sk-test-123', apiFormat: 'openai_responses' }))
  assert.equal(hermesResp.searchParams.get('endpoint'), 'https://vip.brioi.com/v1')

  const skill = new URL(buildCcSwitchSkillDeeplink('brioi-ai/skills'))
  assert.equal(skill.searchParams.get('resource'), 'skill')
  assert.equal(skill.searchParams.get('repo'), 'brioi-ai/skills')
})

test('source-verified wire specs enforce Freefall, DeskDive, Hermes, and OpenCode invariants', () => {
  const freefall = buildWireSpec('freefall')
  assert.match(freefall.targetPath, /\.config\/freefall\/config\.toml$/)
  assert.match(freefall.content, /anthropic = "https:\/\/vip\.brioi\.com\/v1"/)
  assert.match(freefall.content, /stt = "whisper-local"/)

  const deskdive = buildWireSpec('deskdive')
  assert.doesNotMatch(deskdive.content, /^\s*adapter = "aggregate"/m)
  assert.match(deskdive.content, /adapter = "openai-responses"/)
  assert.match(deskdive.content, /thinking = false/)

  const hermes = buildWireSpec('hermes')
  assert.match(hermes.content, /^providers:/m)
  assert.match(hermes.content, /supports_vision: true/)
  assert.doesNotMatch(hermes.content, /^\s+max_tokens:/m)

  const opencode = buildWireSpec('opencode')
  const ocJson = JSON.parse(opencode.content)
  assert.equal(ocJson.provider.brioi.options.baseURL, 'https://vip.brioi.com/v1')
  assert.equal(ocJson.provider.brioi.options.setCacheKey, true)
})

test('doctor detects all critical real-world config traps', () => {
  const dir = mkdtempSync(join(tmpdir(), 'brioi-doc-'))
  try {
    const fakeHome = join(dir, 'home')
    const fakeCwd = join(dir, 'cwd')
    mkdirSync(join(fakeHome, '.claude'), { recursive: true })
    mkdirSync(join(fakeHome, '.config', 'freefall'), { recursive: true })
    mkdirSync(join(fakeHome, '.hermes'), { recursive: true })
    mkdirSync(join(fakeHome, '.config', 'opencode'), { recursive: true })
    mkdirSync(join(fakeHome, '.config', 'deskdive'), { recursive: true })
    mkdirSync(fakeCwd, { recursive: true })

    writeFileSync(join(fakeCwd, 'freefall.toml'), 'provider = "anthropic:claude-haiku-5-5"\n')
    writeFileSync(join(fakeHome, '.config', 'freefall', 'config.toml'), '[base_urls]\nanthropic = "https://vip.brioi.com"\n')
    writeFileSync(join(fakeHome, '.claude', 'settings.json'), JSON.stringify({ env: { ANTHROPIC_BASE_URL: 'https://vip.brioi.com/v1' } }))
    writeFileSync(join(fakeHome, '.hermes', 'config.yaml'), 'providers:\n  brioi:\n    base_url: "https://vip.brioi.com/v1"\n    api_mode: "anthropic_messages"\n    models:\n      claude-sonnet-5-5:\n        max_tokens: 4096\n')
    writeFileSync(join(fakeHome, '.config', 'opencode', 'opencode.json'), JSON.stringify({ provider: { brioi: { npm: '@ai-sdk/anthropic', options: { baseURL: 'https://vip.brioi.com' } } } }))
    writeFileSync(join(fakeHome, '.config', 'deskdive', 'brioi.toml'), '[profiles.router]\nadapter = "aggregate"\nendpoint = "https://vip.brioi.com/v1"\n')

    const diag = diagnoseLocalConfigs(fakeHome, fakeCwd)
    const tools = new Set(diag.issues.map((i) => i.tool))
    assert.ok(tools.has('freefall'))
    assert.ok(tools.has('claude-code'))
    assert.ok(tools.has('hermes-agent'))
    assert.ok(tools.has('opencode'))
    assert.ok(tools.has('deskdive'))
    assert.ok(diag.issues.length >= 7)
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})

test('audit produces deterministic multi-provider cost breakdowns', () => {
  const mockCatalog = {
    asOfDate: '2026-12-18',
    models: [
      { id: 'muse-video-2.0', startingRateUsd: 0.0098 },
      { id: 'seedance-2-5', perSecondUsd: { '480p': 0.0482, '1080p': 0.269 } },
      { id: 'claude-sonnet-5-5', inputPer1MTokensUsd: 0.03, outputPer1MTokensUsd: 0.15 },
      { id: 'gpt-6.3-astra', inputPer1MTokensUsd: 0.192, outputPer1MTokensUsd: 0.96 }
    ]
  }
  const vid = buildAuditComparison(mockCatalog, { preset: 'video-batch', clips: 50, seconds: 5 })
  assert.equal(vid.rows.length, 5)
  assert.ok(vid.rows[0].usd < vid.rows[4].usd / 40)
  const desk = buildAuditComparison(mockCatalog, { preset: 'desktop-agent', tasks: 2000 })
  assert.equal(desk.rows[5].usd, 100)
})
