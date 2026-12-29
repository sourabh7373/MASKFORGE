const express = require('express');
const router = express.Router();
const userManagementController = require('../controllers/userManagementController');
const { authenticate, validateTenant, requireRole } = require('../middleware/auth');

const setOrganizationParam = (req, res, next) => {
  if (req.params.id) {
    req.activeOrganizationId = req.params.id;
  }
  next();
};

// ==================== USER MANAGEMENT ROUTES ====================
router.get(
  '/organizations/:id/users',
  authenticate,
  setOrganizationParam,
  validateTenant,
  requireRole(['Team Member', 'Team Leader', 'Manager', 'Organization Admin', 'Super Admin']),
  userManagementController.getUsers
);

router.get(
  '/organizations/:id/users/:userId',
  authenticate,
  setOrganizationParam,
  validateTenant,
  requireRole(['Team Member', 'Team Leader', 'Manager', 'Organization Admin', 'Super Admin']),
  userManagementController.getUserById
);

router.patch(
  '/organizations/:id/users/:userId/status',
  authenticate,
  setOrganizationParam,
  validateTenant,
  requireRole(['Organization Admin', 'Super Admin']),
  userManagementController.updateUserStatus
);

router.patch(
  '/organizations/:id/users/:userId/role',
  authenticate,
  setOrganizationParam,
  validateTenant,
  requireRole(['Organization Admin', 'Super Admin']),
  userManagementController.updateUserRole
);

router.delete(
  '/organizations/:id/users/:userId',
  authenticate,
  setOrganizationParam,
  validateTenant,
  requireRole(['Organization Admin', 'Super Admin']),
  userManagementController.deactivateUser
);


// ==================== TEAM MANAGEMENT ROUTES ====================
router.get(
  '/organizations/:id/teams',
  authenticate,
  setOrganizationParam,
  validateTenant,
  requireRole(['Team Member', 'Team Leader', 'Manager', 'Organization Admin', 'Super Admin']),
  userManagementController.getTeams
);

router.post(
  '/organizations/:id/teams',
  authenticate,
  setOrganizationParam,
  validateTenant,
  requireRole(['Manager', 'Organization Admin', 'Super Admin']),
  userManagementController.createTeam
);

router.put(
  '/organizations/:id/teams/:teamId',
  authenticate,
  setOrganizationParam,
  validateTenant,
  requireRole(['Manager', 'Organization Admin', 'Super Admin']),
  userManagementController.updateTeam
);

router.delete(
  '/organizations/:id/teams/:teamId',
  authenticate,
  setOrganizationParam,
  validateTenant,
  requireRole(['Organization Admin', 'Super Admin']),
  userManagementController.deleteTeam
);

router.post(
  '/organizations/:id/teams/:teamId/members',
  authenticate,
  setOrganizationParam,
  validateTenant,
  requireRole(['Team Leader', 'Manager', 'Organization Admin', 'Super Admin']),
  userManagementController.addTeamMembers
);

router.delete(
  '/organizations/:id/teams/:teamId/members/:userId',
  authenticate,
  setOrganizationParam,
  validateTenant,
  requireRole(['Team Leader', 'Manager', 'Organization Admin', 'Super Admin']),
  userManagementController.removeTeamMember
);


// ==================== ROLES & PERMISSIONS ROUTES ====================
router.get(
  '/roles-permissions',
  authenticate,
  userManagementController.getRolesAndPermissions
);

module.exports = router;