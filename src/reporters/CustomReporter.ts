import {
  Reporter,
  TestCase,
  TestResult,
  FullResult,
  Suite,
} from '@playwright/test/reporter';
import fs from 'fs';
import path from 'path';

interface TestSummary {
  total: number;
  passed: number;
  failed: number;
  skipped: number;
  duration: number;
  failures: { test: string; error: string }[];
}

/**
 * CustomReporter — writes a JSON summary and a human-readable log to test-results/.
 * Demonstrates implementing Playwright's Reporter interface — strong interview talking point.
 */
export default class CustomReporter implements Reporter {
  private summary: TestSummary = {
    total: 0,
    passed: 0,
    failed: 0,
    skipped: 0,
    duration: 0,
    failures: [],
  };

  private startTime = Date.now();
  private outputDir = 'test-results';

  onBegin(_config: unknown, suite: Suite): void {
    this.startTime = Date.now();
    console.log(`\n🎭 Playwright run started — ${suite.allTests().length} tests found\n`);
    fs.mkdirSync(this.outputDir, { recursive: true });
  }

  onTestEnd(test: TestCase, result: TestResult): void {
    this.summary.total++;

    switch (result.status) {
      case 'passed':
        this.summary.passed++;
        break;
      case 'failed':
      case 'timedOut':
        this.summary.failed++;
        this.summary.failures.push({
          test: test.titlePath().join(' > '),
          error: result.error?.message ?? 'Unknown error',
        });
        break;
      case 'skipped':
        this.summary.skipped++;
        break;
    }
  }

  onEnd(result: FullResult): void {
    this.summary.duration = Date.now() - this.startTime;

    const icon = result.status === 'passed' ? '✅' : '❌';
    const lines = [
      `${icon} Test run ${result.status.toUpperCase()}`,
      `Total   : ${this.summary.total}`,
      `Passed  : ${this.summary.passed}`,
      `Failed  : ${this.summary.failed}`,
      `Skipped : ${this.summary.skipped}`,
      `Duration: ${(this.summary.duration / 1000).toFixed(1)}s`,
    ];

    if (this.summary.failures.length > 0) {
      lines.push('\nFailures:');
      this.summary.failures.forEach((f, i) => {
        lines.push(`  ${i + 1}. ${f.test}`);
        lines.push(`     ${f.error.split('\n')[0]}`);
      });
    }

    const report = lines.join('\n');
    console.log('\n' + report + '\n');

    // Write JSON summary
    fs.writeFileSync(
      path.join(this.outputDir, 'custom-summary.json'),
      JSON.stringify(this.summary, null, 2),
    );

    // Write human-readable log
    fs.writeFileSync(
      path.join(this.outputDir, 'custom-summary.txt'),
      report,
    );
  }
}
