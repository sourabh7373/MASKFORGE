const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const User = require('../models/User');
const Organization = require('../models/Organization');
const Invitation = require('../models/Invitation');
const Activity = require('../models/Activity');
const ApiResponse = require('../utils/ApiResponse');

const JWT_SECRET = process.env.JWT_SECRET || 'maskforge_super_secret_jwt_key_2026';

function generateToken(userId) {
  return jwt.sign({ userId }, JWT_SECRET, { expiresIn: '7d' });
}

async function recordActivity(organizationId, userId, userName, action, resourceType, resourceId, resourceName, details) {
  try {
    await Activity.create({
      organizationId,
      userId,
      userName: userName || 'System User',
      action,
      resourceType,
      resourceId,
      resourceName,
      details,
    });
  } catch (err) {
    console.error('Failed to record activity:', err);
  }
}

exports.register = async (req, res, next) => {
  try {
    const { email, password, firstName, lastName, organizationName } = req.body;
    if (!email || !password || !firstName || !lastName || !organizationName) {
      return ApiResponse.error(res, 400, 'VALIDATION_ERROR', 'All fields required');
    }
    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) return ApiResponse.error(res, 400, 'DUPLICATE_EMAIL', 'A user with this email already exists');

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    const slug = organizationName.toLowerCase().replace(/[^a-z0-9]/g, '-') + '-' + crypto.randomBytes(3).toString('hex');
    const organization = await Organization.create({
      name: organizationName,
      slug,
      subscription: { plan: 'Professional Team', status: 'Active', seatsLimit: 5 },
      status: 'Active',
      contactEmail: email,
    });

    const user = await User.create({
      email: email.toLowerCase(),
      passwordHash,
      firstName,
      lastName,
      organizations: [{ organizationId: organization._id, role: 'Owner' }],
      status: 'Active',
    });

    organization.createdBy = user._id;
    await organization.save();

    await recordActivity(organization._id, user._id, `${firstName} ${lastName}`, 'ORG_CREATE', 'Organization', organization._id, organization.name, `Created organization "${organization.name}"`);

    const token = generateToken(user._id);
    return ApiResponse.success(res, 201, 'User and organization registered successfully', {
      token,
      user: { id: user._id, email: user.email, firstName: user.firstName, lastName: user.lastName, organizations: user.organizations },
      organization,
    });
  } catch (error) {
    next(error);
  }
};

exports.getOrganizations = async (req, res, next) => {
  try {
    const orgIds = req.user.organizations.map(o => o.organizationId);
    const organizations = await Organization.find({ _id: { $in: orgIds }, status: { $ne: 'Deleted' } });
    return ApiResponse.success(res, 200, 'Organizations retrieved successfully', { count: organizations.length, organizations });
  } catch (error) {
    next(error);
  }
};

exports.createOrganization = async (req, res, next) => {
  try {
    const { name, logo, description, industry, website, contactEmail, phone, address, subscription } = req.body;
    if (!name) return ApiResponse.error(res, 400, 'VALIDATION_ERROR', 'Organization name required');

    const slug = name.toLowerCase().replace(/[^a-z0-9]/g, '-') + '-' + crypto.randomBytes(3).toString('hex');
    const organization = await Organization.create({
      name, slug, logo: logo || '', description: description || '', industry: industry || 'Technology',
      website: website || '', contactEmail: contactEmail || req.user.email, phone: phone || '',
      address: address || {}, subscription: subscription || { plan: 'Professional Team', status: 'Active', seatsLimit: 5 },
      createdBy: req.user._id,
    });

    req.user.organizations.push({ organizationId: organization._id, role: 'Owner' });
    await req.user.save();

    await recordActivity(organization._id, req.user._id, `${req.user.firstName} ${req.user.lastName}`, 'ORG_CREATE', 'Organization', organization._id, organization.name, `Created organization "${organization.name}"`);

    return ApiResponse.success(res, 201, 'Organization created successfully', { organization });
  } catch (error) {
    next(error);
  }
};

