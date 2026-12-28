const mongoose = require('mongoose');

const datasetSchema = new mongoose.Schema({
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
  name: {
    type: String,
    required: [true, 'Dataset name is required'],
    trim: true,
    maxlength: [100, 'Dataset name cannot exceed 100 characters'],
  },
  sourceType: {
    type: String,
    enum: ['PostgreSQL', 'MySQL', 'MongoDB', 'Snowflake', 'AWS S3', 'CSV Upload', 'JSON Upload'],
    required: [true, 'Source type is required'],
  },
  status: {
    type: String,
    enum: ['Ready', 'Validating', 'Processing', 'Masked', 'Error'],
    default: 'Ready',
    index: true,
  },
  rowCount: {
    type: Number,
    default: 0,
  },
  sizeBytes: {
    type: Number,
    default: 0,
  },
  columns: [{
    columnName: String,
    dataType: String,
    isSensitive: Boolean,
    detectedPiiType: String,
  }],
  filePath: {
    type: String,
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
}, {
  timestamps: true,
});

datasetSchema.index({ organizationId: 1, projectId: 1, createdAt: -1 });

module.exports = mongoose.model('Dataset', datasetSchema);
