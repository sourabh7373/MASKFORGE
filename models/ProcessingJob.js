const mongoose = require('mongoose');

const processingJobSchema = new mongoose.Schema({
  organizationId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Organization',
    required: [true, 'Organization ID is required'],
    index: true,
  },
  projectId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Project',
    required: [true, 'Project ID is required'],
    index: true,
  },
  datasetId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Dataset',
    required: [true, 'Dataset ID is required'],
    index: true,
  },
  status: {
    type: String,
    enum: ['Queued', 'Validating', 'Processing', 'Completed', 'Failed'],
    default: 'Queued',
    index: true,
  },
  progress: {
    type: Number,
    default: 0,
    min: 0,
    max: 100,
  },
  rowsProcessed: {
    type: Number,
    default: 0,
  },
  maskingRulesApplied: {
    type: Number,
    default: 0,
  },
  errorMessage: {
    type: String,
  },
  executedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
}, {
  timestamps: true,
});

processingJobSchema.index({ organizationId: 1, createdAt: -1 });

module.exports = mongoose.model('ProcessingJob', processingJobSchema);
