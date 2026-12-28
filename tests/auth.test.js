const request = require('supertest');
const mongoose = require('mongoose');
const app = require('../server');
const User = require('../models/User');
const Organization = require('../models/Organization');

describe('Authentication & User Management API Tests', () => {
  let authToken = '';
  let testUserEmail = `test_${Date.now()}@maskforge.com`;
  let organizationId = '';

  beforeAll(async () => {
    process.env.NODE_ENV = 'test';
    if (mongoose.connection.readyState === 0) {
      await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/maskforge_test');
    }
  });

  afterAll(async () => {
    await User.deleteMany({ email: testUserEmail });
    await mongoose.connection.close();
  });

  test('1. Successful User Registration', async () => {
    const res = await request(app)
      .post('/api/v1/auth/register')
      .send({
        firstName: 'Alex',
        lastName: 'Morgan',
        email: testUserEmail,
        password: 'SecurePassword123!',
        organizationName: 'Morgan Cyber Corp',
      });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.token).toBeDefined();
    expect(res.body.data.user.email).toBe(testUserEmail);

    authToken = res.body.data.token;
    organizationId = res.body.data.organization._id;
  }, 10000);

  test('2. Duplicate Email Registration Returns Error', async () => {
    const res = await request(app)
      .post('/api/v1/auth/register')
      .send({
        firstName: 'Duplicate',
        lastName: 'User',
        email: testUserEmail,
        password: 'AnotherPassword123!',
        organizationName: 'Duplicate Org',
      });

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('DUPLICATE_EMAIL');
  }, 10000);

  test('3. Successful User Login', async () => {
    const res = await request(app)
      .post('/api/v1/auth/login')
      .send({
        email: testUserEmail,
        password: 'SecurePassword123!',
      });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.token).toBeDefined();
  }, 10000);

  test('4. Invalid Credentials Returns 401', async () => {
    const res = await request(app)
      .post('/api/v1/auth/login')
      .send({
        email: testUserEmail,
        password: 'WrongPassword!',
      });

    expect(res.status).toBe(401);
    expect(res.body.error.code).toBe('INVALID_CREDENTIALS');
  }, 10000);

  test('5. Forgot Password & Reset Flow', async () => {
    const forgotRes = await request(app)
      .post('/api/v1/auth/forgot-password')
      .send({ email: testUserEmail });

    expect(forgotRes.status).toBe(200);
    const resetToken = forgotRes.body.data?.resetToken;
    expect(resetToken).toBeDefined();

    const resetRes = await request(app)
      .post('/api/v1/auth/reset-password')
      .send({
        token: resetToken,
        newPassword: 'BrandNewPassword123!',
      });

    expect(resetRes.status).toBe(200);
    expect(resetRes.body.success).toBe(true);

    const loginRes = await request(app)
      .post('/api/v1/auth/login')
      .send({
        email: testUserEmail,
        password: 'BrandNewPassword123!',
      });
    expect(loginRes.status).toBe(200);
  }, 10000);

  test('6. RBAC & Organization Team Management', async () => {
    const meRes = await request(app)
      .get('/api/v1/auth/me')
      .set('Authorization', `Bearer ${authToken}`);

    expect(meRes.status).toBe(200);
    expect(meRes.body.data.user.email).toBe(testUserEmail);

    const inviteRes = await request(app)
      .post(`/api/v1/organizations/${organizationId}/invite`)
      .set('Authorization', `Bearer ${authToken}`)
      .set('X-Organization-ID', organizationId)
      .send({
        email: `teammate_${Date.now()}@maskforge.com`,
        role: 'Manager',
      });

    expect(inviteRes.status).toBe(201);
    expect(inviteRes.body.data.invitation).toBeDefined();
  }, 10000);

  test('7. Unauthorized API Access without Token', async () => {
    const res = await request(app).get('/api/v1/auth/me');
    expect(res.status).toBe(401);
  }, 10000);
});
