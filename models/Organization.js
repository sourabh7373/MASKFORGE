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
  logo: {
    type: String,
    default: '',
  },
  description: {
    type: String,
    trim: true,
    maxlength: [500, 'Description cannot exceed 500 characters'],
  },
  industry: {
    type: String,
    default: 'Technology',
  },
  website: {
    type: String,
    default: '',
  },
  contactEmail: {
    type: String,
    default: '',
  },
  phone: {
    type: String,
    default: '',
  },
  address: {
    street: String,
    city: String,
    state: String,
    zipCode: String,
    country: String,
  },
  subscription: {
    plan: {
      type: String,
      enum: ['Free', 'Developer Sandbox', 'Professional Team', 'Enterprise'],
      default: 'Professional Team',
    },
    status: {
      type: String,
      enum: ['Active', 'PastDue', 'Canceled', 'Trialing', 'Suspended'],
      default: 'Active',
    },
    billingCycle: {
      type: String,
      enum: ['monthly', 'annual'],
      default: 'monthly',
    },
    currentPeriodEnd: Date,
    seatsLimit: {
      type: Number,
      default: 5,
    },
  },
  status: {
    type: String,
    enum: ['Active', 'Suspended', 'Deleted'],
    default: 'Active',
    index: true,
  },
  settings: {
    timeZone: {
      type: String,
      default: 'UTC',
    },
    language: {
      type: String,
      default: 'en',
    },
    dateFormat: {
      type: String,
      default: 'YYYY-MM-DD',
    },
    notifications: {
      emailAlerts: { type: Boolean, default: true },
      securityAlerts: { type: Boolean, default: true },
      weeklyDigest: { type: Boolean, default: false },
      slackWebhook: { type: String, default: '' },
    },
    security: {
      passwordMinLength: { type: Number, default: 8 },
      requireUppercase: { type: Boolean, default: true },
      requireNumbers: { type: Boolean, default: true },
      requireSpecialChars: { type: Boolean, default: true },
      mfaRequired: { type: Boolean, default: false },
      sessionTimeoutMins: { type: Number, default: 60 },
      allowedIpRanges: [String],
    },
    branding: {
      primaryColor: { type: String, default: '#6366f1' },
      accentColor: { type: String, default: '#818cf8' },
      customCss: { type: String, default: '' },
    },
    dataRetentionDays: { type: Number, default: 90 },
    requireApprovalForMasking: { type: Boolean, default: false },
  },
  tier: {
    type: String,
    enum: ['Free', 'Pro', 'Enterprise'],
    default: 'Pro',
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
}, {
  timestamps: true,
});

organizationSchema.index({ slug: 1 });
organizationSchema.index({ status: 1 });

module.exports = mongoose.model('Organization', organizationSchema);
