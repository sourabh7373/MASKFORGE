const Team = require('../models/Team');
const User = require('../models/User');
const Organization = require('../models/Organization');
const mongoose = require('mongoose');
const ApiResponse = require('../utils/ApiResponse');

exports.getUsers = async (req, res, next) => {
  try {
    const orgId = req.activeOrganizationId;
    const { search, status, role, page = 1, limit = 10, sortBy = 'createdAt', sortOrder = 'desc' } = req.query;
    const query = { 'organizations.organizationId': orgId };
    if (status && status !== 'All') query['organizations.status'] = status;
    if (role && role !== 'All') query['organizations.role'] = role;
    if (search) {
      const regex = new RegExp(search, 'i');
      query.$or = [{ firstName: regex }, { lastName: regex }, { email: regex }];
    }
    const skip = (parseInt(page) - 1) * parseInt(limit);
    const sortOptions = { [sortBy]: sortOrder === 'asc' ? 1 : -1 };
    const users = await User.find(query).select('-passwordHash -refreshToken -mfaSecret').sort(sortOptions).skip(skip).limit(parseInt(limit));
    const total = await User.countDocuments(query);
    const formattedUsers = users.map(u => {
      const membership = u.organizations.find(o => o.organizationId.toString() === orgId.toString());
      return {
        _id: u._id, firstName: u.firstName, lastName: u.lastName, name: u.name,
        email: u.email, role: membership ? membership.role : 'Team Member',
        status: membership ? membership.status : 'Active', isEmailVerified: u.isEmailVerified,
        isSuperAdmin: u.isSuperAdmin, profilePicture: u.profilePicture, createdAt: u.createdAt,
      };
    });
    return ApiResponse.success(res, 200, 'Users retrieved successfully', {
      users: formattedUsers, pagination: { total, page: parseInt(page), limit: parseInt(limit), pages: Math.ceil(total / parseInt(limit)) || 1 }
    });
  } catch (error) { next(error); }
};

exports.getUserById = async (req, res, next) => {
  try {
    const orgId = req.activeOrganizationId;
    const { userId } = req.params;
    if (!userId || userId === 'undefined' || !mongoose.Types.ObjectId.isValid(userId)) {
      return ApiResponse.error(res, 400, 'VALIDATION_ERROR', 'Invalid user ID specified');
    }
    const user = await User.findById(userId).select('-passwordHash -refreshToken -mfaSecret');
    if (!user) return ApiResponse.error(res, 404, 'NOT_FOUND', 'User not found');
    const membership = user.organizations.find(o => o.organizationId.toString() === orgId.toString());
    if (!membership && !req.user.isSuperAdmin) return ApiResponse.error(res, 403, 'FORBIDDEN', 'User does not belong to this organization');
    const teams = await Team.find({ organizationId: orgId, 'members.userId': userId }).select('name description teamLeader');
    return ApiResponse.success(res, 200, 'User profile retrieved successfully', {
      user: {
        _id: user._id, firstName: user.firstName, lastName: user.lastName, name: user.name,
        email: user.email, role: membership ? membership.role : 'Team Member',
        status: membership ? membership.status : 'Active', isEmailVerified: user.isEmailVerified,
        isSuperAdmin: user.isSuperAdmin, profilePicture: user.profilePicture, createdAt: user.createdAt, teams,
      }
    });
  } catch (error) { next(error); }
};


