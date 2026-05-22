const mongoose = require('mongoose');

const jobSchema = new mongoose.Schema(
  {
    fingerprint: { type: String, required: true, unique: true },
    sourceId: { type: String, default: '' },
    source: {
      type: String,
      required: true,
      enum: ['adzuna', 'jsearch', 'remotive', 'serpapi', 'manual'],
    },

    title: { type: String, required: true },
    company: { type: String, required: true },
    location: { type: String, default: '' },
    city: { type: String, default: '' },
    state: { type: String, default: '' },
    country: { type: String, default: 'India' },
    isRemote: { type: Boolean, default: false },

    description: { type: String, default: '' },
    descriptionSnippet: { type: String, maxlength: 500, default: '' },
    requirements: { type: [String], default: [] },
    employmentType: {
      type: String,
      enum: ['full-time', 'part-time', 'internship', 'contract', 'unknown'],
      default: 'unknown',
    },
    experienceLevel: {
      type: String,
      enum: ['fresher', 'entry-level', 'mid-level', 'unknown'],
      default: 'unknown',
    },
    category: { type: String, default: '' },

    salaryMin: { type: Number, default: null },
    salaryMax: { type: Number, default: null },
    salaryCurrency: { type: String, default: 'INR' },
    salaryPeriod: {
      type: String,
      enum: ['yearly', 'monthly', 'hourly', 'unknown'],
      default: 'unknown',
    },

    applyUrl: { type: String, required: true },
    sourceUrl: { type: String, default: '' },
    companyLogoUrl: { type: String, default: '' },

    tags: { type: [String], default: [] },
    suitableFor: {
      type: [String],
      enum: ['BE', 'BTech', 'MCA', 'MTech', 'BCA', 'BSc'],
      default: [],
    },

    postedAt: { type: Date, default: null },
    firstSeenAt: { type: Date, required: true },
    lastSeenAt: { type: Date, required: true },
    isActive: { type: Boolean, default: true },

    qualityScore: { type: Number, min: 0, max: 100, default: 0 },
    rawData: { type: mongoose.Schema.Types.Mixed, default: {} },
  },
  { timestamps: true }
);

jobSchema.index({ isActive: 1, firstSeenAt: -1 });
jobSchema.index({ isActive: 1, category: 1, location: 1 });
jobSchema.index({ isActive: 1, experienceLevel: 1 });
jobSchema.index({ company: 1, title: 1 });
jobSchema.index({ tags: 1 });
jobSchema.index(
  { title: 'text', company: 'text', description: 'text', tags: 'text' },
  { weights: { title: 10, company: 5, tags: 3, description: 1 } }
);

module.exports = mongoose.model('Job', jobSchema);
