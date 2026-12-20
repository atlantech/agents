import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { cpSync, existsSync, globSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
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
    for (const path of ['package.json', 'rulesync.jsonc', '.rulesync', go]) {
      cpSync(path, join(repo, path), { recursive: true })
    }
    const run = script => execFileSync('pnpm', ['run', script], {
      cwd: repo,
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
    for (const dir of ['.claude/agents', '.gemini/config/agents', '.codex/agents']) {
      assert.deepEqual(globSync(join(home, dir, '{plan,explore}.*')), [])
    }
    const unmanaged = join(home, '.claude/agents/Explore.md')
    writeFileSync(unmanaged, 'keep me')
    run('sync')
    run('check')
    assert.equal(readFileSync(unmanaged, 'utf8'), 'keep me')
    assert.equal(read(source), original)
    for (const dir of skillDirs) {
      assert.deepEqual(skillNames(join(home, dir)), expected)
      assert.ok(existsSync(join(home, dir, 'system-design-review/references/system-review-template.md')))
      assert.equal(existsSync(join(home, dir, 'code-reviewer/agents/openai.yaml')), dir === '.agents/skills')
    }
    assert.match(read('.agents/skills/code-reviewer/agents/openai.yaml'), /display_name: Code Reviewer/)
    for (const role of ['architect', 'executor', 'reviewer']) {
      const body = read(`${location}/.rulesync/subagents/${role}.md`).split('\n---\n')[1].trim()
      assert.ok(read(`.codex/agents/${role}.toml`).includes(body))
      for (const dir of ['.claude/agents', '.gemini/config/agents', '.config/opencode/agents']) {
        assert.ok(read(`${dir}/${role}.md`).includes(body))
      }
    }
    assert.match(read('.config/opencode/agents/plan.md'), /mode: primary/)
    assert.match(read('.config/opencode/agents/explore.md'), /mode: subagent/)
    for (const role of ['executor', 'reviewer']) {
      const claude = read(`.claude/agents/${role}.md`)
      assert.doesNotMatch(claude, /^\s*- Bash/m)
      for (const command of ['push', 'commit', 'reset --hard', 'clean']) {
        assert.ok(claude.includes(`if: Bash(git ${command} *)`))
      }
    }
    assert.match(read('.codex/agents/reviewer.toml'), /sandbox_mode = "read-only"/)
    assert.match(read('.claude/agents/reviewer.md'), /permissionMode: plan/)
    assert.match(read('.gemini/config/agents/architect.md'), /mainAgent: true/)
  })
}