exports.updateUserStatus = async (req, res, next) => {
  try {
    const orgId = req.activeOrganizationId;
    const { userId } = req.params;
    if (!userId || userId === 'undefined' || !mongoose.Types.ObjectId.isValid(userId)) {
      return ApiResponse.error(res, 400, 'VALIDATION_ERROR', 'Invalid user ID specified');
    }
    const { status } = req.body;
    if (!['Active', 'Inactive', 'Suspended'].includes(status)) return ApiResponse.error(res, 400, 'VALIDATION_ERROR', 'Invalid status specified');
    const user = await User.findById(userId);
    if (!user) return ApiResponse.error(res, 404, 'NOT_FOUND', 'User not found');
    const targetMembership = user.organizations.find(o => o.organizationId.toString() === orgId.toString());
    if (targetMembership && targetMembership.role === 'Organization Admin' && req.userRole !== 'Organization Admin' && !req.user.isSuperAdmin) {
      return ApiResponse.error(res, 403, 'FORBIDDEN', 'Unauthorized: Cannot modify administrator account status');
    }
    if (userId === req.user._id.toString() && status !== 'Active') return ApiResponse.error(res, 400, 'ACTION_NOT_ALLOWED', 'You cannot deactivate or suspend your own account');
    if (targetMembership) targetMembership.status = status;
    else user.organizations.push({ organizationId: orgId, role: 'Team Member', status });
    await user.save();
    return ApiResponse.success(res, 200, `User status updated to ${status}`, { userId: user._id, status });
  } catch (error) { next(error); }
};

exports.updateUserRole = async (req, res, next) => {
  try {
    const orgId = req.activeOrganizationId;
    const { userId } = req.params;
    if (!userId || userId === 'undefined' || !mongoose.Types.ObjectId.isValid(userId)) {
      return ApiResponse.error(res, 400, 'VALIDATION_ERROR', 'Invalid user ID specified');
    }
    const { role } = req.body;
    const validRoles = ['Super Admin', 'Organization Admin', 'Manager', 'Team Leader', 'Team Member', 'Member'];
    if (!validRoles.includes(role)) return ApiResponse.error(res, 400, 'VALIDATION_ERROR', 'Invalid role specified');
    const user = await User.findById(userId);
    if (!user) return ApiResponse.error(res, 404, 'NOT_FOUND', 'User not found');
    const membership = user.organizations.find(o => o.organizationId.toString() === orgId.toString());
    if (!membership) return ApiResponse.error(res, 404, 'NOT_FOUND', 'User is not a member of this organization');
    if (membership.role === 'Organization Admin' && req.userRole !== 'Organization Admin' && !req.user.isSuperAdmin) {
      return ApiResponse.error(res, 403, 'FORBIDDEN', 'Unauthorized: Cannot modify other administrator roles');
    }
    membership.role = role;
    await user.save();
    return ApiResponse.success(res, 200, 'User role updated successfully', { userId: user._id, role });
  } catch (error) { next(error); }
};

exports.deactivateUser = async (req, res, next) => {
  try {
    const orgId = req.activeOrganizationId;
    const { userId } = req.params;
    if (!userId || userId === 'undefined' || !mongoose.Types.ObjectId.isValid(userId)) {
      return ApiResponse.error(res, 400, 'VALIDATION_ERROR', 'Invalid user ID specified');
    }
    if (userId === req.user._id.toString()) return ApiResponse.error(res, 400, 'ACTION_NOT_ALLOWED', 'You cannot remove yourself from the organization');
    const user = await User.findById(userId);
    if (!user) return ApiResponse.error(res, 404, 'NOT_FOUND', 'User not found');
    const membership = user.organizations.find(o => o.organizationId.toString() === orgId.toString());
    if (membership && membership.role === 'Organization Admin' && req.userRole !== 'Organization Admin' && !req.user.isSuperAdmin) {
      return ApiResponse.error(res, 403, 'FORBIDDEN', 'Unauthorized: Cannot remove administrator accounts');
    }
    user.organizations = user.organizations.filter(o => o.organizationId.toString() !== orgId.toString());
    await user.save();
    await Team.updateMany({ organizationId: orgId }, { $pull: { members: { userId: userId } } });
    return ApiResponse.success(res, 200, 'User removed from organization successfully', { userId });
  } catch (error) { next(error); }
};

