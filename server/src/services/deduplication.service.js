const stringSimilarity = require('string-similarity');
const Job = require('../models/Job');
const logger = require('../utils/logger');

function stripUtmParams(url) {
  try {
    const u = new URL(url);
    [...u.searchParams.keys()]
      .filter((k) => k.startsWith('utm_') || k === 'ref' || k === 'source')
      .forEach((k) => u.searchParams.delete(k));
    return u.toString();
  } catch {
    return url;
  }
}

function isFuzzyDuplicate(jobA, jobB) {
  const companySim = stringSimilarity.compareTwoStrings(
    (jobA.company || '').toLowerCase(),
    (jobB.company || '').toLowerCase()
  );
  const titleSim = stringSimilarity.compareTwoStrings(
    (jobA.title || '').toLowerCase(),
    (jobB.title || '').toLowerCase()
  );

  if (companySim > 0.8 && titleSim > 0.75) {
    const sameLocation =
      (jobA.city || '').toLowerCase() === (jobB.city || '').toLowerCase() ||
      (jobA.isRemote && jobB.isRemote);
    return sameLocation;
  }
  return false;
}

async function deduplicate(normalizedJobs) {
  const unique = [];
  const duplicates = [];
  const seenFingerprints = new Set();
  const seenApplyUrls = new Set();

  for (const job of normalizedJobs) {
    if (seenFingerprints.has(job.fingerprint)) {
      duplicates.push({ job, reason: 'batch-fingerprint' });
      continue;
    }

    const cleanUrl = stripUtmParams(job.applyUrl);
    if (cleanUrl && seenApplyUrls.has(cleanUrl)) {
      duplicates.push({ job, reason: 'batch-applyUrl' });
      continue;
    }

    const existing = await Job.findOne({ fingerprint: job.fingerprint });
    if (existing) {
      await Job.updateOne(
        { _id: existing._id },
        { $set: { lastSeenAt: new Date() } }
      );
      duplicates.push({ job, reason: 'db-fingerprint' });
      seenFingerprints.add(job.fingerprint);
      continue;
    }

    if (cleanUrl) {
      const urlMatch = await Job.findOne({
        applyUrl: { $regex: cleanUrl.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), $options: 'i' },
        isActive: true,
      });
      if (urlMatch) {
        await Job.updateOne({ _id: urlMatch._id }, { $set: { lastSeenAt: new Date() } });
        duplicates.push({ job, reason: 'db-applyUrl' });
        continue;
      }
    }

    seenFingerprints.add(job.fingerprint);
    if (cleanUrl) seenApplyUrls.add(cleanUrl);
    unique.push(job);
  }

  logger.info(`Deduplication: ${unique.length} unique, ${duplicates.length} duplicates`);
  return { unique, duplicates };
}

module.exports = { deduplicate, isFuzzyDuplicate, stripUtmParams };
