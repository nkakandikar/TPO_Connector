const { generateFingerprint } = require('./fingerprint');

const TECH_KEYWORDS = [
  'javascript', 'typescript', 'python', 'java', 'c++', 'c#', 'go', 'rust', 'ruby', 'php',
  'react', 'angular', 'vue', 'node.js', 'express', 'django', 'flask', 'spring', 'dotnet',
  'html', 'css', 'sql', 'nosql', 'mongodb', 'postgresql', 'mysql', 'redis',
  'aws', 'azure', 'gcp', 'docker', 'kubernetes', 'jenkins', 'git',
  'machine learning', 'deep learning', 'ai', 'data science', 'nlp',
  'android', 'ios', 'swift', 'kotlin', 'flutter', 'react native',
  'selenium', 'cypress', 'testing', 'devops', 'ci/cd',
];

const FRESHER_KEYWORDS = ['fresher', 'entry level', 'entry-level', 'junior', 'graduate', 'campus', 'intern', '0-1 year', '0-2 year', 'trainee'];
const DEGREE_PATTERNS = [
  { pattern: /\bb\.?\s*tech\b/i, degree: 'BTech' },
  { pattern: /\bb\.?\s*e\.?\b/i, degree: 'BE' },
  { pattern: /\bmca\b/i, degree: 'MCA' },
  { pattern: /\bm\.?\s*tech\b/i, degree: 'MTech' },
  { pattern: /\bbca\b/i, degree: 'BCA' },
  { pattern: /\bb\.?\s*sc\b/i, degree: 'BSc' },
];

function stripHtml(html) {
  return (html || '').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
}

function truncate(text, maxLen) {
  if (!text || text.length <= maxLen) return text || '';
  return text.substring(0, maxLen - 3) + '...';
}

function extractTags(text) {
  const combined = (text || '').toLowerCase();
  return TECH_KEYWORDS.filter((kw) => combined.includes(kw));
}

function detectExperienceLevel(text) {
  const combined = (text || '').toLowerCase();
  if (FRESHER_KEYWORDS.some((kw) => combined.includes(kw))) return 'fresher';
  if (/\b[0-1]\s*[-–]\s*[1-2]\s*year/i.test(combined)) return 'entry-level';
  if (/\b[3-9]\s*[-–]\s*\d+\s*year/i.test(combined)) return 'mid-level';
  return 'unknown';
}

function detectDegrees(text) {
  const combined = (text || '').toLowerCase();
  const found = [];
  for (const { pattern, degree } of DEGREE_PATTERNS) {
    if (pattern.test(combined) && !found.includes(degree)) {
      found.push(degree);
    }
  }
  return found;
}

function detectRemote(title, location, description) {
  const combined = `${title} ${location} ${description}`.toLowerCase();
  return /\b(remote|work from home|wfh|fully remote)\b/.test(combined);
}

function detectEmploymentType(text) {
  const lower = (text || '').toLowerCase();
  if (/\bintern(ship)?\b/.test(lower)) return 'internship';
  if (/\bcontract\b/.test(lower)) return 'contract';
  if (/\bpart[\s-]?time\b/.test(lower)) return 'part-time';
  if (/\bfull[\s-]?time\b/.test(lower)) return 'full-time';
  return 'unknown';
}

function calculateQualityScore(job) {
  let score = 0;
  if (job.title) score += 20;
  if (job.company) score += 15;
  if (job.location || job.city) score += 15;
  if (job.description && job.description.length > 50) score += 15;
  if (job.salaryMin || job.salaryMax) score += 10;
  if (job.applyUrl) score += 10;
  if (job.requirements && job.requirements.length > 0) score += 5;
  if (job.postedAt) score += 5;
  if (job.companyLogoUrl) score += 5;
  return score;
}

function normalize(rawJob, source) {
  const title = rawJob.title || 'Untitled Position';
  const company = rawJob.company || rawJob.company_name || rawJob.employer_name || 'Unknown Company';
  const location = rawJob.location || rawJob.job_city || rawJob.candidate_required_location || '';
  const description = rawJob.description || rawJob.job_description || '';
  const cleanDesc = stripHtml(description);

  const combinedText = `${title} ${cleanDesc}`;

  const job = {
    title,
    company,
    location,
    city: (location || '').split(',')[0].trim(),
    state: '',
    country: 'India',
    isRemote: detectRemote(title, location, cleanDesc),
    description: cleanDesc,
    descriptionSnippet: truncate(cleanDesc, 500),
    requirements: [],
    employmentType: detectEmploymentType(combinedText),
    experienceLevel: detectExperienceLevel(combinedText),
    category: '',
    salaryMin: null,
    salaryMax: null,
    salaryCurrency: 'INR',
    salaryPeriod: 'unknown',
    applyUrl: rawJob.redirect_url || rawJob.job_apply_link || rawJob.url || '',
    sourceUrl: rawJob.sourceUrl || '',
    companyLogoUrl: rawJob.company_logo || rawJob.employer_logo || '',
    tags: extractTags(combinedText),
    suitableFor: detectDegrees(combinedText),
    postedAt: rawJob.created || rawJob.job_posted_at_datetime_utc || rawJob.publication_date
      ? new Date(rawJob.created || rawJob.job_posted_at_datetime_utc || rawJob.publication_date)
      : null,
    source,
    sourceId: String(rawJob.id || rawJob.job_id || ''),
    rawData: rawJob,
  };

  job.fingerprint = generateFingerprint(job);
  job.qualityScore = calculateQualityScore(job);
  job.firstSeenAt = new Date();
  job.lastSeenAt = new Date();

  return job;
}

module.exports = { normalize, extractTags, detectExperienceLevel, detectDegrees, detectRemote, calculateQualityScore, stripHtml };