exports.getTeams = async (req, res, next) => {
  try {
    const orgId = req.activeOrganizationId;
    const teams = await Team.find({ organizationId: orgId })
      .populate('teamLeader', 'firstName lastName email profilePicture')
      .populate('members.userId', 'firstName lastName email profilePicture');
    const formattedTeams = teams.map(team => ({
      _id: team._id, name: team.name, description: team.description,
      teamLeader: team.teamLeader ? { _id: team.teamLeader._id, name: team.teamLeader.name, email: team.teamLeader.email, profilePicture: team.teamLeader.profilePicture } : null,
      memberCount: team.members.length,
      members: team.members.map(m => m.userId ? { _id: m.userId._id, name: m.userId.name, email: m.userId.email, profilePicture: m.userId.profilePicture, joinedAt: m.joinedAt } : null).filter(Boolean),
      createdAt: team.createdAt,
    }));
    return ApiResponse.success(res, 200, 'Teams retrieved successfully', { teams: formattedTeams });
  } catch (error) { next(error); }
};

exports.createTeam = async (req, res, next) => {
  try {
    const orgId = req.activeOrganizationId;
    const { name, description, teamLeader, memberIds = [] } = req.body;
    if (!name) return ApiResponse.error(res, 400, 'VALIDATION_ERROR', 'Team name is required');
    const existing = await Team.findOne({ organizationId: orgId, name: name.trim() });
    if (existing) return ApiResponse.error(res, 400, 'CONFLICT', 'A team with this name already exists in the organization');
    if (teamLeader) {
      const leaderUser = await User.findOne({ _id: teamLeader, 'organizations.organizationId': orgId });
      if (!leaderUser) return ApiResponse.error(res, 400, 'VALIDATION_ERROR', 'Team leader must be a member of this organization');
    }
    const formattedMembers = (memberIds || []).filter(id => id && mongoose.Types.ObjectId.isValid(id)).map(id => ({ userId: id }));
    if (teamLeader && !formattedMembers.some(m => m.userId.toString() === teamLeader.toString())) {
      formattedMembers.push({ userId: teamLeader });
    }
    // Also ensure req.user._id is added if not present
    if (req.user && !formattedMembers.some(m => m.userId.toString() === req.user._id.toString())) {
      formattedMembers.push({ userId: req.user._id });
    }
    const team = await Team.create({
      name: name.trim(), description: description || '', organizationId: orgId,
      teamLeader: teamLeader || null, members: formattedMembers, createdBy: req.user._id,
    });
    const populated = await Team.findById(team._id)
      .populate('teamLeader', 'firstName lastName email profilePicture')
      .populate('members.userId', 'firstName lastName email profilePicture');
    return ApiResponse.success(res, 201, 'Team created successfully', {
      team: {
        _id: populated._id,
        name: populated.name,
        description: populated.description,
        teamLeader: populated.teamLeader,
        memberCount: populated.members.length,
        members: populated.members,
        createdAt: populated.createdAt,
      }
    });
  } catch (error) { next(error); }
};


exports.updateTeam = async (req, res, next) => {
  try {
    const orgId = req.activeOrganizationId;
    const { teamId } = req.params;
    const { name, description, teamLeader } = req.body;
    const team = await Team.findOne({ _id: teamId, organizationId: orgId });
    if (!team) return ApiResponse.error(res, 404, 'NOT_FOUND', 'Team not found');
    if (name && name.trim() !== team.name) {
      const existing = await Team.findOne({ organizationId: orgId, name: name.trim(), _id: { $ne: teamId } });
      if (existing) return ApiResponse.error(res, 400, 'CONFLICT', 'Another team with this name already exists');
      team.name = name.trim();
    }
    if (description !== undefined) team.description = description;
    if (teamLeader !== undefined) {
      if (teamLeader) {
        const leaderUser = await User.findOne({ _id: teamLeader, 'organizations.organizationId': orgId });
        if (!leaderUser) return ApiResponse.error(res, 400, 'VALIDATION_ERROR', 'Team leader must be a member of this organization');
        team.teamLeader = teamLeader;
        if (!team.members.some(m => m.userId.toString() === teamLeader.toString())) {
          team.members.push({ userId: teamLeader });
        }
      } else {
        team.teamLeader = null;
      }
    }
    await team.save();
    const updated = await Team.findById(team._id)
      .populate('teamLeader', 'firstName lastName email profilePicture')
      .populate('members.userId', 'firstName lastName email profilePicture');
    return ApiResponse.success(res, 200, 'Team updated successfully', { team: updated });
  } catch (error) { next(error); }
};

