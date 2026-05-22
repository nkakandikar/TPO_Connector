const BaseAdapter = require('./BaseAdapter');
const { fetchWithRetry } = require('../utils/apiHelper');
const { normalize } = require('../utils/normalizer');
const logger = require('../utils/logger');

class RemotiveAdapter extends BaseAdapter {
  constructor() {
    super('remotive', { enabled: true, priority: 3 });
    this.baseUrl = 'https://remotive.com/api/remote-jobs';
  }

  async fetchJobs(searchParams) {
    const { query = '', category = 'software-dev' } = searchParams;

    const data = await fetchWithRetry(this.baseUrl, {
      params: {
        category,
        search: query,
        limit: 100,
      },
    });

    const results = data.jobs || [];
    logger.info(`Remotive: fetched ${results.length} jobs for category "${category}"`);

    return results.map((raw) => {
      const mapped = {
        ...raw,
        title: raw.title,
        company: raw.company_name,
        company_name: raw.company_name,
        company_logo: raw.company_logo,
        location: raw.candidate_required_location || 'Remote',
        description: raw.description,
        url: raw.url,
        publication_date: raw.publication_date,
        id: raw.id,
      };
      const normalized = normalize(mapped, 'remotive');
      normalized.isRemote = true;
      normalized.category = raw.category || category;
      if (raw.salary) {
        normalized.descriptionSnippet = `Salary: ${raw.salary}. ${normalized.descriptionSnippet}`;
      }
      return normalized;
    });
  }

  async healthCheck() {
    const data = await fetchWithRetry(this.baseUrl, { params: { limit: 1 } });
    return { status: 'ok', count: data.jobs?.length || 0 };
  }
}

module.exports = RemotiveAdapter;