exports.getOrganizationById = async (req, res, next) => {
  try {
    const org = await Organization.findById(req.params.id);
    if (!org || org.status === 'Deleted') return ApiResponse.error(res, 404, 'NOT_FOUND', 'Organization not found');
    return ApiResponse.success(res, 200, 'Organization retrieved', { organization: org });
  } catch (error) {
    next(error);
  }
};

exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return ApiResponse.error(res, 400, 'VALIDATION_ERROR', 'Email and password required');

    const user = await User.findOne({ email: email.toLowerCase() }).populate('organizations.organizationId');
    if (!user) return ApiResponse.error(res, 401, 'INVALID_CREDENTIALS', 'Invalid credentials');

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) return ApiResponse.error(res, 401, 'INVALID_CREDENTIALS', 'Invalid credentials');

    if (user.status !== 'Active') return ApiResponse.error(res, 403, 'ACCOUNT_INACTIVE', 'Account inactive');

    const token = generateToken(user._id);
    return ApiResponse.success(res, 200, 'Login successful', {
      token,
      user: { id: user._id, email: user.email, firstName: user.firstName, lastName: user.lastName, organizations: user.organizations, isSuperAdmin: user.isSuperAdmin },
    });
  } catch (error) {
    next(error);
  }
};

exports.getMe = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id).populate('organizations.organizationId');
    return ApiResponse.success(res, 200, 'User profile retrieved', { user });
  } catch (error) {
    next(error);
  }
};

exports.updateOrganization = async (req, res, next) => {
  try {
    const { name, logo, description, industry, website, contactEmail, phone, address, subscription, status } = req.body;
    const orgId = req.params.id || req.organizationId;
    let organization = await Organization.findById(orgId);
    if (!organization || organization.status === 'Deleted') return ApiResponse.error(res, 404, 'NOT_FOUND', 'Organization not found');

    if (name) organization.name = name;
    if (logo !== undefined) organization.logo = logo;
    if (description !== undefined) organization.description = description;
    if (industry) organization.industry = industry;
    if (website !== undefined) organization.website = website;
    if (contactEmail !== undefined) organization.contactEmail = contactEmail;
    if (phone !== undefined) organization.phone = phone;
    if (address) organization.address = { ...organization.address, ...address };
    if (subscription) organization.subscription = { ...organization.subscription, ...subscription };
    if (status && ['Active', 'Suspended', 'Deleted'].includes(status)) organization.status = status;

    await organization.save();
    await recordActivity(organization._id, req.user._id, `${req.user.firstName} ${req.user.lastName}`, 'ORG_UPDATE', 'Organization', organization._id, organization.name, `Updated organization "${organization.name}"`);

    return ApiResponse.success(res, 200, 'Organization updated successfully', { organization });
  } catch (error) {
    next(error);
  }
};

exports.deleteOrganization = async (req, res, next) => {
  try {
    const orgId = req.params.id || req.organizationId;
    const organization = await Organization.findById(orgId);
    if (!organization || organization.status === 'Deleted') return ApiResponse.error(res, 404, 'NOT_FOUND', 'Organization not found');

    if (req.userRole !== 'Owner' && !req.user.isSuperAdmin) {
      return ApiResponse.error(res, 403, 'FORBIDDEN', 'Only owner can delete organization');
    }

    organization.status = 'Deleted';
    await organization.save();
    await recordActivity(organization._id, req.user._id, `${req.user.firstName} ${req.user.lastName}`, 'ORG_DELETE', 'Organization', organization._id, organization.name, `Deleted organization "${organization.name}"`);

    return ApiResponse.success(res, 200, 'Organization deleted successfully', { id: orgId });
  } catch (error) {
    next(error);
  }
};

exports.getOrganizationSettings = async (req, res, next) => {
  try {
    const org = req.organization || await Organization.findById(req.params.id || req.organizationId);
    if (!org) return ApiResponse.error(res, 404, 'NOT_FOUND', 'Organization not found');
    return ApiResponse.success(res, 200, 'Organization settings retrieved', { settings: org.settings });
  } catch (error) {
    next(error);
  }
};

