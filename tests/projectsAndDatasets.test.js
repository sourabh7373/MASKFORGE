const request = require('supertest');
const mongoose = require('mongoose');
const app = require('../server');
const Project = require('../models/Project');
const Dataset = require('../models/Dataset');
const Organization = require('../models/Organization');
const User = require('../models/User');

describe('Project & Dataset Workspace Module', () => {
  let authToken;
  let testOrgId;
  let testProjectId;
  let testDatasetId;

  beforeAll(async () => {
    await User.deleteMany({ email: 'project_test_user@maskforge.com' });
    await Organization.deleteMany({ name: 'Project Test Org' });

    const registerRes = await request(app)
      .post('/api/v1/auth/register')
      .send({
        email: 'project_test_user@maskforge.com',
        password: 'Password123!',
        firstName: 'Project',
        lastName: 'Tester',
        organizationName: 'Project Test Org'
      });

    authToken = registerRes.body.data.token;
    testOrgId = registerRes.body.data.organization._id;
  }, 15000);

  afterAll(async () => {
    await Project.deleteMany({ organizationId: testOrgId });
    await Dataset.deleteMany({ organizationId: testOrgId });
    await User.deleteMany({ email: 'project_test_user@maskforge.com' });
    await Organization.deleteMany({ _id: testOrgId });
  });

  test('1. Create Project with detailed attributes', async () => {
    const res = await request(app)
      .post('/api/v1/projects')
      .set('Authorization', `Bearer ${authToken}`)
      .set('x-organization-id', testOrgId)
      .send({
        organizationId: testOrgId,
        name: 'Enterprise Fraud Detection',
        description: 'ML pipeline for detecting financial fraud and PII leakage',
        status: 'Active',
        environment: 'Production',
        visibility: 'Internal',
        tags: ['fraud', 'ml', 'finance']
      });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.project.name).toBe('Enterprise Fraud Detection');
    testProjectId = res.body.data.project._id;
  });

  test('2. List and Filter Projects with Search & Pagination', async () => {
    const res = await request(app)
      .get('/api/v1/projects?search=Fraud&status=Active&environment=Production&page=1&limit=10')
      .set('Authorization', `Bearer ${authToken}`)
      .set('x-organization-id', testOrgId);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.projects.length).toBeGreaterThan(0);
    expect(res.body.data.total).toBe(1);
  });

  test('3. Retrieve Project Details and Statistics', async () => {
    const res = await request(app)
      .get(`/api/v1/projects/${testProjectId}`)
      .set('Authorization', `Bearer ${authToken}`)
      .set('x-organization-id', testOrgId);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.project._id).toBe(testProjectId);

    const statsRes = await request(app)
      .get(`/api/v1/projects/${testProjectId}/statistics`)
      .set('Authorization', `Bearer ${authToken}`)
      .set('x-organization-id', testOrgId);

    expect(statsRes.status).toBe(200);
    expect(statsRes.body.data.statistics.projectName).toBe('Enterprise Fraud Detection');
  });

  test('4. Create Dataset and Associate with Project', async () => {
    const res = await request(app)
      .post('/api/v1/datasets')
      .set('Authorization', `Bearer ${authToken}`)
      .set('x-organization-id', testOrgId)
      .send({
        organizationId: testOrgId,
        projectId: testProjectId,
        name: 'customer_transactions_2026.csv',
        description: 'Raw customer credit card and email records',
        sourceType: 'CSV Upload',
        rowCount: 25000,
        fileFormat: 'csv',
        fileSize: 3200000,
        columns: [
          { columnName: 'txn_id', dataType: 'integer', isSensitive: false, detectedPiiType: 'None' },
          { columnName: 'card_holder', dataType: 'varchar', isSensitive: true, detectedPiiType: 'Name' },
          { columnName: 'card_number', dataType: 'varchar', isSensitive: true, detectedPiiType: 'CreditCard' }
        ]
      });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.dataset.name).toBe('customer_transactions_2026.csv');
    testDatasetId = res.body.data.dataset._id;
  });

  test('5. Dataset Versioning and Metadata Retrieval', async () => {
    const updateRes = await request(app)
      .put(`/api/v1/datasets/${testDatasetId}`)
      .set('Authorization', `Bearer ${authToken}`)
      .set('x-organization-id', testOrgId)
      .send({
        rowCount: 30000,
        changeLog: 'Added 5,000 new records from Q3 partition'
      });

    expect(updateRes.status).toBe(200);
    expect(updateRes.body.data.dataset.currentVersion).toBe(2);

    const versionsRes = await request(app)
      .get(`/api/v1/datasets/${testDatasetId}/versions`)
      .set('Authorization', `Bearer ${authToken}`)
      .set('x-organization-id', testOrgId);

    expect(versionsRes.status).toBe(200);
    expect(versionsRes.body.data.versions.length).toBe(2);
  });

  test('6. Dataset Download API', async () => {
    const res = await request(app)
      .get(`/api/v1/datasets/${testDatasetId}/download`)
      .set('Authorization', `Bearer ${authToken}`)
      .set('x-organization-id', testOrgId);

    expect(res.status).toBe(200);
    expect(res.text).toContain('record_id');
  });

  test('7. Dataset File Upload Multipart Endpoint', async () => {
    const res = await request(app)
      .post('/api/v1/datasets/upload')
      .set('Authorization', `Bearer ${authToken}`)
      .set('x-organization-id', testOrgId)
      .field('projectId', testProjectId)
      .field('name', 'image_dataset_batch.png')
      .field('sourceType', 'Image Dataset')
      .attach('file', Buffer.from('fake image content'), 'image_dataset_batch.png');

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.dataset.fileName).toBe('image_dataset_batch.png');
  });

  test('8. Delete Project and Cascading Datasets', async () => {
    const res = await request(app)
      .delete(`/api/v1/projects/${testProjectId}`)
      .set('Authorization', `Bearer ${authToken}`)
      .set('x-organization-id', testOrgId);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);

    const dsCheck = await Dataset.findById(testDatasetId);
    expect(dsCheck).toBeNull();
  });
});
