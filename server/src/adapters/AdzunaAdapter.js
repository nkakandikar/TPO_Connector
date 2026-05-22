const BaseAdapter = require('./BaseAdapter');
const { fetchWithRetry } = require('../utils/apiHelper');
const { normalize } = require('../utils/normalizer');
const config = require('../config');
const logger = require('../utils/logger');

class AdzunaAdapter extends BaseAdapter {
  constructor() {
    super('adzuna', {
      enabled: !!(config.adzuna.appId && config.adzuna.appKey),
      priority: 1,
    });
    this.baseUrl = 'https://api.adzuna.com/v1/api/jobs/in/search';
  }

  async fetchJobs(searchParams) {
    const { query = 'fresher software developer', location = 'India', page = 1 } = searchParams;
    const url = `${this.baseUrl}/${page}`;

    const data = await fetchWithRetry(url, {
      params: {
        app_id: config.adzuna.appId,
        app_key: config.adzuna.appKey,
        results_per_page: 50,
        what: query,
        where: location,
        max_days_old: 7,
        sort_by: 'date',
      },
    });

    const results = data.results || [];
    logger.info(`Adzuna: fetched ${results.length} jobs for "${query}" in "${location}"`);

    return results.map((raw) => {
      const mapped = {
        ...raw,
        title: raw.title,
        company: raw.company?.display_name || 'Unknown',
        company_name: raw.company?.display_name,
        location: raw.location?.display_name || '',
        description: raw.description,
        redirect_url: raw.redirect_url,
        created: raw.created,
        id: raw.id,
        salary_min: raw.salary_min,
        salary_max: raw.salary_max,
      };
      const normalized = normalize(mapped, 'adzuna');
      if (raw.salary_min) normalized.salaryMin = raw.salary_min;
      if (raw.salary_max) normalized.salaryMax = raw.salary_max;
      normalized.salaryPeriod = 'yearly';
      return normalized;
    });
  }

  async healthCheck() {
    const data = await fetchWithRetry(`${this.baseUrl}/1`, {
      params: {
        app_id: config.adzuna.appId,
        app_key: config.adzuna.appKey,
        results_per_page: 1,
        what: 'test',
      },
    });
    return { status: 'ok', count: data.count || 0 };
  }
}

module.exports = AdzunaAdapter;
