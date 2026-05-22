const cron = require('node-cron');
const logger = require('../utils/logger');
const Job = require('../models/Job');

function startScheduler() {
  cron.schedule(
    '0 10 * * *',
    async () => {
      logger.info('Scheduled job aggregation started');
      try {
        const { runAggregation } = require('../services/aggregation.service');
        const result = await runAggregation('scheduled');
        logger.info('Scheduled aggregation completed', result.stats);
      } catch (err) {
        logger.error('Scheduled aggregation failed', { error: err.message });
      }
    },
    { timezone: 'Asia/Kolkata', scheduled: true }
  );

  cron.schedule(
    '0 2 * * *',
    async () => {
      logger.info('Stale job cleanup started');
      try {
        const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
        const result = await Job.updateMany(
          { isActive: true, lastSeenAt: { $lt: sevenDaysAgo } },
          { $set: { isActive: false } }
        );
        logger.info(`Stale job cleanup: marked ${result.modifiedCount} jobs as inactive`);
      } catch (err) {
        logger.error('Stale job cleanup failed', { error: err.message });
      }
    },
    { timezone: 'Asia/Kolkata' }
  );

  logger.info('Cron scheduler initialized (daily 10:00 AM IST, cleanup 2:00 AM IST)');
}

module.exports = { startScheduler };
