const mongoose = require('mongoose');

const companySchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  companyName: {
    type: String,
    required: true,
    trim: true,
  },
  website: {
    type: String,
    trim: true,
    default: '',
  },
  industry: {
    type: String,
    trim: true,
    default: '',
  },
  location: {
    type: String,
    trim: true,
    default: '',
  },
  employees: {
    type: String,
    default: '',
  },
  description: {
    type: String,
    default: '',
  },
  linkedin: {
    type: String,
    default: '',
  },
  technologyStack: {
    type: [String],
    default: [],
  },
  recentNews: {
    type: String,
    default: '',
  },
  decisionMakers: {
    type: [String],
    default: [],
  },
  enriched: {
    type: Boolean,
    default: false,
  },
  foundedYear: {
    type: String,
    default: '',
  },
  revenue: {
    type: String,
    default: '',
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

companySchema.index({ userId: 1, companyName: 1 });
companySchema.index({ userId: 1, industry: 1 });

module.exports = mongoose.model('Company', companySchema);
