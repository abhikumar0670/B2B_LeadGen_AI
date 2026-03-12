const mongoose = require('mongoose');

const leadSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  companyId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Company',
    required: true,
  },
  decisionMaker: {
    type: String,
    default: '',
  },
  email: {
    type: String,
    default: '',
  },
  linkedin: {
    type: String,
    default: '',
  },
  phone: {
    type: String,
    default: '',
  },
  leadScore: {
    type: Number,
    default: 0,
    min: 0,
    max: 100,
  },
  scoreReason: {
    type: String,
    default: '',
  },
  scoreBreakdown: {
    type: mongoose.Schema.Types.Mixed,
    default: {},
  },
  notes: {
    type: String,
    default: '',
  },
  status: {
    type: String,
    enum: ['new', 'contacted', 'interested', 'meeting_scheduled', 'closed'],
    default: 'new',
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

leadSchema.index({ userId: 1, status: 1, createdAt: -1 });
leadSchema.index({ userId: 1, companyId: 1 });
leadSchema.index({ userId: 1, leadScore: -1 });

module.exports = mongoose.model('Lead', leadSchema);
