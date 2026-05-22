class BaseAdapter {
  constructor(name, config = {}) {
    this.name = name;
    this.enabled = config.enabled !== false;
    this.priority = config.priority || 10;
  }

  async fetchJobs(_searchParams) {
    throw new Error(`${this.name}: fetchJobs() must be implemented`);
  }

  normalizeJob(_rawJob) {
    throw new Error(`${this.name}: normalizeJob() must be implemented`);
  }

  async healthCheck() {
    throw new Error(`${this.name}: healthCheck() must be implemented`);
  }
}

module.exports = BaseAdapter;
