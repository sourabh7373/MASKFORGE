const request = require('supertest');
const mongoose = require('mongoose');
const app = require('../server');
const Project = require('../models/Project');
const Dataset = require('../models/Dataset');
const Organization = require('../models/Organization');
const User = require('../models/User');

describe('Secure Dataset Upload & Multi-Format Ingestion Module (Prompt 9)', () => {
  let authToken;
  let testOrgId;
  let testProjectId;
  let testDatasetId;

  beforeAll(async () => {
    await User.deleteMany({ email: 'ingestion_test_user@maskforge.com' });
    await Organization.deleteMany({ name: 'Ingestion Test Org' });

    const registerRes = await request(app)
      .post('/api/v1/auth/register')
      .send({
        email: 'ingestion_test_user@maskforge.com',
        password: 'Password123!',
        firstName: 'Ingestion',
        lastName: 'Tester',
        organizationName: 'Ingestion Test Org'
      });

    authToken = registerRes.body.data.token;
    testOrgId = registerRes.body.data.organization._id;

    const projRes = await request(app)
      .post('/api/v1/projects')
      .set('Authorization', `Bearer ${authToken}`)
      .set('x-organization-id', testOrgId)
      .send({
        organizationId: testOrgId,
        name: 'Ingestion Test Project',
        description: 'Testing multi-format secure file uploads and parsing',
        status: 'Active',
        environment: 'Development'
      });

    testProjectId = projRes.body.data.project._id;
  }, 20000);

  afterAll(async () => {
    await Project.deleteMany({ organizationId: testOrgId });
    await Dataset.deleteMany({ organizationId: testOrgId });
    await User.deleteMany({ email: 'ingestion_test_user@maskforge.com' });
    await Organization.deleteMany({ _id: testOrgId });
  });

  test('1. Successful CSV Upload with parsing & preview generation', async () => {
    const csvContent = 'id,name,email,credit_card\n1,Alice Smith,alice@example.com,4111-2222-3333-4444\n2,Bob Jones,bob@example.com,5555-6666-7777-8888';
    
    const res = await request(app)
      .post('/api/v1/datasets/upload')
      .set('Authorization', `Bearer ${authToken}`)
      .set('x-organization-id', testOrgId)
      .field('projectId', testProjectId)
      .field('name', 'customers_q1.csv')
      .field('sourceType', 'CSV Upload')
      .attach('file', Buffer.from(csvContent), 'customers_q1.csv');

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.dataset.name).toBe('customers_q1.csv');
    expect(res.body.data.dataset.rowCount).toBe(2);
    expect(res.body.data.dataset.columns.length).toBe(4);
    testDatasetId = res.body.data.dataset._id;
  });

  test('2. Successful JSON Upload with parsing', async () => {
    const jsonContent = JSON.stringify([
      { userId: 101, username: 'charlie', email: 'charlie@corp.com' },
      { userId: 102, username: 'diana', email: 'diana@corp.com' }
    ]);

    const res = await request(app)
      .post('/api/v1/datasets/upload')
      .set('Authorization', `Bearer ${authToken}`)
      .set('x-organization-id', testOrgId)
      .field('projectId', testProjectId)
      .field('name', 'employees.json')
      .field('sourceType', 'JSON Upload')
      .attach('file', Buffer.from(jsonContent), 'employees.json');

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.dataset.fileFormat).toBe('json');
    expect(res.body.data.dataset.rowCount).toBe(2);
  });

  test('3. Unsupported File Format Rejection', async () => {
    const exeContent = Buffer.from('MZ999executable');

    const res = await request(app)
      .post('/api/v1/datasets/upload')
      .set('Authorization', `Bearer ${authToken}`)
      .set('x-organization-id', testOrgId)
      .field('projectId', testProjectId)
      .field('name', 'malware.exe')
      .field('sourceType', 'CSV Upload')
      .attach('file', exeContent, 'malware.exe');

    expect(res.status).not.toBe(201);
  });

  test('4. Corrupted / Binary Disguised as CSV Rejection', async () => {
    const badCsv = Buffer.from([0x00, 0x01, 0x02, 0x03, 0x63, 0x73, 0x76]);

    const res = await request(app)
      .post('/api/v1/datasets/upload')
      .set('Authorization', `Bearer ${authToken}`)
      .set('x-organization-id', testOrgId)
      .field('projectId', testProjectId)
      .field('name', 'corrupted.csv')
      .field('sourceType', 'CSV Upload')
      .attach('file', badCsv, 'corrupted.csv');

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });

  test('5. Dataset Preview API', async () => {
    const res = await request(app)
      .get(`/api/v1/datasets/${testDatasetId}/preview`)
      .set('Authorization', `Bearer ${authToken}`)
      .set('x-organization-id', testOrgId);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data).toHaveProperty('preview');
    expect(res.body.data.preview.length).toBeGreaterThan(0);
    expect(res.body.data).toHaveProperty('columns');
  });

  test('6. Dataset Metadata API', async () => {
    const res = await request(app)
      .get(`/api/v1/datasets/${testDatasetId}/metadata`)
      .set('Authorization', `Bearer ${authToken}`)
      .set('x-organization-id', testOrgId);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.metadata).toHaveProperty('fileSize');
    expect(res.body.data.metadata).toHaveProperty('rowCount');
    expect(res.body.data.metadata.fileFormat).toBe('csv');
  });

  test('7. Failed Ingestion Retry API', async () => {
    const res = await request(app)
      .post(`/api/v1/datasets/${testDatasetId}/retry`)
      .set('Authorization', `Bearer ${authToken}`)
      .set('x-organization-id', testOrgId);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.dataset.status).toBe('Ready');
  });

  test('8. Dataset Deletion API', async () => {
    const res = await request(app)
      .delete(`/api/v1/datasets/${testDatasetId}`)
      .set('Authorization', `Bearer ${authToken}`)
      .set('x-organization-id', testOrgId);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);

    const checkDeleted = await Dataset.findById(testDatasetId);
    expect(checkDeleted).toBeNull();
  });
});