exports.deleteTeam = async (req, res, next) => {
  try {
    const orgId = req.activeOrganizationId;
    const { teamId } = req.params;
    const team = await Team.findOneAndDelete({ _id: teamId, organizationId: orgId });
    if (!team) return ApiResponse.error(res, 404, 'NOT_FOUND', 'Team not found');
    return ApiResponse.success(res, 200, 'Team deleted successfully', { teamId });
  } catch (error) { next(error); }
};


exports.addTeamMembers = async (req, res, next) => {
  try {
    const orgId = req.activeOrganizationId;
    const { teamId } = req.params;
    const { userIds = [] } = req.body;
    const team = await Team.findOne({ _id: teamId, organizationId: orgId });
    if (!team) return ApiResponse.error(res, 404, 'NOT_FOUND', 'Team not found');
    for (const userId of userIds) {
      const userOrg = await User.findOne({ _id: userId, 'organizations.organizationId': orgId });
      if (userOrg && !team.members.some(m => m.userId.toString() === userId.toString())) {
        team.members.push({ userId });
      }
    }
    await team.save();
    const updated = await Team.findById(team._id)
      .populate('teamLeader', 'firstName lastName email profilePicture')
      .populate('members.userId', 'firstName lastName email profilePicture');
    return ApiResponse.success(res, 200, 'Team members added successfully', { team: updated });
  } catch (error) { next(error); }
};

exports.removeTeamMember = async (req, res, next) => {
  try {
    const orgId = req.activeOrganizationId;
    const { teamId, userId } = req.params;
    const team = await Team.findOne({ _id: teamId, organizationId: orgId });
    if (!team) return ApiResponse.error(res, 404, 'NOT_FOUND', 'Team not found');
    team.members = team.members.filter(m => m.userId.toString() !== userId.toString());
    if (team.teamLeader && team.teamLeader.toString() === userId.toString()) team.teamLeader = null;
    await team.save();
    return ApiResponse.success(res, 200, 'Team member removed successfully', { teamId, userId });
  } catch (error) { next(error); }
};

exports.getRolesAndPermissions = async (req, res, next) => {
  try {
    const roles = [
      { name: 'Super Admin', description: 'Platform-wide system management and tenant administration.', permissions: ['*'] },
      {
        name: 'Organization Admin',
        description: 'Full administrative control within the tenant organization.',
        permissions: ['user:create', 'user:read', 'user:update', 'user:delete', 'user:assign_role', 'team:create', 'team:read', 'team:update', 'team:delete', 'team:manage_members', 'organization:settings', 'organization:billing', 'project:create', 'project:read', 'project:update', 'project:delete', 'dataset:create', 'dataset:read', 'dataset:update', 'dataset:delete', 'reports:read', 'analytics:read']
      },
      {
        name: 'Manager',
        description: 'Operational control over projects, discovery scans, and masking jobs.',
        permissions: ['user:read', 'team:read', 'project:create', 'project:read', 'project:update', 'project:delete', 'dataset:create', 'dataset:read', 'dataset:update', 'dataset:delete', 'reports:read', 'analytics:read']
      },
      {
        name: 'Team Leader',
        description: 'Leadership role for managing team members, assigned projects, and datasets.',
        permissions: ['user:read', 'team:read', 'team:update', 'project:create', 'project:read', 'project:update', 'dataset:create', 'dataset:read', 'dataset:update', 'reports:read']
      },
      {
        name: 'Team Member',
        description: 'Read and execute access for designated data masking and synthetic generation pipelines.',
        permissions: ['user:read', 'team:read', 'project:read', 'dataset:read', 'reports:read']
      }
    ];
    return ApiResponse.success(res, 200, 'Roles and permissions retrieved successfully', { roles });
  } catch (error) { next(error); }
};

