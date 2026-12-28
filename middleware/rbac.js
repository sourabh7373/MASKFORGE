const ApiResponse = require('../utils/ApiResponse');

const roleHierarchy = {
  'Super Admin': 4,
  'Organization Admin': 3,
  'Manager': 2,
  'Team Member': 1,
};

const authorize = (allowedRoles = []) => {
  return (req, res, next) => {
    if (!req.user) {
      return ApiResponse.error(res, 401, 'UNAUTHORIZED', 'User not authenticated');
    }

    if (req.user.isSuperAdmin) {
      return next();
    }

    const orgId = req.activeOrganizationId?.toString();
    const membership = req.user.organizations.find(
      org => (org.organizationId._id?.toString() || org.organizationId.toString()) === orgId
    );

    if (!membership && allowedRoles.length > 0) {
      return ApiResponse.error(res, 403, 'FORBIDDEN', 'User is not a member of the active organization');
    }

    const userRole = membership ? membership.role : 'Team Member';
    req.userRole = userRole;

    if (allowedRoles.length === 0 || allowedRoles.includes(userRole)) {
      return next();
    }

    // Check hierarchy if needed
    const userLevel = roleHierarchy[userRole] || 0;
    const hasHigherRole = allowedRoles.some(role => userLevel >= (roleHierarchy[role] || 99));

    if (hasHigherRole) {
      return next();
    }

    return ApiResponse.error(res, 403, 'FORBIDDEN', `Access denied. Required roles: ${allowedRoles.join(', ')}`);
  };
};

module.exports = authorize;
