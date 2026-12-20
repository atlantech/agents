import { spawnSync } from 'node:child_process'
import { cpSync, existsSync, globSync, mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from 'node:fs'
import { homedir, tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { dump, load } from 'js-yaml'
import { parse } from 'jsonc-parser'

const mode = process.argv[2] ?? '--dry-run'
if (!['--dry-run', '--check', '--apply'].includes(mode)) throw new Error('Unknown mode')

const go = 'skills/cc-skills-golang'
if (!existsSync(join(go, 'skills'))) {
  throw new Error('Initialize Go skills with git submodule update --init --recursive')
}

// Codex writes to ~/.agents/skills. Never reformat the source files or
// flatten the Go submodule into the checkout when that is already our input.
function rulesyncWorkingDirectory(root) {
  const file = 'rulesync.jsonc'
  const destination = join(homedir(), '.agents/skills')
  if (!existsSync(destination) || realpathSync(destination) !== realpathSync('skills')) return process.cwd()

  const errors = []
  const config = parse(readFileSync(file, 'utf8'), errors, { allowTrailingComma: true })
  if (errors.length) throw new Error(`Invalid ${file} at offset ${errors[0].offset}`)
  config.targets.codexcli = config.targets.codexcli.filter(feature => feature !== 'skills')
  writeFileSync(join(root, file), JSON.stringify(config))
  return root
}

function prepareSkill(file, root) {
  cpSync(dirname(file), join(root, dirname(file)), { recursive: true, dereference: true })
  // Rulesync rebuilds Codex's agents/openai.yaml from the codexcli block.
  const sidecar = join(dirname(file), 'agents/openai.yaml')
  if (!existsSync(sidecar)) return
  const match = readFileSync(file, 'utf8').match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/)
  if (!match) throw new Error(`Missing frontmatter in ${file}`)
  const metadata = load(match[1])
  metadata.codexcli = { ...load(readFileSync(sidecar, 'utf8')), ...metadata.codexcli }
  writeFileSync(join(root, file), `---\n${dump(metadata)}---\n${match[2]}`)
}

const overlay = mkdtempSync(join(tmpdir(), 'rulesync-input-'))
try {
  for (const file of globSync('skills/*/SKILL.md')) prepareSkill(file, overlay)
  const flags = mode === '--apply' ? [] : [mode]
  const args = ['generate', '--global', ...flags, '--input-roots', resolve('.rulesync'), resolve(go), overlay]
  const result = spawnSync('rulesync', args, { cwd: rulesyncWorkingDirectory(overlay), stdio: 'inherit' })
  if (result.error) throw result.error
  process.exitCode = result.status ?? 1
} finally {
  rmSync(overlay, { recursive: true, force: true })
}
