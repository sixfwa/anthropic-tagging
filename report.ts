import { gateway } from 'ai';

const runId = process.argv[2];
if (!runId) throw new Error('Usage: npm run report -- <run id printed by npm run generate>');

const today = new Date().toISOString().slice(0, 10); // YYYY-MM-DD, UTC

// Reports are account-wide; filter to this run's requests (rows still break out each tag on them).
const report = await gateway.getSpendReport({ startDate: today, endDate: today, groupBy: 'tag', tags: [`run:${runId}`] });

console.log(`Spend by tag for run ${runId} on ${today} (UTC)`);
console.table(
  report.results.map((r) => ({
    tag: r.tag,
    requestCount: r.requestCount,
    totalCost: r.totalCost,
    inputTokens: r.inputTokens,
    cacheCreationInputTokens: r.cacheCreationInputTokens,
    cachedInputTokens: r.cachedInputTokens,
  })),
);
console.log(
  "Rows overlap: a request with several tags appears in each tag's row, so don't sum the column. Compare app:* rows for per-app cost and mode:* rows for caching savings.",
);

const cost = (tag: string) => report.results.find((r) => r.tag === tag)?.totalCost;
const cached = cost('mode:cached');
const uncached = cost('mode:uncached');
if (cached !== undefined && uncached !== undefined) {
  const saving = uncached - cached;
  console.log(`\nWith caching:    $${cached.toFixed(4)}`);
  console.log(`Without caching: $${uncached.toFixed(4)}`);
  console.log(`Saving:          $${saving.toFixed(4)} (${((saving / uncached) * 100).toFixed(1)}%)`);
} else {
  console.log('\nmode:cached / mode:uncached rows not found yet; cannot compare costs.');
}
console.log('\nNote: requests can take a few minutes to appear in the report. Reporting requires a Pro or Enterprise plan.');
