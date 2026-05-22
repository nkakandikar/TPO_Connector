const axios = require('axios');
const logger = require('./logger');

async function fetchWithRetry(url, options = {}, retries = 3) {
  const { headers = {}, params = {}, timeout = 15000 } = options;

  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      const response = await axios.get(url, { headers, params, timeout });
      return response.data;
    } catch (err) {
      const isLast = attempt === retries;
      logger.warn(`API request failed (attempt ${attempt}/${retries})`, {
        url,
        status: err.response?.status,
        message: err.message,
      });

      if (isLast) throw err;

      const delay = Math.pow(2, attempt - 1) * 1000;
      await new Promise((resolve) => setTimeout(resolve, delay));
    }
  }
}

module.exports = { fetchWithRetry };
