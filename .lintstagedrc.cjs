// lint-staged config
// Functions prevent lint-staged from appending filenames to commands that
// don't expect them (tsc) or need the full project context (eslint).
module.exports = {
  // TypeScript: full project type-check (no file args)
  '**/*.ts': () => 'tsc --noEmit',

  // Prettier: auto-format staged files
  '**/*.{ts,json,md,yml,yaml}': (files) => `prettier --write ${files.join(' ')}`,
};
