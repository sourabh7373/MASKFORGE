const express = require('express');
const SystemController = require('../controllers/systemController');

const router = express.Router();

router.get('/health', SystemController.getHealth);
router.get('/status', SystemController.getStatus);

module.exports = router;