exports.updateOrganizationSettings = async (req, res, next) => {
  try {
    const { settings } = req.body;
    const orgId = req.params.id || req.organizationId;
    let organization = await Organization.findById(orgId);
    if (!organization) return ApiResponse.error(res, 404, 'NOT_FOUND', 'Organization not found');

    if (settings) {
      if (settings.timeZone) organization.settings.timeZone = settings.timeZone;
      if (settings.language) organization.settings.language = settings.language;
      if (settings.dateFormat) organization.settings.dateFormat = settings.dateFormat;
      if (settings.notifications) organization.settings.notifications = { ...organization.settings.notifications, ...settings.notifications };
      if (settings.security) organization.settings.security = { ...organization.settings.security, ...settings.security };
      if (settings.branding) organization.settings.branding = { ...organization.settings.branding, ...settings.branding };
    }

    await organization.save();
    await recordActivity(organization._id, req.user._id, `${req.user.firstName} ${req.user.lastName}`, 'ORG_SETTINGS_UPDATE', 'Organization', organization._id, organization.name, `Updated settings for "${organization.name}"`);

    return ApiResponse.success(res, 200, 'Organization settings updated successfully', { settings: organization.settings });
  } catch (error) {
    next(error);
  }
};

exports.getOrganizationMembers = async (req, res, next) => {
  try {
    const orgId = req.organizationId;
    const users = await User.find({ 'organizations.organizationId': orgId, status: 'Active' });

    const members = users.map(u => {
      const orgRel = u.organizations.find(o => o.organizationId.toString() === orgId.toString());
      return { id: u._id, firstName: u.firstName, lastName: u.lastName, email: u.email, role: orgRel ? orgRel.role : 'Member', createdAt: u.createdAt };
    });

    const pendingInvitations = await Invitation.find({ organizationId: orgId, status: 'Pending' });

    return ApiResponse.success(res, 200, 'Organization members retrieved', { count: members.length, members, pendingInvitations });
  } catch (error) {
    next(error);
  }
};

exports.inviteMember = async (req, res, next) => {
  try {
    const { email, role } = req.body;
    const orgId = req.organizationId;
    if (!email || !role) return ApiResponse.error(res, 400, 'VALIDATION_ERROR', 'Email and role required');

    if (!['Owner', 'Admin', 'Manager', 'Member'].includes(role)) {
      return ApiResponse.error(res, 400, 'VALIDATION_ERROR', 'Invalid role');
    }

    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      const alreadyMember = existingUser.organizations.some(o => o.organizationId.toString() === orgId.toString());
      if (alreadyMember) return ApiResponse.error(res, 400, 'ALREADY_MEMBER', 'User is already a member');
    }

    await Invitation.updateMany({ organizationId: orgId, email: email.toLowerCase(), status: 'Pending' }, { status: 'Revoked' });

    const token = 'inv_' + crypto.randomBytes(24).toString('hex');
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

    const invitation = await Invitation.create({
      organizationId: orgId, email: email.toLowerCase(), role, token, invitedBy: req.user._id, status: 'Pending', expiresAt,
    });

    await recordActivity(orgId, req.user._id, `${req.user.firstName} ${req.user.lastName}`, 'MEMBER_INVITE', 'User', invitation._id, email, `Invited ${email} as ${role}`);

    return ApiResponse.success(res, 201, 'Invitation sent successfully', { invitation: { id: invitation._id, email: invitation.email, role: invitation.role, token: invitation.token, expiresAt: invitation.expiresAt } });
  } catch (error) {
    next(error);
  }
};

