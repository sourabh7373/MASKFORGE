const ApiResponse = require('../utils/ApiResponse');

const tenantContext = (req, res, next) => {
  const orgId = req.headers['x-organization-id'] || req.query.organizationId || req.body.organizationId;
  
  if (orgId) {
    req.tenantId = orgId;
    if (req.user && !req.user.isSuperAdmin) {
      const isMember = req.user.organizations.some(
        org => (org.organizationId._id?.toString() || org.organizationId.toString()) === orgId
      );
      if (!isMember) {
        return ApiResponse.error(res, 403, 'TENANT_MISMATCH', 'Access denied to organization resource');
      }
    }
  }
  next();
};

module.exports = tenantContext;
