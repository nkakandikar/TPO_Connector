const logger = require('../utils/logger');

class AdapterRegistry {
  constructor() {
    this.adapters = new Map();
  }

  register(adapter) {
    this.adapters.set(adapter.name, adapter);
    logger.info(`Adapter registered: ${adapter.name} (enabled: ${adapter.enabled})`);
  }

  getEnabled() {
    return [...this.adapters.values()]
      .filter((a) => a.enabled)
      .sort((a, b) => a.priority - b.priority);
  }

  get(name) {
    return this.adapters.get(name);
  }

  async runAll(searchParams) {
    const enabledAdapters = this.getEnabled();
    if (enabledAdapters.length === 0) {
      logger.warn('No enabled adapters found');
      return [];
    }

    const results = await Promise.allSettled(
      enabledAdapters.map(async (adapter) => {
        const start = Date.now();
        try {
          const jobs = await adapter.fetchJobs(searchParams);
          return {
            source: adapter.name,
            jobs,
            status: 'success',
            count: jobs.length,
            durationMs: Date.now() - start,
          };
        } catch (err) {
          logger.error(`Adapter ${adapter.name} failed`, { error: err.message });
          return {
            source: adapter.name,
            jobs: [],
            status: 'error',
            count: 0,
            error: err.message,
            durationMs: Date.now() - start,
          };
        }
      })
    );

    return results.map((r) => (r.status === 'fulfilled' ? r.value : r.reason));
  }

  getStatus() {
    return [...this.adapters.values()].map((a) => ({
      name: a.name,
      enabled: a.enabled,
      priority: a.priority,
    }));
  }
}

const registry = new AdapterRegistry();
module.exports = registry;
