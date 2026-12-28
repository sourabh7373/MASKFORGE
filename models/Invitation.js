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
    enum: ['Super Admin', 'Organization Admin', 'Manager', 'Team Member', 'Owner', 'Admin', 'Member'],
    default: 'Team Member',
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
    required: [true, 'Invited by user ID is required'],
  },
  status: {
    type: String,
    enum: ['Pending', 'Accepted', 'Rejected', 'Expired', 'Revoked'],
    default: 'Pending',
    index: true,
  },
  expiresAt: {
    type: Date,
    required: [true, 'Expiration date is required'],
  },
}, {
  timestamps: true,
});

invitationSchema.index({ organizationId: 1, email: 1 });
invitationSchema.index({ token: 1 });

module.exports = mongoose.model('Invitation', invitationSchema);
