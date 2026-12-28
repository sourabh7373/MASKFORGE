const express = require('express');
const router = express.Router();
const orgController = require('../controllers/organizationController');
const { authenticate, validateTenant, requireRole } = require('../middleware/auth');

// Auth & Profile Routes
router.post('/auth/register', orgController.register);
router.post('/auth/login', orgController.login);
router.get('/auth/me', authenticate, orgController.getMe);

// Organization CRUD & Settings Routes
router.get('/organizations', authenticate, orgController.getOrganizations);
router.post('/organizations', authenticate, orgController.createOrganization);
router.get('/organizations/:id', authenticate, orgController.getOrganizationById);
router.put('/organizations/:id', authenticate, validateTenant, requireRole(['Admin', 'Owner']), orgController.updateOrganization);
router.delete('/organizations/:id', authenticate, validateTenant, requireRole(['Owner']), orgController.deleteOrganization);

// Organization Settings
router.get('/organizations/:id/settings', authenticate, validateTenant, orgController.getOrganizationSettings);
router.put('/organizations/:id/settings', authenticate, validateTenant, requireRole(['Admin', 'Owner']), orgController.updateOrganizationSettings);

// Organization Members & Invitations
router.get('/organizations/:id/members', authenticate, validateTenant, orgController.getOrganizationMembers);
router.post('/organizations/:id/invite', authenticate, validateTenant, requireRole(['Admin', 'Owner']), orgController.inviteMember);
router.post('/invitations/accept', authenticate, orgController.acceptInvitation);
router.put('/organizations/:id/members/:memberId/role', authenticate, validateTenant, requireRole(['Admin', 'Owner']), orgController.updateMemberRole);
router.delete('/organizations/:id/members/:memberId', authenticate, validateTenant, requireRole(['Admin', 'Owner']), orgController.removeMember);

module.exports = router;
