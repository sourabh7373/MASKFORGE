const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const User = require('../models/User');
const Organization = require('../models/Organization');
const Invitation = require('../models/Invitation');
const ApiResponse = require('../utils/ApiResponse');

const JWT_SECRET = process.env.JWT_SECRET || 'maskforge_super_secure_jwt_secret_key_2026';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '7d';

const generateTokens = (user) => {
  const payload = { userId: user._id, email: user.email, isSuperAdmin: user.isSuperAdmin };
  const accessToken = jwt.sign(payload, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
  const refreshToken = crypto.randomBytes(40).toString('hex');
  return { accessToken, refreshToken };
};

exports.register = async (req, res, next) => {
  try {
    const { firstName, lastName, email, password, organizationName, invitationToken } = req.body;
    if (!firstName || !lastName || !email || !password) {
      return ApiResponse.error(res, 400, 'VALIDATION_ERROR', 'Please provide firstName, lastName, email, and password');
    }
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return ApiResponse.error(res, 400, 'DUPLICATE_EMAIL', 'A user with this email already exists');
    }
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);
    let organization;
    let assignedRole = 'Organization Admin';

    if (invitationToken) {
      const invitation = await Invitation.findOne({ token: invitationToken, status: 'Pending' });
      if (!invitation || invitation.expiresAt < new Date()) {
        return ApiResponse.error(res, 400, 'INVALID_INVITATION', 'Invitation token is invalid or expired');
      }
      organization = await Organization.findById(invitation.organizationId);
      if (!organization) {
        return ApiResponse.error(res, 404, 'NOT_FOUND', 'Invited organization no longer exists');
      }
      assignedRole = invitation.role;
      invitation.status = 'Accepted';
      await invitation.save();
    } else {
      const orgName = organizationName || `${firstName}'s Organization`;
      const slug = orgName.toLowerCase().replace(/[^a-z0-9]/g, '-') + '-' + Math.floor(1000 + Math.random() * 9000);
      organization = await Organization.create({ name: orgName, slug, tier: 'Pro' });
    }

    const verificationToken = crypto.randomBytes(32).toString('hex');
    const user = await User.create({
      firstName, lastName, email, passwordHash,
      organizations: [{ organizationId: organization._id, role: assignedRole, status: 'Active' }],
      emailVerificationToken: verificationToken,
      emailVerificationExpires: new Date(Date.now() + 24 * 60 * 60 * 1000),
    });

    const { accessToken, refreshToken } = generateTokens(user);
    user.refreshToken = refreshToken;
    await user.save();
    const populatedUser = await User.findById(user._id).populate('organizations.organizationId');

    return ApiResponse.success(res, 201, 'User registered successfully', {
      user: {
        _id: populatedUser._id, firstName: populatedUser.firstName, lastName: populatedUser.lastName,
        name: populatedUser.name, email: populatedUser.email, organizations: populatedUser.organizations,
        isEmailVerified: populatedUser.isEmailVerified,
      },
      token: accessToken, refreshToken, organization,
    });
  } catch (error) { next(error); }
};

exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return ApiResponse.error(res, 400, 'VALIDATION_ERROR', 'Please provide email and password');
    }
    const user = await User.findOne({ email }).populate('organizations.organizationId');
    if (!user) {
      return ApiResponse.error(res, 401, 'INVALID_CREDENTIALS', 'Invalid email or password');
    }
    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      return ApiResponse.error(res, 401, 'INVALID_CREDENTIALS', 'Invalid email or password');
    }
    const { accessToken, refreshToken } = generateTokens(user);
    user.refreshToken = refreshToken;
    await user.save();

    return ApiResponse.success(res, 200, 'Login successful', {
      user: {
        _id: user._id, firstName: user.firstName, lastName: user.lastName,
        name: user.name, email: user.email, organizations: user.organizations,
        isEmailVerified: user.isEmailVerified, profilePicture: user.profilePicture,
      },
      token: accessToken, refreshToken,
    });
  } catch (error) { next(error); }
};


