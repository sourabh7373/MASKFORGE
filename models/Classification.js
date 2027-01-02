const mongoose = require('mongoose');

const classificationSchema = new mongoose.Schema({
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
  columnName: {
    type: String,
    required: [true, 'Column name is required'],
  },
  detectedDataType: {
    type: String,
  },
  suggestedClassification: {
    type: String,
    enum: [
      'PII', 'Financial', 'Healthcare', 'Authentication', 'Contact',
      'Government', 'Location', 'Business', 'Other', 'Non-Sensitive', 
      'CreditCard', 'Email', 'Phone', 'Name', 'Address', 'SSN', 'IP', 'DateOfBirth', 'Passport', 'BankAccount'
    ],
  },
  finalClassification: {
    type: String,
    enum: [
      'PII', 'Financial', 'Healthcare', 'Authentication', 'Contact',
      'Government', 'Location', 'Business', 'Other', 'Non-Sensitive',
      'CreditCard', 'Email', 'Phone', 'Name', 'Address', 'SSN', 'IP', 'DateOfBirth', 'Passport', 'BankAccount'
    ],
  },
  sensitivityLevel: {
    type: String,
    enum: ['Low', 'Medium', 'High', 'Critical'],
  },
  confidenceScore: {
    type: Number,
  },
  reviewStatus: {
    type: String,
    enum: ['Pending Review', 'Approved', 'Rejected', 'Needs Correction', 'Automatically Classified'],
    default: 'Pending Review',
    index: true,
  },
  reviewerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
  reviewComments: {
    type: String,
  },
}, {
  timestamps: true,
});

classificationSchema.index({ organizationId: 1, datasetId: 1, columnName: 1 });

module.exports = mongoose.model('Classification', classificationSchema);
