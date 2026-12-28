const mongoose = require('mongoose');

const invitationSchema = new mongoose.Schema({
  organizationId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Organization',
    required: [true, 'Organization ID is required'],
    index: true,
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    lowercase: true,
    trim: true,
  },
  role: {
    type: String,
    enum: ['Owner', 'Admin', 'Manager', 'Member'],
    default: 'Member',
  },
  token: {
    type: String,
    required: [true, 'Invitation token is required'],
    unique: true,
    index: true,
  },
  invitedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
  status: {
    type: String,
    enum: ['Pending', 'Accepted', 'Expired', 'Revoked'],
    default: 'Pending',
    index: true,
  },
  expiresAt: {
    type: Date,
    required: true,
  },
}, {
  timestamps: true,
});

invitationSchema.index({ organizationId: 1, email: 1 });
invitationSchema.index({ token: 1 });

module.exports = mongoose.model('Invitation', invitationSchema);
