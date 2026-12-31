const request = require('supertest');
const app = require('../server');
const Project = require('../models/Project');
const Dataset = require('../models/Dataset');
const Organization = require('../models/Organization');
const User = require('../models/User');

describe('Verify Persisted Dataset Profiling Fixes', () => {
  let authToken;
  let testOrgId;
  let testProjectId;
  let testDatasetId;

  beforeAll(async () => {
    // Setup test environment
    const userEmail = 'profiling_test_user@maskforge.com';
    await User.deleteMany({ email: userEmail });
    await Organization.deleteMany({ name: 'Profiling Test Org' });

    const registerRes = await request(app)
      .post('/api/v1/auth/register')
      .send({
        email: userEmail,
        password: 'Password123!',
        firstName: 'Profiling',
        lastName: 'Tester',
        organizationName: 'Profiling Test Org'
      });

    authToken = registerRes.body.data.token;
    testOrgId = registerRes.body.data.organization._id;

    const projRes = await request(app)
      .post('/api/v1/projects')
      .set('Authorization', `Bearer ${authToken}`)
      .set('x-organization-id', testOrgId)
      .send({
        organizationId: testOrgId,
        name: 'Profiling Test Project',
        description: 'Verifying profiling metrics',
        status: 'Active',
        environment: 'Development'
      });

    testProjectId = projRes.body.data.project._id;
  });

  afterAll(async () => {
    await Project.deleteMany({ organizationId: testOrgId });
    await Dataset.deleteMany({ organizationId: testOrgId });
    await User.deleteMany({ email: 'profiling_test_user@maskforge.com' });
    await Organization.deleteMany({ _id: testOrgId });
  });

  test('Verify profiling accuracy for prompt11_test.csv', async () => {
    // Exact data provided in the prompt for prompt11_test.csv
    // 5 rows total, 2 identical Alice rows, 1 missing value (could be empty), 1 invalid email, 1 invalid phone, join_date=Date format
    const csvContent = 'id,name,join_date,email,phone\n1,Alice,2023-01-01,alice@example.com,1234567890\n2,Bob,2023-02-01,bob@example.com,0987654321\n3,Charlie,2023-03-01,,0000000000\n4,Alice,2023-01-01,alice@example.com,1234567890\n5,David,2023-05-01,invalid-email,invalid';

    const res = await request(app)
      .post('/api/v1/datasets/upload')
      .set('Authorization', `Bearer ${authToken}`)
      .set('x-organization-id', testOrgId)
      .field('projectId', testProjectId)
      .field('name', 'prompt11_test.csv')
      .field('sourceType', 'CSV Upload')
      .attach('file', Buffer.from(csvContent), 'prompt11_test.csv');

    expect(res.status).toBe(201);
    
    testDatasetId = res.body.data.dataset._id;

    // Get profiling results
    const profileRes = await request(app)
      .get(`/api/v1/datasets/${testDatasetId}/profiling`)
      .set('Authorization', `Bearer ${authToken}`)
      .set('x-organization-id', testOrgId);

    expect(profileRes.status).toBe(200);
    const p = profileRes.body.data.profiling;

    // Verification Requirements
    expect(p.duplicateCount).toBe(1); // Row 1 and 4 are duplicates
    expect(p.missingValuesCount).toBe(1); // 1 cell missing (email)
    
    // Check Date detection
    const joinDateCol = p.columns.find(c => c.columnName === 'join_date');
    expect(joinDateCol.dataType).toBe('Date');

    // Check ID sensitivity
    const idCol = p.columns.find(c => c.columnName === 'id');
    expect(idCol.isSensitive).toBe(false);

    // Check invalid emails count
    expect(p.qualityAnalysis.invalidEmailsCount).toBe(1);
    
    // Check invalid phones count
    expect(p.qualityAnalysis.invalidPhonesCount).toBe(1);
  });
});
