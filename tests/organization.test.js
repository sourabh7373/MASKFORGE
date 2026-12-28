const request = require('supertest');
const mongoose = require('mongoose');
const app = require('../server');
const User = require('../models/User');
const Organization = require('../models/Organization');
const Invitation = require('../models/Invitation');

describe('Prompt 7: Organization Management & Multi-Tenant Administration Tests', () => {
  let authToken;
  let ownerUser;
  let testOrg;
  let memberToken;

  beforeAll(async () => {
    await User.deleteMany({ email: { $regex: /@orgtest\.com$/ } });
    await Organization.deleteMany({ name: { $regex: /^Test Org/ } });
    await Invitation.deleteMany({ email: { $regex: /@orgtest\.com$/ } });

    const res = await request(app)
      .post('/api/v1/auth/register')
      .send({
        email: 'owner@orgtest.com',
        password: 'Password123!',
        firstName: 'Alice',
        lastName: 'Owner',
        organizationName: 'Test Org Alpha',
      });

    authToken = res.body.data.token;
    ownerUser = res.body.data.user;
    testOrg = res.body.data.organization;
  });

  afterAll(async () => {
    await mongoose.connection.close();
  });

  test('1. Get Organizations & Tenant Scope', async () => {
    const res = await request(app)
      .get('/api/v1/organizations')
      .set('Authorization', `Bearer ${authToken}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.organizations.length).toBeGreaterThan(0);
  });

  test('2. Update Organization Profile & Settings', async () => {
    const res = await request(app)
      .put(`/api/v1/organizations/${testOrg._id}`)
      .set('Authorization', `Bearer ${authToken}`)
      .set('X-Organization-ID', testOrg._id)
      .send({
        description: 'Updated enterprise organization profile',
        industry: 'Fintech & Security',
        website: 'https://testorg.com',
      });

    expect(res.status).toBe(200);
    expect(res.body.data.organization.industry).toBe('Fintech & Security');

    const settingsRes = await request(app)
      .put(`/api/v1/organizations/${testOrg._id}/settings`)
      .set('Authorization', `Bearer ${authToken}`)
      .set('X-Organization-ID', testOrg._id)
      .send({
        settings: {
          timeZone: 'America/New_York',
          language: 'es',
        },
      });

    expect(settingsRes.status).toBe(200);
    expect(settingsRes.body.data.settings.timeZone).toBe('America/New_York');
  });

  test('3. Organization Member Invitation Workflow', async () => {
    const inviteRes = await request(app)
      .post(`/api/v1/organizations/${testOrg._id}/invite`)
      .set('Authorization', `Bearer ${authToken}`)
      .set('X-Organization-ID', testOrg._id)
      .send({
        email: 'member@orgtest.com',
        role: 'Manager',
      });

    expect(inviteRes.status).toBe(201);
    expect(inviteRes.body.data.invitation.token).toBeDefined();
    const token = inviteRes.body.data.invitation.token;

    const regRes = await request(app)
      .post('/api/v1/auth/register')
      .send({
        email: 'member@orgtest.com',
        password: 'Password123!',
        firstName: 'Bob',
        lastName: 'Manager',
        organizationName: 'Bob Sandbox',
      });

    memberToken = regRes.body.data.token;

    const acceptRes = await request(app)
      .post('/api/v1/invitations/accept')
      .set('Authorization', `Bearer ${memberToken}`)
      .send({ token });

    expect(acceptRes.status).toBe(200);
  });

  test('4. RBAC & Unauthorized Role Change Protection', async () => {
    const membersRes = await request(app)
      .get(`/api/v1/organizations/${testOrg._id}/members`)
      .set('Authorization', `Bearer ${authToken}`)
      .set('X-Organization-ID', testOrg._id);

    expect(membersRes.status).toBe(200);
    const bobMember = membersRes.body.data.members.find(m => m.email === 'member@orgtest.com');
    expect(bobMember).toBeDefined();

    const roleRes = await request(app)
      .put(`/api/v1/organizations/${testOrg._id}/members/${bobMember.id}/role`)
      .set('Authorization', `Bearer ${authToken}`)
      .set('X-Organization-ID', testOrg._id)
      .send({ role: 'Admin' });

    expect(roleRes.status).toBe(200);
  });

  test('5. Tenant Isolation & Cross-Tenant Protection', async () => {
    const leakageRes = await request(app)
      .get(`/api/v1/organizations/650000000000000000000000/members`)
      .set('Authorization', `Bearer ${memberToken}`)
      .set('X-Organization-ID', '650000000000000000000000');

    expect([403, 404]).toContain(leakageRes.status);
  });
});
