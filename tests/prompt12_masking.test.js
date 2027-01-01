const request = require('supertest');
const fs = require('fs');
const app = require('../server');
const Project = require('../models/Project');
const Dataset = require('../models/Dataset');
const Organization = require('../models/Organization');
const User = require('../models/User');

// prompt11_test.csv holds an ordinary numeric 'age' column plus date/name/email/phone columns.
const PROMPT11_CSV = [
  'id,name,email,age,salary,phone,join_date,active',
  '1,Alice,alice@gmail.com,25,45000,9876543210,2025-01-10,true',
  '2,Bob,invalid-email,30,55000,9876543211,2025-02-15,true',
  '3,Charlie,charlie@gmail.com,,60000,9876543212,2025-03-20,false',
  '4,Alice,alice@gmail.com,25,45000,9876543210,2025-01-10,true',
  '5,David,david@gmail.com,150,70000,invalid,2025-04-10,true',
].join('\n');

describe('Prompt 12: masking strategies persisted alongside PII detection', () => {
  let authToken;
  let testOrgId;
  let testProjectId;
  let datasetId;

  const getProfiling = () =>
    request(app)
      .get(`/api/v1/datasets/${datasetId}/profiling`)
      .set('Authorization', `Bearer ${authToken}`)
      .set('x-organization-id', testOrgId);

  const saveStrategy = (columnName, strategy) =>
    request(app)
      .put(`/api/v1/datasets/${datasetId}/masking-strategy`)
      .set('Authorization', `Bearer ${authToken}`)
      .set('x-organization-id', testOrgId)
      .send({ columnName, strategy });

  const runDetection = () =>
    request(app)
      .post(`/api/v1/datasets/${datasetId}/pii-detection`)
      .set('Authorization', `Bearer ${authToken}`)
      .set('x-organization-id', testOrgId);

  beforeAll(async () => {
    const userEmail = 'masking_strategy_test_user@maskforge.com';
    await User.deleteMany({ email: userEmail });
    await Organization.deleteMany({ name: 'Masking Strategy Test Org' });

    const registerRes = await request(app)
      .post('/api/v1/auth/register')
      .send({
        email: userEmail,
        password: 'Password123!',
        firstName: 'Masking',
        lastName: 'Tester',
        organizationName: 'Masking Strategy Test Org'
      });

    authToken = registerRes.body.data.token;
    testOrgId = registerRes.body.data.organization._id;

    const projRes = await request(app)
      .post('/api/v1/projects')
      .set('Authorization', `Bearer ${authToken}`)
      .set('x-organization-id', testOrgId)
      .send({
        organizationId: testOrgId,
        name: 'Masking Strategy Test Project',
        description: 'Verifying masking strategy persistence',
        status: 'Active',
        environment: 'Development'
      });

    testProjectId = projRes.body.data.project._id;

    const uploadRes = await request(app)
      .post('/api/v1/datasets/upload')
      .set('Authorization', `Bearer ${authToken}`)
      .set('x-organization-id', testOrgId)
      .field('projectId', testProjectId)
      .field('name', 'prompt11_test.csv')
      .field('sourceType', 'CSV Upload')
      .attach('file', Buffer.from(PROMPT11_CSV), 'prompt11_test.csv');

    datasetId = uploadRes.body.data.dataset._id;
  }, 20000);

  afterAll(async () => {
    const datasets = await Dataset.find({ organizationId: testOrgId });
    for (const dataset of datasets) {
      if (dataset.filePath && fs.existsSync(dataset.filePath)) {
        fs.unlinkSync(dataset.filePath);
      }
    }
    await Project.deleteMany({ organizationId: testOrgId });
    await Dataset.deleteMany({ organizationId: testOrgId });
    await User.deleteMany({ email: 'masking_strategy_test_user@maskforge.com' });
    await Organization.deleteMany({ _id: testOrgId });
  });

  test('1. PII detection classifies Name, Email, Age and Phone on prompt11_test.csv', async () => {
    const res = await runDetection();

    expect(res.status).toBe(200);
    const columns = res.body.data.profiling.columns;
    const column = (name) => columns.find(c => c.columnName === name);

    expect(column('name').detectedPiiType).toBe('Name');
    expect(column('email').detectedPiiType).toBe('Email');
    expect(column('age').detectedPiiType).toBe('Age');
    expect(column('phone').detectedPiiType).toBe('Phone');

    // Ordinary age numbers must not be reported as date-of-birth values
    expect(column('age').detectedPiiType).not.toBe('DOB/Age');
    expect(column('age').detectedPiiType).not.toBe('DOB');
    expect(column('age').dataType).not.toBe('Date');
    // A plain join date is not a date of birth
    expect(column('join_date').detectedPiiType).toBe('None');

    for (const name of ['name', 'email', 'age', 'phone']) {
      expect(column(name).isSensitive).toBe(true);
      expect(column(name).confidenceScore).toBeGreaterThan(0);
      expect(column(name).confidenceLevel).toBeTruthy();
    }
  });

  test('2. Selected masking strategy is saved, retained and leaves profiling metadata intact', async () => {
    const before = (await getProfiling()).body.data.profiling;
    const metadataBefore = {
      rowCount: before.rowCount,
      missingValuesCount: before.missingValuesCount,
      duplicateCount: before.duplicateCount,
      qualityScore: before.qualityScore,
    };
    expect(before.columns.find(c => c.columnName === 'email').maskingStrategy).toBeUndefined();

    const savedEmail = await saveStrategy('email', 'mask');
    expect(savedEmail.status).toBe(200);
    expect(savedEmail.body.data.maskingStrategy).toBe('mask');

    const savedPhone = await saveStrategy('phone', 'hash');
    expect(savedPhone.status).toBe(200);

    const after = (await getProfiling()).body.data.profiling;
    const column = (name) => after.columns.find(c => c.columnName === name);

    expect(column('email').maskingStrategy).toBe('mask');
    expect(column('phone').maskingStrategy).toBe('hash');
    // Untouched columns keep no explicit strategy
    expect(column('name').maskingStrategy).toBeUndefined();

    // Detection results and dataset profile stay exactly as they were
    expect(column('email').detectedPiiType).toBe('Email');
    expect(column('email').confidenceScore).toBe(
      before.columns.find(c => c.columnName === 'email').confidenceScore
    );
    expect({
      rowCount: after.rowCount,
      missingValuesCount: after.missingValuesCount,
      duplicateCount: after.duplicateCount,
      qualityScore: after.qualityScore,
    }).toEqual(metadataBefore);
  });

  test('3. Masking strategy survives re-running PII detection', async () => {
    const res = await runDetection();

    expect(res.status).toBe(200);
    const column = (name) => res.body.data.profiling.columns.find(c => c.columnName === name);

    expect(column('email').maskingStrategy).toBe('mask');
    expect(column('phone').maskingStrategy).toBe('hash');
    expect(column('email').detectedPiiType).toBe('Email');
    expect(column('phone').detectedPiiType).toBe('Phone');
    expect(column('email').confidenceScore).toBeGreaterThan(0);

    const stored = await Dataset.findById(datasetId);
    expect(stored.columns.find(c => c.columnName === 'email').maskingStrategy).toBe('mask');
  });

  test('4. Unsupported strategies and unknown columns are rejected without side effects', async () => {
    const badStrategy = await saveStrategy('email', 'explode');
    expect(badStrategy.status).toBe(400);
    expect(badStrategy.body.error.code).toBe('VALIDATION_ERROR');

    const badColumn = await saveStrategy('not_a_column', 'mask');
    expect(badColumn.status).toBe(404);
    expect(badColumn.body.error.code).toBe('NOT_FOUND');

    const stored = await Dataset.findById(datasetId);
    expect(stored.columns.find(c => c.columnName === 'email').maskingStrategy).toBe('mask');
  });
});
