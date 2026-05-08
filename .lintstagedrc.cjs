// lint-staged config
// Returning a function tells lint-staged NOT to append staged file paths to the command.
// This lets tsc use tsconfig.json normally (includes/excludes respected).
module.exports = {
  '**/*.ts': () => 'tsc --noEmit',
};
