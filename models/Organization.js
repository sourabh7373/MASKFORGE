const mongoose = require('mongoose');

const organizationSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Organization name is required'],
    trim: true,
    maxlength: [100, 'Organization name cannot exceed 100 characters'],
  },
  slug: {
    type: String,
    required: [true, 'Organization slug is required'],
    unique: true,
    lowercase: true,
    trim: true,
    index: true,
  },
  tier: {
    type: String,
    enum: ['Free', 'Pro', 'Enterprise'],
    default: 'Pro',
  },
  settings: {
    allowedIpRanges: [String],
    dataRetentionDays: { type: Number, default: 90 },
    requireApprovalForMasking: { type: Boolean, default: false },
  },
}, {
  timestamps: true,
});

module.exports = mongoose.model('Organization', organizationSchema);
