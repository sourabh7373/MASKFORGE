const express = require('express');
const router = express.Router();
const classificationController = require('../controllers/classificationController');
const { authenticate, validateTenant } = require('../middleware/auth');

router.use(authenticate);
router.use(validateTenant);
router.use((req, res, next) => { console.log("Incoming request:", req.method, req.url, "Headers:", req.headers["x-organization-id"]); next(); });

router.get('/review-queue', classificationController.getReviewQueue);
router.get('/statistics', classificationController.getClassificationStatistics);
router.get('/', classificationController.getClassifications);
router.get('/:id', classificationController.getClassificationById);
router.patch('/:id', classificationController.updateClassification);
router.post('/:id/review', classificationController.reviewClassification);

module.exports = router;
