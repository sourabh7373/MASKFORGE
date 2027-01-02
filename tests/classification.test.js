const request = require('supertest');
const app = require('../server');
const Organization = require('../models/Organization');
const User = require('../models/User');
const Project = require('../models/Project');
const Dataset = require('../models/Dataset');
const Classification = require('../models/Classification');

describe('Sensitive Data Classification & Manual Review System', () => {
  let authToken;
  let testOrgId;
  let testProjectId;
  let testDatasetId;

  beforeAll(async () => {
    const userEmail = 'classification_test_user@maskforge.com';
    await User.deleteMany({ email: userEmail });
    await Organization.deleteMany({ name: 'Classification Test Org' });

    const registerRes = await request(app)
      .post('/api/v1/auth/register')
      .send({
        email: userEmail,
        password: 'Password123!',
        firstName: 'Reviewer',
        lastName: 'User',
        organizationName: 'Classification Test Org'
      });

    authToken = registerRes.body.data.token;
    testOrgId = registerRes.body.data.organization._id;

    const projRes = await request(app)
      .post('/api/v1/projects')
      .set('Authorization', `Bearer ${authToken}`)
      .set('x-organization-id', testOrgId)
      .send({
        organizationId: testOrgId,
        name: 'Classification Test Project',
        description: 'Test project for classification',
        status: 'Active',
        environment: 'Development'
      });

    testProjectId = projRes.body.data.project._id;

    const dsRes = await request(app)
      .post('/api/v1/datasets')
      .set('Authorization', `Bearer ${authToken}`)
      .set('x-organization-id', testOrgId)
      .send({
        projectId: testProjectId,
        name: 'Test Dataset',
        sourceType: 'CSV Upload',
        columns: [{ columnName: 'email', dataType: 'varchar', isSensitive: true }]
      });
    testDatasetId = dsRes.body.data.dataset._id;

    await Classification.create({
      organizationId: testOrgId,
      projectId: testProjectId,
      datasetId: testDatasetId,
      columnName: 'email',
      suggestedClassification: 'PII',
      sensitivityLevel: 'High',
      reviewStatus: 'Pending Review'
    });
  }, 20000);

  afterAll(async () => {
    await Classification.deleteMany({ organizationId: testOrgId });
    await Dataset.deleteMany({ organizationId: testOrgId });
    await Project.deleteMany({ organizationId: testOrgId });
    await User.deleteMany({ email: 'classification_test_user@maskforge.com' });
    await Organization.deleteMany({ _id: testOrgId });
  });

  test('1. Get Review Queue retrieves pending classifications', async () => {
    const res = await request(app)
      .get('/api/v1/classifications/review-queue')
      .set('Authorization', `Bearer ${authToken}`)
      .set('x-organization-id', testOrgId);

    expect(res.status).toBe(200);
    expect(res.body.data.queue.length).toBe(1);
    expect(res.body.data.queue[0].columnName).toBe('email');
  });

  test('2. Approve classification updates status to Approved', async () => {
    const classification = await Classification.findOne({ datasetId: testDatasetId });
    const res = await request(app)
      .post(`/api/v1/classifications/${classification._id}/review`)
      .set('Authorization', `Bearer ${authToken}`)
      .set('x-organization-id', testOrgId)
      .send({ action: 'APPROVE', reviewComments: 'Verified as PII' });

    expect(res.status).toBe(200);
    expect(res.body.data.classification.reviewStatus).toBe('Approved');
  });
});
