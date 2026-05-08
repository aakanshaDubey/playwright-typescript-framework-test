import { FullConfig } from '@playwright/test';

/**
 * Global teardown — runs ONCE after the entire test suite finishes.
 *
 * Use it for:
 *  - Deleting temporary test data created in global-setup
 *  - Closing shared DB / API connections
 *  - Archiving or rotating log files
 */
async function globalTeardown(_config: FullConfig): Promise<void> {
  console.log('\n[global-teardown] Cleaning up after test suite.');
  console.log('[global-teardown] Done.\n');

  // Example — delete users created during the run:
  // await apiClient.delete('/api/test-users/cleanup');
}

export default globalTeardown;