exports.acceptInvitation = async (req, res, next) => {
  try {
    const { token } = req.body;
    if (!token) return ApiResponse.error(res, 400, 'VALIDATION_ERROR', 'Token required');

    const invitation = await Invitation.findOne({ token, status: 'Pending' });
    if (!invitation) return ApiResponse.error(res, 404, 'INVALID_INVITATION', 'Invitation not found or used');

    if (invitation.expiresAt < new Date()) {
      invitation.status = 'Expired';
      await invitation.save();
      return ApiResponse.error(res, 400, 'INVITATION_EXPIRED', 'Invitation expired');
    }

    let user = req.user;
    if (!user) {
      user = await User.findOne({ email: invitation.email });
      if (!user) return ApiResponse.error(res, 400, 'USER_REQUIRED', 'Please register an account with this email first');
    }

    const alreadyMember = user.organizations.some(o => o.organizationId.toString() === invitation.organizationId.toString());
    if (!alreadyMember) {
      user.organizations.push({ organizationId: invitation.organizationId, role: invitation.role });
      await user.save();
    }

    invitation.status = 'Accepted';
    await invitation.save();

    await recordActivity(invitation.organizationId, user._id, `${user.firstName} ${user.lastName}`, 'MEMBER_JOIN', 'User', user._id, user.email, `Accepted invitation as ${invitation.role}`);

    return ApiResponse.success(res, 200, 'Invitation accepted successfully', { organizationId: invitation.organizationId });
  } catch (error) {
    next(error);
  }
};

exports.updateMemberRole = async (req, res, next) => {
  try {
    const { memberId } = req.params;
    const { role } = req.body;
    const orgId = req.organizationId;

    if (!['Owner', 'Admin', 'Manager', 'Member'].includes(role)) return ApiResponse.error(res, 400, 'VALIDATION_ERROR', 'Invalid role');

    const targetUser = await User.findById(memberId);
    if (!targetUser) return ApiResponse.error(res, 404, 'NOT_FOUND', 'Target user not found');

    const orgRel = targetUser.organizations.find(o => o.organizationId.toString() === orgId.toString());
    if (!orgRel) return ApiResponse.error(res, 404, 'NOT_FOUND', 'User not member of organization');

    if (orgRel.role === 'Owner') return ApiResponse.error(res, 403, 'FORBIDDEN', 'Cannot modify owner role');
    if (role === 'Owner' && req.userRole !== 'Owner') return ApiResponse.error(res, 403, 'FORBIDDEN', 'Only owner can transfer ownership');

    orgRel.role = role;
    await targetUser.save();

    await recordActivity(orgId, req.user._id, `${req.user.firstName} ${req.user.lastName}`, 'MEMBER_ROLE_UPDATE', 'User', targetUser._id, targetUser.email, `Updated ${targetUser.email} role to ${role}`);

    return ApiResponse.success(res, 200, 'Member role updated successfully', { memberId: targetUser._id, role: orgRel.role });
  } catch (error) {
    next(error);
  }
};

exports.removeMember = async (req, res, next) => {
  try {
    const { memberId } = req.params;
    const orgId = req.organizationId;

    const targetUser = await User.findById(memberId);
    if (!targetUser) return ApiResponse.error(res, 404, 'NOT_FOUND', 'Target user not found');

    const orgRelIndex = targetUser.organizations.findIndex(o => o.organizationId.toString() === orgId.toString());
    if (orgRelIndex === -1) return ApiResponse.error(res, 404, 'NOT_FOUND', 'User not member of organization');

    if (targetUser.organizations[orgRelIndex].role === 'Owner') {
      return ApiResponse.error(res, 403, 'FORBIDDEN', 'Cannot remove organization owner');
    }

    targetUser.organizations.splice(orgRelIndex, 1);
    await targetUser.save();

    await recordActivity(orgId, req.user._id, `${req.user.firstName} ${req.user.lastName}`, 'MEMBER_REMOVE', 'User', targetUser._id, targetUser.email, `Removed member ${targetUser.email}`);

    return ApiResponse.success(res, 200, 'Member removed successfully', { memberId });
  } catch (error) {
    next(error);
  }
};
