const registry = require('../adapters/AdapterRegistry');
const AdzunaAdapter = require('../adapters/AdzunaAdapter');
const RemotiveAdapter = require('../adapters/RemotiveAdapter');
const JSearchAdapter = require('../adapters/JSearchAdapter');
const SerpApiAdapter = require('../adapters/SerpApiAdapter');
const { deduplicate } = require('./deduplication.service');
const Job = require('../models/Job');
const AggregationLog = require('../models/AggregationLog');
const logger = require('../utils/logger');

registry.register(new AdzunaAdapter());
registry.register(new RemotiveAdapter());
registry.register(new JSearchAdapter());
registry.register(new SerpApiAdapter());

const SEARCH_QUERIES = [
  { query: 'fresher software developer', location: 'India' },
  { query: 'entry level software engineer', location: 'Bangalore' },
  { query: 'fresher web developer', location: 'Pune' },
  { query: 'junior developer', location: 'Hyderabad' },
  { query: 'software intern', location: 'Mumbai' },
  { query: 'fresher python developer', location: 'Chennai' },
  { query: 'entry level java developer', location: 'Delhi NCR' },
  { query: 'fresher react developer', location: 'Noida' },
  { query: 'graduate trainee IT', location: 'India' },
  { query: 'campus placement 2026', location: 'India' },
];

async function runAggregation(trigger = 'scheduled') {
  const log = await AggregationLog.create({
    startedAt: new Date(),
    status: 'running',
    trigger,
  });

  let totalFetched = 0;
  let allErrors = [];
  const sourceResults = [];

  try {
    const allJobs = [];

    for (const searchParams of SEARCH_QUERIES) {
      const batchResults = await registry.runAll(searchParams);
      for (const result of batchResults) {
        allJobs.push(...(result.jobs || []));
        totalFetched += result.count || 0;

        const existing = sourceResults.find((s) => s.source === result.source);
        if (existing) {
          existing.count += result.count || 0;
          existing.durationMs += result.durationMs || 0;
          if (result.status === 'error') {
            existing.status = 'error';
            existing.error = result.error;
          }
        } else {
          sourceResults.push({
            source: result.source,
            status: result.status,
            count: result.count || 0,
            error: result.error || '',
            durationMs: result.durationMs || 0,
          });
        }

        if (result.status === 'error') {
          allErrors.push({ source: result.source, message: result.error });
        }
      }
    }

    const { unique, duplicates } = await deduplicate(allJobs);

    let newInserted = 0;
    if (unique.length > 0) {
      const ops = unique.map((job) => ({
        updateOne: {
          filter: { fingerprint: job.fingerprint },
          update: { $setOnInsert: job },
          upsert: true,
        },
      }));

      const bulkResult = await Job.bulkWrite(ops, { ordered: false });
      newInserted = bulkResult.upsertedCount || 0;
    }

    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    const staleResult = await Job.updateMany(
      { isActive: true, lastSeenAt: { $lt: sevenDaysAgo } },
      { $set: { isActive: false } }
    );

    const stats = {
      totalFetched,
      uniqueJobs: unique.length,
      duplicatesFound: duplicates.length,
      newInserted,
      existingUpdated: unique.length - newInserted,
      staleMarked: staleResult.modifiedCount || 0,
      errors: allErrors.length,
    };

    await AggregationLog.updateOne(
      { _id: log._id },
      {
        $set: {
          completedAt: new Date(),
          status: allErrors.length > 0 ? 'partial' : 'completed',
          stats,
          sourceResults,
          errorDetails: allErrors,
        },
      }
    );

    logger.info('Aggregation completed', stats);
    return { stats, log: log._id };
  } catch (err) {
    logger.error('Aggregation failed', { error: err.message });
    await AggregationLog.updateOne(
      { _id: log._id },
      {
        $set: {
          completedAt: new Date(),
          status: 'failed',
          errors: [{ source: 'system', message: err.message, stack: err.stack }],
        },
      }
    );
    throw err;
  }
}

module.exports = { runAggregation, registry };
