const request = require('supertest');
const mongoose = require('mongoose');
const app = require('../server');
const User = require('../models/User');
const Organization = require('../models/Organization');
const Team = require('../models/Team');

describe('User Management, Teams & Permissions API (Prompt 7)', () => {
  let authToken;
  let organizationId;
  let userId;
  let teammateId;
  let teamId;

  beforeAll(async () => {
    await User.deleteMany({ email: { $regex: /@umtest\.com$/ } });
    await Organization.deleteMany({ name: { $regex: /^UM Org/ } });
    await Team.deleteMany({});

    // Register admin user & org
    const regRes = await request(app)
      .post('/api/v1/auth/register')
      .send({
        firstName: 'Enterprise',
        lastName: 'Admin',
        email: 'admin@umtest.com',
        password: 'SecurePassword123!',
        organizationName: 'UM Org Alpha',
      });

    authToken = regRes.body.data.token;
    organizationId = regRes.body.data.organization._id;
    userId = regRes.body.data.user._id;

    // Register second user with separate organization name
    const regTeammate = await request(app)
      .post('/api/v1/auth/register')
      .send({
        firstName: 'Junior',
        lastName: 'Dev',
        email: 'dev@umtest.com',
        password: 'SecurePassword123!',
        organizationName: 'UM Org Beta',
      });

    const teammateUserObj = await User.findOne({ email: 'dev@umtest.com' });
    teammateId = teammateUserObj._id.toString();

    // Add teammate to admin's organization
    const adminUser = await User.findOne({ email: 'admin@umtest.com' });
    const orgId = adminUser.organizations[0].organizationId;
    
    teammateUserObj.organizations.push({ organizationId: orgId, role: 'Team Member', status: 'Active' });
    await teammateUserObj.save();
  });

  test('1. Get Organization Users with search, filter & pagination', async () => {
    // Re-fetch user to make sure organizations populated
    const adminUser = await User.findOne({ email: 'admin@umtest.com' }).populate('organizations.organizationId');
    const orgId = adminUser.organizations[0].organizationId._id.toString();

    const res = await request(app)
      .get(`/api/v1/organizations/${orgId}/users?search=Junior&status=Active`)
      .set('Authorization', `Bearer ${authToken}`)
      .set('X-Organization-ID', orgId);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.users.length).toBe(1);
    expect(res.body.data.users[0].email).toBe('dev@umtest.com');
    expect(res.body.data.pagination).toBeDefined();
  });

  test('2. Get User Profile Details by ID', async () => {
    const adminUser = await User.findOne({ email: 'admin@umtest.com' }).populate('organizations.organizationId');
    const orgId = adminUser.organizations[0].organizationId._id.toString();

    const res = await request(app)
      .get(`/api/v1/organizations/${orgId}/users/${teammateId.toString()}`)
      .set('Authorization', `Bearer ${authToken}`)
      .set('X-Organization-ID', orgId);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.user.email).toBe('dev@umtest.com');
  });

  test('3. Update User Status & Role Management', async () => {
    const adminUser = await User.findOne({ email: 'admin@umtest.com' }).populate('organizations.organizationId');
    const orgId = adminUser.organizations[0].organizationId._id.toString();

    // Update role to Manager
    const roleRes = await request(app)
      .patch(`/api/v1/organizations/${orgId}/users/${teammateId.toString()}/role`)
      .set('Authorization', `Bearer ${authToken}`)
      .set('X-Organization-ID', orgId)
      .send({ role: 'Manager' });

    expect(roleRes.status).toBe(200);
    expect(roleRes.body.data.role).toBe('Manager');

    // Update status to Suspended
    const statusRes = await request(app)
      .patch(`/api/v1/organizations/${orgId}/users/${teammateId.toString()}/status`)
      .set('Authorization', `Bearer ${authToken}`)
      .set('X-Organization-ID', orgId)
      .send({ status: 'Suspended' });

    expect(statusRes.status).toBe(200);
    expect(statusRes.body.data.status).toBe('Suspended');
  });

  test('4. Team Management - Create, Update, Add/Remove Members', async () => {
    const adminUser = await User.findOne({ email: 'admin@umtest.com' }).populate('organizations.organizationId');
    const orgId = adminUser.organizations[0].organizationId._id.toString();

    // Create Team
    const createTeamRes = await request(app)
      .post(`/api/v1/organizations/${orgId}/teams`)
      .set('Authorization', `Bearer ${authToken}`)
      .set('X-Organization-ID', orgId)
      .send({
        name: 'AI Engineering Squad',
        description: 'Synthetic data generation and LLM prompt masking team',
        teamLeader: userId,
        memberIds: [teammateId],
      });

    expect(createTeamRes.status).toBe(201);
    expect(createTeamRes.body.success).toBe(true);
    teamId = createTeamRes.body.data.team._id;
    expect(createTeamRes.body.data.team.name).toBe('AI Engineering Squad');
    expect(createTeamRes.body.data.team.members.length).toBe(2);

    // Get Teams list
    const getTeamsRes = await request(app)
      .get(`/api/v1/organizations/${orgId}/teams`)
      .set('Authorization', `Bearer ${authToken}`)
      .set('X-Organization-ID', orgId);

    expect(getTeamsRes.status).toBe(200);
    expect(getTeamsRes.body.data.teams.length).toBe(1);

    // Remove member from team
    const removeMemberRes = await request(app)
      .delete(`/api/v1/organizations/${orgId}/teams/${teamId}/members/${teammateId}`)
      .set('Authorization', `Bearer ${authToken}`)
      .set('X-Organization-ID', orgId);

    expect(removeMemberRes.status).toBe(200);

    // Delete Team
    const deleteTeamRes = await request(app)
      .delete(`/api/v1/organizations/${orgId}/teams/${teamId}`)
      .set('Authorization', `Bearer ${authToken}`)
      .set('X-Organization-ID', orgId);

    expect(deleteTeamRes.status).toBe(200);
  });

  test('5. Get Roles and Granular Permissions Matrix', async () => {
    const res = await request(app)
      .get('/api/v1/roles-permissions')
      .set('Authorization', `Bearer ${authToken}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.roles.length).toBeGreaterThanOrEqual(5);
    expect(res.body.data.roles.some(r => r.name === 'Organization Admin')).toBe(true);
  });
});
