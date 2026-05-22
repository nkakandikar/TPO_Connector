const BaseAdapter = require('./BaseAdapter');
const { fetchWithRetry } = require('../utils/apiHelper');
const { normalize } = require('../utils/normalizer');
const config = require('../config');
const logger = require('../utils/logger');

class SerpApiAdapter extends BaseAdapter {
  constructor() {
    super('serpapi', { enabled: !!config.serpApiKey, priority: 4 });
    this.baseUrl = 'https://serpapi.com/search';
  }

  async fetchJobs(searchParams) {
    const { query = 'fresher software engineer India' } = searchParams;

    const data = await fetchWithRetry(this.baseUrl, {
      params: {
        engine: 'google_jobs',
        q: query,
        hl: 'en',
        gl: 'in',
        api_key: config.serpApiKey,
      },
    });

    const results = data.jobs_results || [];
    logger.info(`SerpAPI: fetched ${results.length} jobs for "${query}"`);

    return results.map((raw) => {
      const mapped = {
        title: raw.title,
        company: raw.company_name,
        company_name: raw.company_name,
        location: raw.location,
        description: raw.description,
        url: raw.apply_options?.[0]?.link || raw.share_link || '',
        id: raw.job_id,
      };
      const normalized = normalize(mapped, 'serpapi');
      if (raw.detected_extensions?.schedule_type) {
        const schedule = raw.detected_extensions.schedule_type.toLowerCase();
        if (schedule.includes('intern')) normalized.employmentType = 'internship';
        else if (schedule.includes('full')) normalized.employmentType = 'full-time';
        else if (schedule.includes('contract')) normalized.employmentType = 'contract';
      }
      if (raw.detected_extensions?.salary) {
        normalized.descriptionSnippet = `Salary: ${raw.detected_extensions.salary}. ${normalized.descriptionSnippet}`;
      }
      return normalized;
    });
  }

  async healthCheck() {
    const data = await fetchWithRetry(this.baseUrl, {
      params: { engine: 'google_jobs', q: 'test', api_key: config.serpApiKey },
    });
    return { status: 'ok', count: data.jobs_results?.length || 0 };
  }
}

module.exports = SerpApiAdapter;
