const BaseAdapter = require('./BaseAdapter');
const { fetchWithRetry } = require('../utils/apiHelper');
const { normalize } = require('../utils/normalizer');
const config = require('../config');
const logger = require('../utils/logger');

class JSearchAdapter extends BaseAdapter {
  constructor() {
    super('jsearch', { enabled: !!config.rapidApiKey, priority: 2 });
    this.baseUrl = 'https://jsearch.p.rapidapi.com/search';
  }

  async fetchJobs(searchParams) {
    const { query = 'fresher software developer India', page = 1 } = searchParams;

    const data = await fetchWithRetry(this.baseUrl, {
      headers: {
        'X-RapidAPI-Key': config.rapidApiKey,
        'X-RapidAPI-Host': 'jsearch.p.rapidapi.com',
      },
      params: {
        query,
        page: String(page),
        num_pages: '1',
        date_posted: 'week',
        job_requirements: 'no_experience',
      },
    });

    const results = data.data || [];
    logger.info(`JSearch: fetched ${results.length} jobs for "${query}"`);

    return results.map((raw) => {
      const mapped = {
        ...raw,
        title: raw.job_title,
        company: raw.employer_name,
        employer_name: raw.employer_name,
        employer_logo: raw.employer_logo,
        location: [raw.job_city, raw.job_state, raw.job_country].filter(Boolean).join(', '),
        job_city: raw.job_city,
        job_description: raw.job_description,
        job_apply_link: raw.job_apply_link,
        job_posted_at_datetime_utc: raw.job_posted_at_datetime_utc,
        job_id: raw.job_id,
      };
      const normalized = normalize(mapped, 'jsearch');
      normalized.city = raw.job_city || '';
      normalized.state = raw.job_state || '';
      if (raw.job_min_salary) normalized.salaryMin = raw.job_min_salary;
      if (raw.job_max_salary) normalized.salaryMax = raw.job_max_salary;
      if (raw.job_salary_period) normalized.salaryPeriod = raw.job_salary_period.toLowerCase();
      return normalized;
    });
  }

  async healthCheck() {
    const data = await fetchWithRetry(this.baseUrl, {
      headers: {
        'X-RapidAPI-Key': config.rapidApiKey,
        'X-RapidAPI-Host': 'jsearch.p.rapidapi.com',
      },
      params: { query: 'test', num_pages: '1' },
    });
    return { status: 'ok', count: data.data?.length || 0 };
  }
}

module.exports = JSearchAdapter;
