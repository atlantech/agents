import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import {
  cpSync, existsSync, globSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync,
} from 'node:fs'
import { tmpdir } from 'node:os'
import { basename, dirname, join, resolve } from 'node:path'
import test from 'node:test'
import { load } from 'js-yaml'
import { parse } from 'smol-toml'

function markdown(file) {
  const [, header, body] = readFileSync(file, 'utf8').match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/)
  return { ...load(header), body: body.trim() }
}

function fixture(t) {
  const home = mkdtempSync(join(tmpdir(), 'rulesync-test-'))
  t.after(() => rmSync(home, { recursive: true, force: true }))
  const run = (mode, cwd) => execFileSync(process.execPath, [resolve('scripts/generate.mjs'), mode], {
    cwd,
    env: { HOME: home, PATH: process.env.PATH },
  })
  return { home, run }
}

test('a checkout outside ~/.agents generates agents and skills for every target', t => {
  const { home, run } = fixture(t)
  run('--dry-run')
  assert.deepEqual(readdirSync(home), [])
  mkdirSync(join(home, '.claude/agents'), { recursive: true })
  const unmanaged = join(home, '.claude/agents/Explore.md')
  writeFileSync(unmanaged, 'keep me')
  run('--apply')
  run('--check')
  assert.equal(readFileSync(unmanaged, 'utf8'), 'keep me')
  assert.deepEqual(readdirSync(home).sort(), ['.agents', '.claude', '.codex', '.config', '.gemini'])

  const open = join(home, '.config/opencode/agents')
  const claude = join(home, '.claude/agents')
  const codex = join(home, '.codex/agents')
  const google = join(home, '.gemini/config/agents')
  for (const name of ['architect', 'executor', 'reviewer']) {
    const file = name + '.md'
    const source = markdown(join('.rulesync/subagents', file))
    assert.deepEqual(markdown(join(open, file)), {
      description: source.description, ...source.opencode, body: source.body,
    })
    const agent = parse(readFileSync(join(codex, name + '.toml'), 'utf8'))
    assert.equal(agent.developer_instructions.trim(), source.body)
    assert.equal(agent.model, undefined)
    if (name === 'reviewer') assert.equal(agent.sandbox_mode, 'read-only')
    for (const dir of [claude, google]) {
      const target = markdown(join(dir, file))
      assert.equal(target.body, source.body)
      assert.equal(target.model, undefined)
      if (dir === google) {
        assert.equal(target.mainAgent, name === 'architect')
        assert.equal(target.subagent, name !== 'architect')
      }
    }
  }
  for (const role of ['executor.md', 'reviewer.md']) {
    const agent = markdown(join(claude, role))
    assert.ok(agent.disallowedTools.includes('Agent'))
    assert.ok(!agent.disallowedTools.some(tool => tool.startsWith('Bash')))
    const [guard] = agent.hooks.PreToolUse
    assert.equal(guard.matcher, 'Bash')
    const denied = markdown(join(open, role)).permissions
      .filter(rule => rule.action === 'shell' && rule.effect === 'deny')
      .map(rule => `Bash(${rule.resource.replace(/\*$/, ' *')})`)
    assert.deepEqual(guard.hooks.map(hook => hook.if), denied)
    assert.ok(guard.hooks.every(hook => hook.command.endsWith('exit 2')))
  }
  assert.ok(markdown(join(claude, 'reviewer.md')).disallowedTools.includes('Edit'))
  assert.equal(markdown(join(open, 'plan.md')).mode, 'primary')
  assert.equal(markdown(join(open, 'explore.md')).mode, 'subagent')
  for (const dir of [claude, google, codex]) {
    assert.ok(!readdirSync(dir).some(file => /^(plan|explore)\./.test(file)))
  }

  const local = globSync('skills/*/SKILL.md')
  const go = globSync('skills/cc-skills-golang/skills/*/SKILL.md')
  const names = files => files.map(file => basename(dirname(file))).sort()
  const skills = dir => names(globSync(join(home, dir, '*/SKILL.md')))
  for (const dir of ['.agents/skills', '.config/opencode/skills', '.claude/skills', '.gemini/antigravity-cli/skills']) {
    assert.deepEqual(skills(dir), names([...local, ...go]), dir)
    const sidecar = 'code-reviewer/agents/openai.yaml'
    assert.deepEqual(load(readFileSync(join(home, dir, sidecar), 'utf8')),
      load(readFileSync(join('skills', sidecar), 'utf8')), dir)
  }
})

test('a checkout at ~/.agents leaves source skills intact and still emits Codex agents', t => {
  const { home, run } = fixture(t)
  const repo = join(home, '.agents')
  for (const path of ['rulesync.jsonc', '.rulesync', 'skills/code-reviewer', 'skills/cc-skills-golang/skills/golang-cli']) {
    cpSync(path, join(repo, path), { recursive: true })
  }
  const source = join(repo, 'skills/code-reviewer/SKILL.md')
  const original = readFileSync(source, 'utf8') + '\n\n'
  writeFileSync(source, original)
  run('--apply', repo)
  run('--check', repo)
  assert.equal(readFileSync(source, 'utf8'), original)
  assert.deepEqual(readdirSync(join(repo, 'skills')).sort(), ['cc-skills-golang', 'code-reviewer'])
  assert.ok(existsSync(join(home, '.codex/agents/reviewer.toml')))
  assert.ok(existsSync(join(home, '.config/opencode/skills/golang-cli/SKILL.md')))
})
