const mongoose = require('mongoose');

const pipelineSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  leadId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Lead',
    required: true,
  },
  stage: {
    type: String,
    enum: ['new_lead', 'contacted', 'interested', 'meeting_scheduled', 'closed'],
    default: 'new_lead',
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

pipelineSchema.index({ userId: 1, stage: 1 });
pipelineSchema.index({ leadId: 1 });

module.exports = mongoose.model('Pipeline', pipelineSchema);
