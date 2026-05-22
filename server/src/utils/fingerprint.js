const crypto = require('crypto');

function normalizeText(text) {
  return (text || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s]/g, '')
    .replace(/\s+/g, ' ');
}

function normalizeCompany(company) {
  return normalizeText(company)
    .replace(/\b(pvt|private|ltd|limited|inc|llp|technologies|tech|solutions|india|services|systems)\b/g, '')
    .trim()
    .replace(/\s+/g, ' ');
}

function normalizeTitle(title) {
  return normalizeText(title)
    .replace(/\s*[-|/]\s*(remote|hybrid|onsite|wfh).*$/i, '')
    .replace(/\s*\(.*\)$/, '')
    .trim();
}

function generateFingerprint(job) {
  const normTitle = normalizeTitle(job.title);
  const normCompany = normalizeCompany(job.company);
  const normLocation = normalizeText((job.city || job.location || '').split(',')[0]);

  const raw = `${normTitle}|${normCompany}|${normLocation}`;
  return crypto.createHash('sha256').update(raw).digest('hex');
}

module.exports = { generateFingerprint, normalizeTitle, normalizeCompany, normalizeText };
