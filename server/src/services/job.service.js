const Job = require('../models/Job');

function getStartOfDayIST() {
  const now = new Date();
  const istOffset = 5.5 * 60 * 60 * 1000;
  const istNow = new Date(now.getTime() + istOffset);
  const istMidnight = new Date(istNow.getFullYear(), istNow.getMonth(), istNow.getDate());
  return new Date(istMidnight.getTime() - istOffset);
}

async function queryJobs(params) {
  const {
    page = 1,
    limit = 25,
    search,
    location,
    category,
    type,
    experience,
    remote,
    suitableFor,
    salaryMin,
    postedAfter,
    sort = 'newest',
    newToday,
  } = params;

  const filter = { isActive: true };

  if (search) {
    filter.$text = { $search: search };
  }

  if (location) {
    const locations = location.split(',').map((l) => l.trim());
    filter.$or = locations.map((loc) => ({
      location: { $regex: loc, $options: 'i' },
    }));
  }

  if (category) {
    filter.category = { $in: category.split(',').map((c) => c.trim()) };
  }

  if (type) {
    filter.employmentType = { $in: type.split(',').map((t) => t.trim()) };
  }

  if (experience) {
    filter.experienceLevel = { $in: experience.split(',').map((e) => e.trim()) };
  }

  if (remote === 'true') {
    filter.isRemote = true;
  }

  if (suitableFor) {
    filter.suitableFor = { $in: suitableFor.split(',').map((s) => s.trim()) };
  }

  if (salaryMin) {
    filter.salaryMax = { $gte: Number(salaryMin) };
  }

  if (postedAfter) {
    filter.postedAt = { $gte: new Date(postedAfter) };
  }

  if (newToday === 'true') {
    filter.firstSeenAt = { $gte: getStartOfDayIST() };
  }

  const sortOptions = {
    newest: { firstSeenAt: -1 },
    oldest: { firstSeenAt: 1 },
    salary: { salaryMax: -1, firstSeenAt: -1 },
    relevance: search ? { score: { $meta: 'textScore' }, firstSeenAt: -1 } : { firstSeenAt: -1 },
  };

  const skip = (Number(page) - 1) * Number(limit);

  const projection = search ? { score: { $meta: 'textScore' } } : {};

  const [jobs, total] = await Promise.all([
    Job.find(filter, projection)
      .sort(sortOptions[sort] || sortOptions.newest)
      .skip(skip)
      .limit(Number(limit))
      .select('-rawData -description'),
    Job.countDocuments(filter),
  ]);

  return {
    data: jobs,
    pagination: {
      page: Number(page),
      limit: Number(limit),
      total,
      pages: Math.ceil(total / Number(limit)),
    },
  };
}

async function getJobById(id) {
  return Job.findById(id);
}

async function getDashboardStats() {
  const startOfDay = getStartOfDayIST();
  const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

  const [totalActive, newToday, byCategory, byLocation, bySource, trend7Days] =
    await Promise.all([
      Job.countDocuments({ isActive: true }),
      Job.countDocuments({ isActive: true, firstSeenAt: { $gte: startOfDay } }),
      Job.aggregate([
        { $match: { isActive: true } },
        { $group: { _id: '$category', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 10 },
      ]),
      Job.aggregate([
        { $match: { isActive: true } },
        { $group: { _id: '$city', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 10 },
      ]),
      Job.aggregate([
        { $match: { isActive: true } },
        { $group: { _id: '$source', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
      ]),
      Job.aggregate([
        { $match: { firstSeenAt: { $gte: sevenDaysAgo } } },
        {
          $group: {
            _id: {
              $dateToString: { format: '%Y-%m-%d', date: '$firstSeenAt' },
            },
            count: { $sum: 1 },
          },
        },
        { $sort: { _id: 1 } },
      ]),
    ]);

  return {
    totalActive,
    newToday,
    byCategory: byCategory.map((c) => ({ category: c._id || 'Unknown', count: c.count })),
    byLocation: byLocation.map((l) => ({ location: l._id || 'Unknown', count: l.count })),
    bySource: bySource.map((s) => ({ source: s._id, count: s.count })),
    trend7Days: trend7Days.map((t) => ({ date: t._id, count: t.count })),
  };
}

module.exports = { queryJobs, getJobById, getDashboardStats };
