import { existsSync, globSync } from 'node:fs'

// An empty input root makes --delete treat its previous outputs as obsolete.
if (!globSync('vendor/cc-skills-golang/skills/*/SKILL.md').length) {
  console.error('Missing Go skills. Run git submodule update --init --recursive before syncing.')
  process.exit(1)
}

if (!existsSync('.rulesync')) {
  console.error('Missing .rulesync source directory. Restore it before syncing.')
  process.exit(1)
}
