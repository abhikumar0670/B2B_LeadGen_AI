const mongoose = require('mongoose');

const emailSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  leadId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Lead',
  },
  companyName: {
    type: String,
    default: '',
  },
  recipientEmail: {
    type: String,
    default: '',
  },
  generatedEmail: {
    type: String,
    required: true,
  },
  subject: {
    type: String,
    default: '',
  },
  status: {
    type: String,
    enum: ['draft', 'sent', 'failed', 'replied'],
    default: 'draft',
  },
  sentAt: {
    type: Date,
  },
  errorMessage: {
    type: String,
    default: '',
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

emailSchema.index({ userId: 1, createdAt: -1 });

module.exports = mongoose.model('Email', emailSchema);
