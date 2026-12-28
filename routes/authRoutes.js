const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const userController = require('../controllers/userController');
const auth = require('../middleware/auth');
const rbac = require('../middleware/rbac');
const tenantContext = require('../middleware/tenant');
const authRateLimiter = require('../middleware/rateLimiter');

// Public Auth Routes with Rate Limiting
router.post('/auth/register', authRateLimiter(5, 15 * 60 * 1000), authController.register);
router.post('/auth/login', authRateLimiter(10, 15 * 60 * 1000), authController.login);
router.post('/auth/refresh', authController.refreshToken);
router.post('/auth/forgot-password', authRateLimiter(5, 15 * 60 * 1000), authController.forgotPassword);
router.post('/auth/reset-password', authController.resetPassword);
router.post('/auth/verify-email', authController.verifyEmail);

// Protected Auth & User Routes
router.post('/auth/logout', auth, authController.logout);
router.get('/auth/me', auth, authController.getCurrentUser);

router.put('/users/profile', auth, userController.updateProfile);
router.put('/users/change-password', auth, userController.changePassword);

// Organization / Team Management Routes (Tenant Scoped & RBAC)
router.get('/organizations/:id/members', auth, tenantContext, rbac(['Team Member', 'Manager', 'Organization Admin', 'Super Admin']), userController.getOrganizationMembers);
router.post('/organizations/:id/invite', auth, tenantContext, rbac(['Organization Admin', 'Super Admin']), userController.inviteMember);
router.patch('/organizations/:id/members/:userId/role', auth, tenantContext, rbac(['Organization Admin', 'Super Admin']), userController.updateMemberRole);
router.delete('/organizations/:id/members/:userId', auth, tenantContext, rbac(['Organization Admin', 'Super Admin']), userController.removeMember);

module.exports = router;
