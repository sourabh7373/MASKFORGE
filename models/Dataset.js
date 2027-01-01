const mongoose = require('mongoose');

const datasetVersionSchema = new mongoose.Schema({
  version: {
    type: Number,
    required: true,
  },
  fileName: {
    type: String,
    required: true,
  },
  fileSize: {
    type: Number,
    required: true,
  },
  rowCount: {
    type: Number,
    required: true,
  },
  changeLog: {
    type: String,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  }
});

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
  description: {
    type: String,
    trim: true,
    maxlength: [500, 'Description cannot exceed 500 characters'],
  },
  sourceType: {
    type: String,
    enum: ['PostgreSQL', 'MySQL', 'MongoDB', 'Snowflake', 'AWS S3', 'CSV Upload', 'JSON Upload', 'Image Dataset', 'CSV', 'JSON'],
    required: [true, 'Source type is required'],
  },
  fileName: {
    type: String,
  },
  fileFormat: {
    type: String,
    enum: ['csv', 'json', 'png', 'jpg', 'jpeg', 'zip', 'other'],
    default: 'csv',
  },
  fileSize: {
    type: Number,
    default: 0,
  },
  status: {
    type: String,
    enum: ['Ready', 'Validating', 'Processing', 'Masked', 'Error', 'Uploaded', 'Archived'],
    default: 'Ready',
    index: true,
  },
  rowCount: {
    type: Number,
    default: 0,
  },
  preview: [{
    type: mongoose.Schema.Types.Mixed,
  }],
  missingValuesCount: {
    type: Number,
    default: 0,
  },
  duplicateCount: {
    type: Number,
    default: 0,
  },
  qualityAnalysis: {
    emptyColumns: [String],
    inconsistentTypes: [String],
    invalidEmailsCount: { type: Number, default: 0 },
    invalidPhonesCount: { type: Number, default: 0 },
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
    missingCount: Number,
    uniqueCount: Number,
    confidenceScore: Number,
    confidenceLevel: String,
    suggestedMasking: String,
    // Masking strategy explicitly chosen by the user (redact | mask | email_mask | hash)
    maskingStrategy: String,
  }],
  filePath: {
    type: String,
  },
  qualityScore: {
    type: Number,
  },
  memoryUsageBytes: {
    type: Number,
  },
  currentVersion: {
    type: Number,
    default: 1,
  },
  versions: [datasetVersionSchema],
  owner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
}, {
  timestamps: true,
});

datasetSchema.index({ organizationId: 1, projectId: 1, createdAt: -1 });
datasetSchema.index({ organizationId: 1, name: 1 });

module.exports = mongoose.model('Dataset', datasetSchema);

