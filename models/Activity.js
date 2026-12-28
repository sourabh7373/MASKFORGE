const mongoose = require('mongoose');

const activitySchema = new mongoose.Schema({
  organizationId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Organization',
    required: [true, 'Organization ID is required'],
    index: true,
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
  userName: {
    type: String,
    required: true,
  },
  action: {
    type: String,
    required: [true, 'Action is required'],
    index: true,
  },
  resourceType: {
    type: String,
    enum: ['Project', 'Dataset', 'ProcessingJob', 'ApiKey', 'Organization', 'User'],
    required: true,
  },
  resourceId: {
    type: mongoose.Schema.Types.ObjectId,
  },
  resourceName: {
    type: String,
  },
  details: {
    type: String,
  },
}, {
  timestamps: true,
});

activitySchema.index({ organizationId: 1, createdAt: -1 });

module.exports = mongoose.model('Activity', activitySchema);
