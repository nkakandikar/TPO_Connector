const config = require('./config');
const connectDB = require('./config/db');
const app = require('./app');
const logger = require('./utils/logger');
const { startScheduler } = require('./schedulers/jobAggregator.cron');

async function start() {
  await connectDB();

  startScheduler();

  app.listen(config.port, () => {
    logger.info(`Server running on port ${config.port} in ${config.nodeEnv} mode`);
  });
}

process.on('SIGTERM', () => {
  logger.info('SIGTERM received, shutting down gracefully');
  process.exit(0);
});

process.on('SIGINT', () => {
  logger.info('SIGINT received, shutting down gracefully');
  process.exit(0);
});

start().catch((err) => {
  logger.error('Failed to start server', { error: err.message });
  process.exit(1);
});
