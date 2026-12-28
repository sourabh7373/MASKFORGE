const bcrypt = require('bcryptjs');
const crypto = require('crypto');
const User = require('../models/User');
const Organization = require('../models/Organization');
const Invitation = require('../models/Invitation');
const ApiResponse = require('../utils/ApiResponse');

// Update User Profile
exports.updateProfile = async (req, res, next) => {
  try {
    const { firstName, lastName, profilePicture } = req.body;
    const user = await User.findById(req.user._id);
    if (!user) {
      return ApiResponse.error(res, 404, 'NOT_FOUND', 'User not found');
    }
    if (firstName) user.firstName = firstName;
    if (lastName) user.lastName = lastName;
    if (profilePicture !== undefined) user.profilePicture = profilePicture;
    await user.save();
    const updatedUser = await User.findById(user._id).populate('organizations.organizationId');

    return ApiResponse.success(res, 200, 'Profile updated successfully', {
      user: {
        _id: updatedUser._id, firstName: updatedUser.firstName, lastName: updatedUser.lastName,
        name: updatedUser.name, email: updatedUser.email, organizations: updatedUser.organizations,
        profilePicture: updatedUser.profilePicture,
      },
    });
  } catch (error) { next(error); }
};

// Change Password
exports.changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword) {
      return ApiResponse.error(res, 400, 'VALIDATION_ERROR', 'Current and new passwords are required');
    }
    const user = await User.findById(req.user._id);
    const isMatch = await bcrypt.compare(currentPassword, user.passwordHash);
    if (!isMatch) {
      return ApiResponse.error(res, 401, 'INVALID_PASSWORD', 'Current password is incorrect');
    }
    const salt = await bcrypt.genSalt(10);
    user.passwordHash = await bcrypt.hash(newPassword, salt);
    await user.save();

    return ApiResponse.success(res, 200, 'Password changed successfully');
  } catch (error) { next(error); }
};

// Get Organization Members
exports.getOrganizationMembers = async (req, res, next) => {
  try {
    const orgId = req.params.id || req.activeOrganizationId;
    const users = await User.find({ 'organizations.organizationId': orgId }).select('-passwordHash -refreshToken');
    const members = users.map(u => {
      const orgMembership = u.organizations.find(o => o.organizationId.toString() === orgId.toString());
      return {
        _id: u._id, firstName: u.firstName, lastName: u.lastName, name: u.name,
        email: u.email, role: orgMembership ? orgMembership.role : 'Team Member',
        status: orgMembership ? orgMembership.status : 'Active',
        isEmailVerified: u.isEmailVerified, createdAt: u.createdAt,
      };
    });
    const invitations = await Invitation.find({ organizationId: orgId, status: 'Pending' });

    return ApiResponse.success(res, 200, 'Organization members retrieved successfully', { members, invitations });
  } catch (error) { next(error); }
};

// Invite Team Member
exports.inviteMember = async (req, res, next) => {
  try {
    const orgId = req.params.id || req.activeOrganizationId;
    const { email, role } = req.body;
    if (!email) {
      return ApiResponse.error(res, 400, 'VALIDATION_ERROR', 'Email is required');
    }
    const organization = await Organization.findById(orgId);
    if (!organization) {
      return ApiResponse.error(res, 404, 'NOT_FOUND', 'Organization not found');
    }
    const existingUser = await User.findOne({ email, 'organizations.organizationId': orgId });
    if (existingUser) {
      return ApiResponse.error(res, 400, 'ALREADY_MEMBER', 'User is already a member of this organization');
    }
    await Invitation.deleteMany({ organizationId: orgId, email, status: 'Pending' });
    const token = crypto.randomBytes(32).toString('hex');
    const invitation = await Invitation.create({
      organizationId: orgId, email, role: role || 'Team Member',
      token, invitedBy: req.user._id,
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    });

    return ApiResponse.success(res, 201, 'Invitation sent successfully', {
      invitation, inviteUrl: `/register?invitationToken=${token}`,
    });
  } catch (error) { next(error); }
};


// Update Member Role
exports.updateMemberRole = async (req, res, next) => {
  try {
    const { id: orgId, userId } = req.params;
    const { role } = req.body;
    if (!['Super Admin', 'Organization Admin', 'Manager', 'Team Member'].includes(role)) {
      return ApiResponse.error(res, 400, 'VALIDATION_ERROR', 'Invalid role specified');
    }
    const user = await User.findById(userId);
    if (!user) {
      return ApiResponse.error(res, 404, 'NOT_FOUND', 'User not found');
    }
    const membership = user.organizations.find(o => o.organizationId.toString() === orgId.toString());
    if (!membership) {
      return ApiResponse.error(res, 404, 'NOT_FOUND', 'User is not a member of this organization');
    }
    membership.role = role;
    await user.save();

    return ApiResponse.success(res, 200, 'Member role updated successfully', { user: { _id: user._id, email: user.email, role } });
  } catch (error) { next(error); }
};

// Remove Team Member
exports.removeMember = async (req, res, next) => {
  try {
    const { id: orgId, userId } = req.params;
    if (userId === req.user._id.toString()) {
      return ApiResponse.error(res, 400, 'ACTION_NOT_ALLOWED', 'You cannot remove yourself from the organization');
    }
    const user = await User.findById(userId);
    if (!user) {
      return ApiResponse.error(res, 404, 'NOT_FOUND', 'User not found');
    }
    user.organizations = user.organizations.filter(o => o.organizationId.toString() !== orgId.toString());
    await user.save();

    return ApiResponse.success(res, 200, 'Team member removed successfully', { userId });
  } catch (error) { next(error); }
};
