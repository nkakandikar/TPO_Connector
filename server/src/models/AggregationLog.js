const mongoose = require('mongoose');

const aggregationLogSchema = new mongoose.Schema(
  {
    startedAt: { type: Date, required: true },
    completedAt: { type: Date, default: null },
    status: {
      type: String,
      enum: ['running', 'completed', 'failed', 'partial'],
      default: 'running',
    },
    trigger: {
      type: String,
      enum: ['scheduled', 'manual'],
      default: 'scheduled',
    },
    stats: {
      totalFetched: { type: Number, default: 0 },
      uniqueJobs: { type: Number, default: 0 },
      duplicatesFound: { type: Number, default: 0 },
      newInserted: { type: Number, default: 0 },
      existingUpdated: { type: Number, default: 0 },
      staleMarked: { type: Number, default: 0 },
      errors: { type: Number, default: 0 },
    },
    sourceResults: [
      {
        source: String,
        status: { type: String, enum: ['success', 'error', 'skipped'] },
        count: { type: Number, default: 0 },
        error: { type: String, default: '' },
        durationMs: { type: Number, default: 0 },
      },
    ],
    errorDetails: [
      {
        source: String,
        message: String,
        stack: String,
      },
    ],
  },
  { timestamps: true }
);

aggregationLogSchema.index({ startedAt: -1 });
aggregationLogSchema.index({ status: 1 });

module.exports = mongoose.model('AggregationLog', aggregationLogSchema);
