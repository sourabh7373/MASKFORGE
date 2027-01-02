const express = require('express');
const router = express.Router();
const coreController = require('../controllers/coreController');
const { authenticate, validateTenant, requireRole } = require('../middleware/auth');
const multer = require('multer');

// Configure secure in-memory storage for file uploads
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 25 * 1024 * 1024 }, // 25MB limit
  fileFilter: (req, file, cb) => {
    const allowedExtensions = /\.(csv|xlsx|xls|json|jsonl|txt|zip|png|jpg|jpeg)$/i;
    const allowedMimeTypes = [
      'text/csv', 
      'application/json', 
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', 
      'application/vnd.ms-excel', 
      'application/zip', 
      'application/x-zip-compressed', 
      'text/plain',
      'application/jsonl',
      'image/png',
      'image/jpeg',
      'application/octet-stream'
    ];
    if (allowedMimeTypes.includes(file.mimetype) || allowedExtensions.test(file.originalname)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file format. Supported formats: CSV, XLSX, XLS, JSON, JSONL, TXT, ZIP.'), false);
    }
  }
});


// Dashboard Routes
router.use(authenticate);
router.get('/dashboard/stats', coreController.getDashboardStats);

// Project Routes
router.use(validateTenant); router.get('/projects', coreController.getProjects);
router.use(validateTenant); router.get('/projects/:id', coreController.getProjectById);
router.use(validateTenant); router.post('/projects', coreController.createProject);
router.use(validateTenant); router.put('/projects/:id', coreController.updateProject);
router.use(validateTenant); router.delete('/projects/:id', coreController.deleteProject);
router.use(validateTenant); router.put('/projects/:id/members', coreController.updateProjectMembers);
router.use(validateTenant); router.get('/projects/:id/statistics', coreController.getProjectStatistics);

router.use(validateTenant);
// Dataset Routes with Tenant Isolation
router.get('/datasets', coreController.getDatasets);
router.get('/datasets/:id', coreController.getDatasetById);
router.post('/datasets', coreController.createDataset);
router.put('/datasets/:id', coreController.updateDataset);
router.delete('/datasets/:id', coreController.deleteDataset);
router.get('/datasets/:id/preview', coreController.getDatasetPreview);
router.get('/datasets/:id/profiling', coreController.getDatasetProfiling);
router.post('/datasets/:id/pii-detection', coreController.runPIIDetection);
router.put('/datasets/:id/masking-strategy', coreController.updateMaskingStrategy);
router.post('/datasets/:id/masking-execute', coreController.executeMasking);
router.post('/datasets/:id/retry', coreController.retryDatasetIngestion);
router.post('/datasets/:id/associate', coreController.associateDatasetProject);
router.post('/datasets/upload', upload.single('file'), coreController.uploadDatasetFile);
router.get('/datasets/:id/download', coreController.downloadDataset);
router.get('/datasets/:id/versions', coreController.getDatasetVersions);

router.post('/datasets/:id/masking-execute', coreController.executeMasking);
router.post('/datasets/:id/retry', coreController.retryDatasetIngestion);
router.post('/datasets/:id/associate', coreController.associateDatasetProject);
router.post('/datasets/upload', upload.single('file'), coreController.uploadDatasetFile);
router.get('/datasets/:id/download', coreController.downloadDataset);
router.get('/datasets/:id/versions', coreController.getDatasetVersions);

// Data Processing Workflow Routes
router.post('/processing/start', coreController.startProcessingJob);
router.get('/processing/jobs/:id', coreController.getProcessingJobStatus);

// Activity Management Routes
router.get('/activities', coreController.getActivities);

module.exports = router;

