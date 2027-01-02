const mongoose = require('mongoose');
const Classification = require('../models/Classification');
const Dataset = require('../models/Dataset');
const Activity = require('../models/Activity');
const ApiResponse = require('../utils/ApiResponse');

exports.getClassifications = async (req, res, next) => {
  try {
    const orgId = req.organizationId;
    const { projectId, datasetId, reviewStatus } = req.query;
    const query = { organizationId: new mongoose.Types.ObjectId(orgId) };

    if (projectId) query.projectId = projectId;
    if (datasetId) query.datasetId = datasetId;
    if (reviewStatus) query.reviewStatus = reviewStatus;

    const classifications = await Classification.find(query).sort({ createdAt: -1 });
    return ApiResponse.success(res, 200, 'Classifications retrieved', { classifications });
  } catch (err) { next(err); }
};

exports.getClassificationById = async (req, res, next) => {
  try {
    const classification = await Classification.findOne({ _id: req.params.id, organizationId: req.organizationId });
    if (!classification) return ApiResponse.error(res, 404, 'NOT_FOUND', 'Classification not found');
    return ApiResponse.success(res, 200, 'Classification retrieved', { classification });
  } catch (err) { next(err); }
};

exports.updateClassification = async (req, res, next) => {
  try {
    const { finalClassification, sensitivityLevel, reviewStatus, reviewComments } = req.body;
    const classification = await Classification.findOne({ _id: req.params.id, organizationId: req.organizationId });
    if (!classification) return ApiResponse.error(res, 404, 'NOT_FOUND', 'Classification not found');

    const prev = classification.finalClassification;
    classification.finalClassification = finalClassification || classification.finalClassification;
    classification.sensitivityLevel = sensitivityLevel || classification.sensitivityLevel;
    classification.reviewStatus = reviewStatus || classification.reviewStatus;
    classification.reviewComments = reviewComments || classification.reviewComments;
    classification.reviewerId = req.user?._id;
    await classification.save();

    await Activity.create({
      organizationId: classification.organizationId,
      userId: req.user?._id,
      userName: req.user?.name || 'Admin',
      action: 'CLASSIFICATION_UPDATE',
      resourceType: 'Classification',
      resourceId: classification._id,
      details: `Updated classification for column ${classification.columnName}. Status: ${reviewStatus}. Comment: ${reviewComments || 'N/A'}`
    });

    return ApiResponse.success(res, 200, 'Classification updated', { classification });
  } catch (err) { next(err); }
};

exports.reviewClassification = async (req, res, next) => {
  try {
    const { action, reviewComments } = req.body;
    const classification = await Classification.findOne({ _id: req.params.id, organizationId: req.organizationId });
    if (!classification) return ApiResponse.error(res, 404, 'NOT_FOUND', 'Classification not found');

    if (action === 'APPROVE') {
      classification.reviewStatus = 'Approved';
      classification.finalClassification = classification.finalClassification || classification.suggestedClassification;
    }
    else if (action === 'REJECT') {
      classification.reviewStatus = 'Rejected';
      classification.finalClassification = classification.finalClassification || 'Non-Sensitive';
    }
    else if (action === 'NEEDS_CORRECTION') {
      classification.reviewStatus = 'Needs Correction';
    }
    else return ApiResponse.error(res, 400, 'INVALID_ACTION', 'Invalid review action');

    // Ensure we don't have invalid enum values if they were somehow set
    if (classification.suggestedClassification && !['PII', 'Financial', 'Healthcare', 'Authentication', 'Contact', 'Government', 'Location', 'Business', 'Other', 'Non-Sensitive', 'CreditCard', 'Email', 'Phone', 'Name', 'Address', 'SSN', 'IP', 'DateOfBirth', 'Passport', 'BankAccount'].includes(classification.suggestedClassification)) {
        classification.suggestedClassification = 'Other';
    }
    if (classification.finalClassification && !['PII', 'Financial', 'Healthcare', 'Authentication', 'Contact', 'Government', 'Location', 'Business', 'Other', 'Non-Sensitive', 'CreditCard', 'Email', 'Phone', 'Name', 'Address', 'SSN', 'IP', 'DateOfBirth', 'Passport', 'BankAccount'].includes(classification.finalClassification)) {
        classification.finalClassification = classification.suggestedClassification || 'Other';
    }

    classification.reviewComments = reviewComments;
    classification.reviewerId = req.user?._id;
    await classification.save();

    return ApiResponse.success(res, 200, 'Review processed', { classification });
  } catch (err) { next(err); }
};

exports.getReviewQueue = async (req, res, next) => {
  try {
    const orgId = req.organizationId;
    const queue = await Classification.find({ organizationId: new mongoose.Types.ObjectId(orgId), reviewStatus: 'Pending Review' }).sort({ createdAt: 1 });
    return ApiResponse.success(res, 200, 'Review queue retrieved', { count: queue.length, queue });
  } catch (err) { next(err); }
};

exports.getClassificationStatistics = async (req, res, next) => {
  try {
    const orgId = req.organizationId;
    const stats = await Classification.aggregate([
      { $match: { organizationId: new mongoose.Types.ObjectId(orgId) } },
      { $group: {
        _id: "$reviewStatus",
        count: { $sum: 1 }
      }}
    ]);
    return ApiResponse.success(res, 200, 'Statistics retrieved', { stats });
  } catch (err) { next(err); }
};
