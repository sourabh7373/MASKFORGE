const express = require('express');
const router = express.Router();
const coreController = require('../controllers/coreController');

// Dashboard Routes
router.get('/dashboard/stats', coreController.getDashboardStats);

// Project Routes
router.get('/projects', coreController.getProjects);
router.get('/projects/:id', coreController.getProjectById);
router.post('/projects', coreController.createProject);
router.put('/projects/:id', coreController.updateProject);
router.delete('/projects/:id', coreController.deleteProject);

// Dataset Routes
router.get('/datasets', coreController.getDatasets);
router.get('/datasets/:id', coreController.getDatasetById);
router.post('/datasets', coreController.createDataset);
router.delete('/datasets/:id', coreController.deleteDataset);

// Data Processing Workflow Routes
router.post('/processing/start', coreController.startProcessingJob);
router.get('/processing/jobs/:id', coreController.getProcessingJobStatus);

// Activity Management Routes
router.get('/activities', coreController.getActivities);

module.exports = router;