exports.logout = async (req, res, next) => {
  try {
    if (req.user) {
      await User.findByIdAndUpdate(req.user._id, { $unset: { refreshToken: 1 } });
    }
    return ApiResponse.success(res, 200, 'Logout successful', null);
  } catch (error) { next(error); }
};

exports.refreshToken = async (req, res, next) => {
  try {
    const { refreshToken } = req.body;
    if (!refreshToken) {
      return ApiResponse.error(res, 400, 'VALIDATION_ERROR', 'Refresh token is required');
    }
    const user = await User.findOne({ refreshToken }).populate('organizations.organizationId');
    if (!user) {
      return ApiResponse.error(res, 403, 'INVALID_REFRESH_TOKEN', 'Refresh token is invalid or expired');
    }
    const { accessToken, refreshToken: newRefreshToken } = generateTokens(user);
    user.refreshToken = newRefreshToken;
    await user.save();

    return ApiResponse.success(res, 200, 'Token refreshed successfully', {
      token: accessToken, refreshToken: newRefreshToken,
    });
  } catch (error) { next(error); }
};

exports.forgotPassword = async (req, res, next) => {
  try {
    const { email } = req.body;
    if (!email) {
      return ApiResponse.error(res, 400, 'VALIDATION_ERROR', 'Email is required');
    }
    const user = await User.findOne({ email });
    if (!user) {
      return ApiResponse.success(res, 200, 'If a user with that email exists, a password reset link has been sent.');
    }
    const resetToken = crypto.randomBytes(32).toString('hex');
    user.resetPasswordToken = resetToken;
    user.resetPasswordExpires = new Date(Date.now() + 60 * 60 * 1000);
    await user.save();

    return ApiResponse.success(res, 200, 'Password reset instructions sent to email', {
      resetToken: process.env.NODE_ENV === 'test' ? resetToken : undefined,
    });
  } catch (error) { next(error); }
};

exports.resetPassword = async (req, res, next) => {
  try {
    const { token, newPassword } = req.body;
    if (!token || !newPassword) {
      return ApiResponse.error(res, 400, 'VALIDATION_ERROR', 'Token and newPassword are required');
    }
    const user = await User.findOne({
      resetPasswordToken: token,
      resetPasswordExpires: { $gt: Date.now() },
    });
    if (!user) {
      return ApiResponse.error(res, 400, 'INVALID_TOKEN', 'Password reset token is invalid or has expired');
    }
    const salt = await bcrypt.genSalt(10);
    user.passwordHash = await bcrypt.hash(newPassword, salt);
    user.resetPasswordToken = undefined;
    user.resetPasswordExpires = undefined;
    await user.save();

    return ApiResponse.success(res, 200, 'Password reset successful. You can now login with your new password.');
  } catch (error) { next(error); }
};

exports.verifyEmail = async (req, res, next) => {
  try {
    const { token } = req.body;
    if (!token) {
      return ApiResponse.error(res, 400, 'VALIDATION_ERROR', 'Verification token is required');
    }
    const user = await User.findOne({ emailVerificationToken: token });
    if (!user) {
      return ApiResponse.error(res, 400, 'INVALID_TOKEN', 'Email verification token is invalid or expired');
    }
    user.isEmailVerified = true;
    user.emailVerificationToken = undefined;
    user.emailVerificationExpires = undefined;
    await user.save();

    return ApiResponse.success(res, 200, 'Email verified successfully');
  } catch (error) { next(error); }
};

exports.getCurrentUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id).populate('organizations.organizationId');
    if (!user) {
      return ApiResponse.error(res, 404, 'NOT_FOUND', 'User not found');
    }
    return ApiResponse.success(res, 200, 'Current user retrieved successfully', {
      user: {
        _id: user._id, firstName: user.firstName, lastName: user.lastName,
        name: user.name, email: user.email, organizations: user.organizations,
        isEmailVerified: user.isEmailVerified, profilePicture: user.profilePicture,
      },
      activeOrganizationId: req.activeOrganizationId,
      userRole: req.userRole,
    });
  } catch (error) { next(error); }
};
