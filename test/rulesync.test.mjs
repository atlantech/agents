import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { delimiter, dirname, join, resolve } from 'node:path'
import test from 'node:test'

const skillDirs = ['.agents/skills', '.config/opencode/skills', '.claude/skills', '.gemini/antigravity-cli/skills']
const agentDirs = ['.codex/agents', '.config/opencode/agents', '.claude/agents', '.gemini/config/agents']
const go = 'vendor/cc-skills-golang/skills'

for (const location of ['.agents', 'checkout']) {
  test(`safe global sync from ~/${location}`, t => {
    const home = mkdtempSync(join(tmpdir(), 'rulesync-test-'))
    t.after(() => rmSync(home, { recursive: true, force: true }))
    const repo = join(home, location)
    for (const path of ['rulesync.jsonc', 'scripts/check-inputs.mjs', '.rulesync', go, 'vendor/cc-skills-golang/rules']) {
      cpSync(path, join(repo, path), { recursive: true })
    }
    // Use the installed Rulesync without triggering a pnpm install in the temporary repo.
    const { scripts } = JSON.parse(readFileSync('package.json', 'utf8'))
    writeFileSync(join(repo, 'package.json'), JSON.stringify({ scripts }))
    const run = script => execFileSync('pnpm', ['run', script], {
      cwd: repo, stdio: 'pipe', encoding: 'utf8',
      env: { HOME: home, PATH: resolve('node_modules/.bin') + delimiter + process.env.PATH },
    })
    const write = (path, content) => {
      mkdirSync(dirname(path), { recursive: true })
      writeFileSync(path, content)
    }

    // Retire temporary definitions without tying the test to personal agents or skills.
    const fixture = '---\nname: retired\ndescription: Temporary test fixture\n---\nTest sync.\n'
    const skill = join(repo, '.rulesync/skills/retired/SKILL.md')
    const agent = join(repo, '.rulesync/subagents/retired.md')
    write(skill, fixture)
    write(agent, fixture)
    run('sync')
    assert.equal(readFileSync(skill, 'utf8'), fixture)
    assert.equal(readFileSync(agent, 'utf8'), fixture)
    renameSync(dirname(skill), join(repo, 'old-skill'))
    renameSync(agent, join(repo, 'old-agent.md'))
    const stale = [
      ...skillDirs.map(dir => join(home, dir, 'retired')),
      ...agentDirs.map(dir => join(home, dir, dir === '.codex/agents' ? 'retired.toml' : 'retired.md')),
    ]
    const rule = join(home, '.codex/AGENTS.md')
    const original = readFileSync(rule, 'utf8')
    write(rule, 'local drift')
    const protectedFiles = ['.codex/skills/.system/demo/SKILL.md', '.claude/plugins/cache/demo/agents/demo.md', '.config/opencode/opencode.json']
    for (const file of protectedFiles) write(join(home, file), '{}')

    assert.match(run('preview'), /Would delete.*retired/)
    assert.throws(() => run('check'), { status: 1 })
    for (const path of stale) assert.ok(existsSync(path), path)
    assert.equal(readFileSync(rule, 'utf8'), 'local drift')
    run('sync')
    run('check')
    for (const path of stale) assert.ok(!existsSync(path), path)
    assert.equal(readFileSync(rule, 'utf8'), original)
    for (const file of protectedFiles) assert.equal(readFileSync(join(home, file), 'utf8'), '{}')

    for (const [input, error] of [['.rulesync', /Missing \.rulesync source/], [go, /Missing Go skills/]]) {
      renameSync(join(repo, input), join(home, 'offline'))
      assert.throws(() => run('sync'), error)
      renameSync(join(home, 'offline'), join(repo, input))
      run('check')
    }
  })
}
