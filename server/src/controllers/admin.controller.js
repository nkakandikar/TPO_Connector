const authService = require('../services/auth.service');
const User = require('../models/User');
const AggregationLog = require('../models/AggregationLog');
const { runAggregation, registry } = require('../services/aggregation.service');

async function createUser(req, res, next) {
  try {
    const user = await authService.createUser(req.body);
    res.status(201).json({ success: true, data: user });
  } catch (err) {
    next(err);
  }
}

async function listUsers(req, res, next) {
  try {
    const users = await User.find().sort({ createdAt: -1 });
    res.json({ success: true, data: users });
  } catch (err) {
    next(err);
  }
}

async function updateUser(req, res, next) {
  try {
    const { id } = req.params;
    const { isActive, role, college, department } = req.body;
    const update = {};
    if (typeof isActive === 'boolean') update.isActive = isActive;
    if (role) update.role = role;
    if (college !== undefined) update.college = college;
    if (department !== undefined) update.department = department;

    const user = await User.findByIdAndUpdate(id, update, { new: true });
    if (!user) {
      return res.status(404).json({ success: false, error: 'User not found' });
    }
    res.json({ success: true, data: user });
  } catch (err) {
    next(err);
  }
}

async function getAggregationLogs(req, res, next) {
  try {
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 20;
    const skip = (page - 1) * limit;

    const [logs, total] = await Promise.all([
      AggregationLog.find().sort({ startedAt: -1 }).skip(skip).limit(limit),
      AggregationLog.countDocuments(),
    ]);

    res.json({
      success: true,
      data: logs,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    });
  } catch (err) {
    next(err);
  }
}

async function triggerAggregation(req, res, next) {
  try {
    res.json({ success: true, message: 'Aggregation started in background' });
    runAggregation('manual').catch((err) => {
      require('../utils/logger').error('Manual aggregation failed', { error: err.message });
    });
  } catch (err) {
    next(err);
  }
}

async function getAdapterStatus(req, res, next) {
  try {
    const status = registry.getStatus();
    res.json({ success: true, data: status });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  createUser,
  listUsers,
  updateUser,
  getAggregationLogs,
  triggerAggregation,
  getAdapterStatus,
};
