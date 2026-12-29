const express = require('express');
const router = express.Router();
const coreController = require('../controllers/coreController');
const { authenticate, validateTenant, requireRole } = require('../middleware/auth');
const multer = require('multer');

// Configure secure in-memory storage for file uploads
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
  fileFilter: (req, file, cb) => {
    const allowedTypes = ['text/csv', 'application/json', 'image/png', 'image/jpeg', 'application/vnd.ms-excel'];
    if (allowedTypes.includes(file.mimetype) || file.originalname.match(/\.(csv|json|png|jpg|jpeg)$/i)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file format. Only CSV, JSON and image formats are supported.'), false);
    }
  }
});

// Dashboard Routes
router.get('/dashboard/stats', coreController.getDashboardStats);

// Project Routes
router.get('/projects', coreController.getProjects);
router.get('/projects/:id', coreController.getProjectById);
router.post('/projects', coreController.createProject);
router.put('/projects/:id', coreController.updateProject);
router.delete('/projects/:id', coreController.deleteProject);
router.put('/projects/:id/members', coreController.updateProjectMembers);
router.get('/projects/:id/statistics', coreController.getProjectStatistics);

// Dataset Routes
router.get('/datasets', coreController.getDatasets);
router.get('/datasets/:id', coreController.getDatasetById);
router.post('/datasets', coreController.createDataset);
router.put('/datasets/:id', coreController.updateDataset);
router.delete('/datasets/:id', coreController.deleteDataset);
router.post('/datasets/upload', upload.single('file'), coreController.uploadDatasetFile);
router.get('/datasets/:id/download', coreController.downloadDataset);
router.get('/datasets/:id/versions', coreController.getDatasetVersions);

// Data Processing Workflow Routes
router.post('/processing/start', coreController.startProcessingJob);
router.get('/processing/jobs/:id', coreController.getProcessingJobStatus);

// Activity Management Routes
router.get('/activities', coreController.getActivities);

module.exports = router;

