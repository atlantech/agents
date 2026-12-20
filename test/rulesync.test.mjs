import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { cpSync, existsSync, globSync, mkdirSync, mkdtempSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { basename, delimiter, dirname, join, resolve } from 'node:path'
import test from 'node:test'

const skillDirs = ['.agents/skills', '.config/opencode/skills', '.claude/skills', '.gemini/antigravity-cli/skills']
const skillNames = dir => globSync(join(dir, '*/SKILL.md')).map(file => basename(dirname(file))).sort()

for (const location of ['.agents', 'checkout']) {
  test(`sync from ~/${location} preserves sources and generates all four targets`, t => {
    const home = mkdtempSync(join(tmpdir(), 'rulesync-test-'))
    t.after(() => rmSync(home, { recursive: true, force: true }))
    const repo = join(home, location)
    const go = 'vendor/cc-skills-golang/skills'
    for (const path of ['package.json', 'rulesync.jsonc', 'scripts/check-inputs.mjs', '.rulesync', go]) {
      cpSync(path, join(repo, path), { recursive: true })
    }
    const run = script => execFileSync('pnpm', ['run', script], {
      cwd: repo,
      stdio: 'pipe',
      encoding: 'utf8',
      env: { HOME: home, PATH: resolve('node_modules/.bin') + delimiter + process.env.PATH },
    })
    const read = path => readFileSync(join(home, path), 'utf8')
    const source = `${location}/.rulesync/skills/code-reviewer/SKILL.md`
    const original = read(source)
    const expected = [...skillNames('.rulesync/skills'), ...skillNames(go)].sort()
    assert.ok(expected.includes('golang-cli'))
    run('preview')
    for (const dir of skillDirs) assert.ok(!existsSync(join(home, dir)))
    run('sync')
    for (const dir of ['.claude/agents', '.gemini/config/agents']) {
      assert.deepEqual(globSync(join(home, dir, '{plan,explore}.*')), [])
    }
    assert.deepEqual(globSync(join(home, '.codex/agents', 'plan.*')), [])
    const protectedFiles = [
      '.claude/agents/Explore.md', // Plain text without agent frontmatter.
      '.codex/skills/.system/skill-creator/SKILL.md',
      '.codex/plugins/cache/sample/skills/demo/SKILL.md',
      '.claude/plugins/cache/sample/agents/demo.md',
      '.config/opencode/opencode.json',
      '.gemini/config/settings.json',
    ]
    for (const file of protectedFiles) {
      mkdirSync(dirname(join(home, file)), { recursive: true })
      writeFileSync(join(home, file), '{}')
    }
    const stale = []
    for (const dir of skillDirs) {
      const skill = join(home, dir, 'retired-skill')
      const extra = join(home, dir, 'code-reviewer/old.md')
      cpSync(join(home, dir, 'code-reviewer'), skill, { recursive: true })
      writeFileSync(extra, 'obsolete')
      stale.push(skill, extra)
    }
    for (const dir of ['.claude/agents', '.gemini/config/agents', '.config/opencode/agents', '.codex/agents']) {
      const ext = dir === '.codex/agents' ? 'toml' : 'md'
      const agent = join(home, dir, `retired-agent.${ext}`)
      writeFileSync(agent, read(`${dir}/reviewer.${ext}`).replaceAll('reviewer', 'retired-agent'))
      stale.push(agent)
    }
    const preview = run('preview')
    assert.match(preview, /Would delete.*retired-skill/)
    assert.match(preview, /Would delete.*retired-agent/)
    assert.throws(() => run('check'), { status: 1 })
    for (const path of stale) assert.ok(existsSync(path), path)
    run('sync')
    run('check')
    for (const path of stale) assert.ok(!existsSync(path), path)
    for (const path of protectedFiles) assert.equal(read(path), '{}')
    assert.equal(read(source), original)
    for (const dir of skillDirs) {
      assert.deepEqual(skillNames(join(home, dir)), expected)
      assert.ok(existsSync(join(home, dir, 'system-design-review/references/system-review-template.md')))
      assert.equal(existsSync(join(home, dir, 'code-reviewer/agents/openai.yaml')), dir === '.agents/skills')
    }
    assert.match(read('.agents/skills/code-reviewer/agents/openai.yaml'), /display_name: Code Reviewer/)
    for (const role of ['architect', 'executor', 'reviewer']) {
      const body = read(`${location}/.rulesync/subagents/${role}.md`).split('\n---\n')[1].trim()
      const codex = read(`.codex/agents/${role}.toml`)
      assert.ok(codex.includes(body))
      if (role === 'executor') {
        assert.match(codex, /^model = "gpt-6\.2-sol"$/m)
        assert.match(codex, /^model_reasoning_effort = "high"$/m)
        assert.match(codex, /^sandbox_mode = "workspace-write"$/m)
      } else {
        assert.match(codex, /^model = "gpt-6\.3-astra"$/m)
        assert.match(codex, /^model_reasoning_effort = "xhigh"$/m)
        assert.match(codex, /^sandbox_mode = "read-only"$/m)
      }
      for (const dir of ['.claude/agents', '.gemini/config/agents', '.config/opencode/agents']) {
        assert.ok(read(`${dir}/${role}.md`).includes(body))
      }
    }
    assert.match(read('.config/opencode/agents/plan.md'), /mode: primary/)
    const exploreBody = read(`${location}/.rulesync/subagents/explore.md`).split('\n---\n')[1].trim()
    const exploreOut = read('.config/opencode/agents/explore.md')
    assert.match(exploreOut, /mode: subagent/)
    assert.match(exploreOut, /description:/)
    assert.match(exploreOut, /action: edit\n\s+resource: '\*'\n\s+effect: deny/)
    assert.match(exploreOut, /action: subagent\n\s+resource: '\*'\n\s+effect: deny/)
    assert.ok(exploreOut.includes(exploreBody))
    const exploreCodex = read('.codex/agents/explore.toml')
    assert.match(exploreCodex, /^name = "explore"$/m)
    assert.match(exploreCodex, /^description = /m)
    assert.match(exploreCodex, /^model = "gpt-6\.2-sol"$/m)
    assert.match(exploreCodex, /^model_reasoning_effort = "low"$/m)
    assert.match(exploreCodex, /^sandbox_mode = "read-only"$/m)
    assert.ok(exploreCodex.includes(exploreBody))
    for (const role of ['executor', 'reviewer']) {
      const claude = read(`.claude/agents/${role}.md`)
      assert.doesNotMatch(claude, /^\s*- Bash/m)
      for (const command of ['push', 'commit', 'reset --hard', 'clean']) {
        assert.ok(claude.includes(`if: Bash(git ${command} *)`))
      }
    }
    assert.match(read('.claude/agents/reviewer.md'), /permissionMode: plan/)
    assert.match(read('.gemini/config/agents/architect.md'), /mainAgent: true/)
    renameSync(join(repo, '.rulesync'), join(repo, 'offline'))
    assert.throws(() => run('sync'), /Missing .rulesync source directory/)
    renameSync(join(repo, 'offline'), join(repo, '.rulesync'))
    renameSync(join(repo, go), join(home, 'unavailable-skills'))
    assert.throws(() => run('sync'), /git submodule update/)
    for (const dir of skillDirs) assert.ok(existsSync(join(home, dir, 'golang-cli/SKILL.md')))
  })
}
