const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Organization = require('../models/Organization');
const ApiResponse = require('../utils/ApiResponse');

const JWT_SECRET = process.env.JWT_SECRET || 'maskforge_super_secret_jwt_key_2026';

/**
 * Middleware to authenticate requests using JWT Bearer token
 * Extracts user and injects req.user
 */
const authenticate = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return ApiResponse.error(res, 401, 'UNAUTHORIZED', 'Access token missing or malformed');
    }

    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, JWT_SECRET);

    const user = await User.findById(decoded.userId).populate('organizations.organizationId');
    if (!user || user.status !== 'Active') {
      return ApiResponse.error(res, 401, 'UNAUTHORIZED', 'User not found or inactive');
    }

    req.user = user;
    next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return ApiResponse.error(res, 401, 'TOKEN_EXPIRED', 'Authentication token has expired');
    }
    return ApiResponse.error(res, 401, 'INVALID_TOKEN', 'Authentication token is invalid');
  }
};

authenticate.authenticate = authenticate;

/**
 * Tenant Isolation & Membership Validation Middleware
 * Ensures user belongs to the requested organization and populates req.organization
 */
authenticate.validateTenant = async (req, res, next) => {
  try {
    const orgId = req.headers['x-organization-id'] || req.query.organizationId || req.body.organizationId;

    if (!orgId) {
      // If user has default organization in organizations array, pick the first one
      if (req.user && req.user.organizations && req.user.organizations.length > 0) {
        req.organizationId = req.user.organizations[0].organizationId._id || req.user.organizations[0].organizationId;
        const org = await Organization.findById(req.organizationId);
        if (org) {
          req.organization = org;
          return next();
        }
      }
      return ApiResponse.error(res, 400, 'TENANT_REQUIRED', 'Organization ID header (X-Organization-ID) is required');
    }

    // Check if user is member of this organization or is super admin
    const isMember = req.user.isSuperAdmin || req.user.organizations.some(
      o => (o.organizationId._id ? o.organizationId._id.toString() : o.organizationId.toString()) === orgId.toString()
    );

    if (!isMember) {
      return ApiResponse.error(res, 403, 'CROSS_TENANT_FORBIDDEN', 'Access denied: You are not a member of this organization');
    }

    const organization = await Organization.findById(orgId);
    if (!organization || organization.status === 'Deleted') {
      return ApiResponse.error(res, 404, 'ORGANIZATION_NOT_FOUND', 'Organization not found or deleted');
    }

    if (organization.status === 'Suspended') {
      return ApiResponse.error(res, 403, 'ORGANIZATION_SUSPENDED', 'This organization has been suspended');
    }

    req.organizationId = organization._id; console.log("Middleware: req.organizationId set to", req.organizationId);
    req.organization = organization;
    req.activeOrganizationId = organization._id;

    // Determine current user's role in this org
    const membership = req.user.organizations.find(
      o => (o.organizationId._id ? o.organizationId._id.toString() : o.organizationId.toString()) === organization._id.toString()
    );
    req.userRole = membership ? membership.role : (req.user.isSuperAdmin ? 'Owner' : 'Member');

    next();
  } catch (error) {
    next(error);
  }
};

/**
 * Role-Based Access Control (RBAC) Middleware factory
 * Allowed roles: 'Owner', 'Admin', 'Manager', 'Member'
 */
authenticate.requireRole = (allowedRoles = []) => {
  return (req, res, next) => {
    if (!req.user) {
      return ApiResponse.error(res, 401, 'UNAUTHORIZED', 'Authentication required');
    }

    if (req.user.isSuperAdmin) {
      return next();
    }

    const roleHierarchy = { 
      'Member': 1, 'Team Member': 1, 
      'Manager': 2, 
      'Admin': 3, 'Organization Admin': 3, 
      'Owner': 4, 'Super Admin': 4 
    };
    const userRoleValue = roleHierarchy[req.userRole] || 1;

    // Check if user has at least the minimum role required or exact match
    const hasPermission = allowedRoles.some(role => {
      const requiredValue = roleHierarchy[role] || 1;
      return userRoleValue >= requiredValue;
    });

    if (!hasPermission) {
      return ApiResponse.error(
        res,
        403,
        'FORBIDDEN',
        `Access denied. Required roles: ${allowedRoles.join(', ')}. Your role: ${req.userRole || 'Member'}`
      );
    }

    next();
  };
};

// Also support legacy named exports
exports.authenticate = authenticate;
exports.validateTenant = authenticate.validateTenant;
exports.requireRole = authenticate.requireRole;

module.exports = authenticate;

