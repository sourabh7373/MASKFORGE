const jwt = require('jsonwebtoken');
const User = require('../models/User');
const ApiResponse = require('../utils/ApiResponse');

const JWT_SECRET = process.env.JWT_SECRET || 'maskforge_super_secure_jwt_secret_key_2026';

const authenticate = async (req, res, next) => {
  try {
    let token = null;

    // Check Authorization header
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      token = authHeader.split(' ')[1];
    } else if (req.cookies && req.cookies.token) {
      token = req.cookies.token;
    }

    if (!token) {
      return ApiResponse.error(res, 401, 'UNAUTHORIZED', 'Authentication token missing or malformed');
    }

    const decoded = jwt.verify(token, JWT_SECRET);
    const user = await User.findById(decoded.userId).populate('organizations.organizationId');

    if (!user) {
      return ApiResponse.error(res, 401, 'UNAUTHORIZED', 'User belonging to this token no longer exists');
    }

    req.user = user;
    
    // Set active organization context if provided via header or query
    const orgId = req.headers['x-organization-id'] || req.query.organizationId;
    if (orgId) {
      const membership = user.organizations.find(org => org.organizationId._id.toString() === orgId || org.organizationId.toString() === orgId);
      if (membership) {
        req.activeOrganizationId = membership.organizationId._id || membership.organizationId;
        req.userRole = membership.role;
      }
    }

    if (!req.activeOrganizationId && user.organizations && user.organizations.length > 0) {
      req.activeOrganizationId = user.organizations[0].organizationId._id || user.organizations[0].organizationId;
      req.userRole = user.organizations[0].role;
    }

    next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return ApiResponse.error(res, 401, 'TOKEN_EXPIRED', 'Authentication token has expired');
    }
    return ApiResponse.error(res, 401, 'INVALID_TOKEN', 'Invalid authentication token');
  }
};

module.exports = authenticate;
