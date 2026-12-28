const mongoose = require('mongoose');

const projectSchema = new mongoose.Schema({
  organizationId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Organization',
    required: [true, 'Organization ID is required'],
    index: true,
  },
  name: {
    type: String,
    required: [true, 'Project name is required'],
    trim: true,
    maxlength: [100, 'Project name cannot exceed 100 characters'],
  },
  description: {
    type: String,
    trim: true,
    maxlength: [500, 'Description cannot exceed 500 characters'],
  },
  status: {
    type: String,
    enum: ['Active', 'Processing', 'Archived', 'Draft'],
    default: 'Active',
    index: true,
  },
  environment: {
    type: String,
    enum: ['Production', 'Staging', 'Development', 'Sandbox'],
    default: 'Development',
  },
  tags: [String],
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
}, {
  timestamps: true,
});

projectSchema.index({ organizationId: 1, createdAt: -1 });

module.exports = mongoose.model('Project', projectSchema);
