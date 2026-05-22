const mongoose = require('mongoose');

const savedSearchSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    name: { type: String, required: true, trim: true },
    filters: {
      query: { type: String, default: '' },
      locations: { type: [String], default: [] },
      categories: { type: [String], default: [] },
      employmentTypes: { type: [String], default: [] },
      experienceLevels: { type: [String], default: [] },
      suitableFor: { type: [String], default: [] },
      isRemote: { type: Boolean, default: false },
      salaryMin: { type: Number, default: null },
      postedAfter: { type: Date, default: null },
      tags: { type: [String], default: [] },
    },
    isDefault: { type: Boolean, default: false },
  },
  { timestamps: true }
);

savedSearchSchema.index({ userId: 1 });

module.exports = mongoose.model('SavedSearch', savedSearchSchema);
