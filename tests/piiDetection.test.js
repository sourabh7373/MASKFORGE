const request = require('supertest');
const fs = require('fs');
const app = require('../server');
const Project = require('../models/Project');
const Dataset = require('../models/Dataset');
const Organization = require('../models/Organization');
const User = require('../models/User');

// Original content of the prompt11_test.csv dataset that surfaced FILE_NOT_FOUND.
const PROMPT11_CSV = [
  'id,name,email,age,salary,phone,join_date,active',
  '1,Alice,alice@gmail.com,25,45000,9876543210,2025-01-10,true',
  '2,Bob,invalid-email,30,55000,9876543211,2025-02-15,true',
  '3,Charlie,charlie@gmail.com,,60000,9876543212,2025-03-20,false',
  '4,Alice,alice@gmail.com,25,45000,9876543210,2025-01-10,true',
  '5,David,david@gmail.com,150,70000,invalid,2025-04-10,true',
].join('\n');

describe('PII Detection uses the stored dataset file (Prompt 11 regression)', () => {
  let authToken;
  let testOrgId;
  let testProjectId;
  let piiDatasetId;

  const uploadCsv = (name, csvContent) =>
    request(app)
      .post('/api/v1/datasets/upload')
      .set('Authorization', `Bearer ${authToken}`)
      .set('x-organization-id', testOrgId)
      .field('projectId', testProjectId)
      .field('name', name)
      .field('sourceType', 'CSV Upload')
      .attach('file', Buffer.from(csvContent), name);

  const runDetection = (datasetId) =>
    request(app)
      .post(`/api/v1/datasets/${datasetId}/pii-detection`)
      .set('Authorization', `Bearer ${authToken}`)
      .set('x-organization-id', testOrgId);

  beforeAll(async () => {
    const userEmail = 'pii_detection_test_user@maskforge.com';
    await User.deleteMany({ email: userEmail });
    await Organization.deleteMany({ name: 'PII Detection Test Org' });

    const registerRes = await request(app)
      .post('/api/v1/auth/register')
      .send({
        email: userEmail,
        password: 'Password123!',
        firstName: 'PII',
        lastName: 'Tester',
        organizationName: 'PII Detection Test Org'
      });

    authToken = registerRes.body.data.token;
    testOrgId = registerRes.body.data.organization._id;

    const projRes = await request(app)
      .post('/api/v1/projects')
      .set('Authorization', `Bearer ${authToken}`)
      .set('x-organization-id', testOrgId)
      .send({
        organizationId: testOrgId,
        name: 'PII Detection Test Project',
        description: 'Verifying stored dataset file resolution for PII detection',
        status: 'Active',
        environment: 'Development'
      });

    testProjectId = projRes.body.data.project._id;
  }, 20000);

  afterAll(async () => {
    // Remove the stored files this test persisted, then its database records.
    const datasets = await Dataset.find({ organizationId: testOrgId });
    for (const dataset of datasets) {
      if (dataset.filePath && fs.existsSync(dataset.filePath)) {
        fs.unlinkSync(dataset.filePath);
      }
    }
    await Project.deleteMany({ organizationId: testOrgId });
    await Dataset.deleteMany({ organizationId: testOrgId });
    await User.deleteMany({ email: 'pii_detection_test_user@maskforge.com' });
    await Organization.deleteMany({ _id: testOrgId });
  });

  test('1. Upload persists the original dataset file and stores its absolute path', async () => {
    const res = await uploadCsv('prompt11_test.csv', PROMPT11_CSV);

    expect(res.status).toBe(201);
    const dataset = res.body.data.dataset;
    piiDatasetId = dataset._id;

    expect(dataset.fileName).toBe('prompt11_test.csv');
    expect(dataset.filePath).toBeTruthy();
    expect(fs.existsSync(dataset.filePath)).toBe(true);
    expect(fs.readFileSync(dataset.filePath, 'utf8')).toBe(PROMPT11_CSV);
  });

  test('2. PII detection runs on the stored file and detects Name, Email and Phone', async () => {
    const res = await runDetection(piiDatasetId);

    expect(res.status).toBe(200);
    const columns = res.body.data.profiling.columns;
    const column = (name) => columns.find(c => c.columnName === name);

    expect(column('name').detectedPiiType).toBe('Name');
    expect(column('email').detectedPiiType).toBe('Email');
    expect(column('phone').detectedPiiType).toBe('Phone');
    expect(column('email').isSensitive).toBe(true);
    expect(column('email').confidenceScore).toBeGreaterThan(0);
    expect(column('email').confidenceLevel).toBeTruthy();
    expect(column('email').suggestedMasking).toBeTruthy();
  });

  test('3. Detection results, confidence scores and profiling metadata are persisted', async () => {
    const res = await request(app)
      .get(`/api/v1/datasets/${piiDatasetId}`)
      .set('Authorization', `Bearer ${authToken}`)
      .set('x-organization-id', testOrgId);

    expect(res.status).toBe(200);
    const dataset = res.body.data.dataset;
    const emailColumn = dataset.columns.find(c => c.columnName === 'email');

    expect(emailColumn.detectedPiiType).toBe('Email');
    expect(emailColumn.confidenceScore).toBeGreaterThan(0);
    expect(emailColumn.confidenceLevel).toBeTruthy();

    expect(dataset.rowCount).toBe(5);
    expect(dataset.missingValuesCount).toBe(1);
    expect(dataset.duplicateCount).toBe(1);
    expect(dataset.qualityScore).toBeGreaterThan(0);
    expect(dataset.qualityAnalysis.invalidEmailsCount).toBe(1);
    expect(dataset.qualityAnalysis.invalidPhonesCount).toBe(1);
    expect(dataset.preview.length).toBe(5);
  });

  test('4. Missing original file returns a clear re-upload error without fabricating results', async () => {
    // A dataset created through the metadata-only endpoint never had a file stored.
    const created = await request(app)
      .post('/api/v1/datasets')
      .set('Authorization', `Bearer ${authToken}`)
      .set('x-organization-id', testOrgId)
      .send({
        projectId: testProjectId,
        name: 'metadata_only.csv',
        sourceType: 'CSV Upload',
        rowCount: 10
      });

    expect(created.status).toBe(201);
    const datasetId = created.body.data.dataset._id;

    const res = await runDetection(datasetId);

    expect(res.status).toBe(404);
    expect(res.body.success).toBe(false);
    expect(res.body.error.code).toBe('FILE_NOT_FOUND');
    expect(res.body.error.message).toMatch(/upload the dataset file again/i);

    // The failed run must not invent detection results.
    const stored = await Dataset.findById(datasetId);
    expect(stored.columns.some(c => c.confidenceScore !== undefined)).toBe(false);
  });

  test('5. Re-uploading the original file repairs the existing dataset record', async () => {
    const dataset = await Dataset.findById(piiDatasetId);
    fs.unlinkSync(dataset.filePath);

    const missing = await runDetection(piiDatasetId);
    expect(missing.status).toBe(404);
    expect(missing.body.error.code).toBe('FILE_NOT_FOUND');

    const reupload = await uploadCsv('prompt11_test.csv', PROMPT11_CSV);
    expect(reupload.status).toBe(200);
    expect(reupload.body.data.dataset._id).toBe(piiDatasetId);
    expect(fs.existsSync(reupload.body.data.dataset.filePath)).toBe(true);

    const duplicates = await Dataset.countDocuments({
      organizationId: testOrgId,
      projectId: testProjectId,
      fileName: 'prompt11_test.csv'
    });
    expect(duplicates).toBe(1);

    const detection = await runDetection(piiDatasetId);
    expect(detection.status).toBe(200);
    expect(detection.body.data.profiling.columns.find(c => c.columnName === 'name').detectedPiiType).toBe('Name');
  });
});
