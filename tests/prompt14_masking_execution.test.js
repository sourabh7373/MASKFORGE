const request = require('supertest');
const fs = require('fs');
const app = require('../server');
const Dataset = require('../models/Dataset');
const User = require('../models/User');
const Organization = require('../models/Organization');
const Project = require('../models/Project');

describe('Prompt 14: Masking Execution Integration', () => {
  let authToken;
  let testOrgId;
  let testProjectId;
  let datasetId;

  const PROMPT11_CSV = [
    'id,name,email,age,salary,phone,join_date,active',
    '1,Alice,alice@gmail.com,25,45000,9876543210,2025-01-10,true',
    '2,Bob,bob@gmail.com,30,55000,9876543211,2025-02-15,true',
  ].join('\n');

  beforeAll(async () => {
    const userEmail = 'masking_exec_test_user@maskforge.com';
    await User.deleteMany({ email: userEmail });
    await Organization.deleteMany({ name: 'Masking Exec Test Org' });

    const registerRes = await request(app)
      .post('/api/v1/auth/register')
      .send({
        email: userEmail,
        password: 'Password123!',
        firstName: 'Masking',
        lastName: 'Tester',
        organizationName: 'Masking Exec Test Org'
      });

    authToken = registerRes.body.data.token;
    testOrgId = registerRes.body.data.organization._id;

    const projRes = await request(app)
      .post('/api/v1/projects')
      .set('Authorization', `Bearer ${authToken}`)
      .set('x-organization-id', testOrgId)
      .send({
        organizationId: testOrgId,
        name: 'Masking Exec Project',
        description: 'Verifying masking execution',
        status: 'Active',
        environment: 'Development'
      });

    testProjectId = projRes.body.data.project._id;

    const uploadRes = await request(app)
      .post('/api/v1/datasets/upload')
      .set('Authorization', `Bearer ${authToken}`)
      .set('x-organization-id', testOrgId)
      .field('projectId', testProjectId)
      .field('name', 'prompt14_test.csv')
      .field('sourceType', 'CSV Upload')
      .attach('file', Buffer.from(PROMPT11_CSV), 'prompt14_test.csv');

    datasetId = uploadRes.body.data.dataset._id;

    // Set strategies
    await request(app)
      .put(`/api/v1/datasets/${datasetId}/masking-strategy`)
      .set('Authorization', `Bearer ${authToken}`)
      .set('x-organization-id', testOrgId)
      .send({ columnName: 'email', strategy: 'email_mask' });
  });

  afterAll(async () => {
    const datasets = await Dataset.find({ organizationId: testOrgId });
    for (const dataset of datasets) {
      if (dataset.filePath && fs.existsSync(dataset.filePath)) {
        fs.unlinkSync(dataset.filePath);
      }
      // Clean up newly created version files if they exist
      if (dataset.versions) {
        for (const v of dataset.versions) {
          // This is a bit simplified, but checks if the version file was created in uploads/
          const vPath = './uploads/' + v.fileName;
          if (fs.existsSync(vPath)) fs.unlinkSync(vPath);
        }
      }
    }
    await Project.deleteMany({ organizationId: testOrgId });
    await Dataset.deleteMany({ organizationId: testOrgId });
    await User.deleteMany({ email: 'masking_exec_test_user@maskforge.com' });
    await Organization.deleteMany({ _id: testOrgId });
  });

  test('Execute masking and verify versioning', async () => {
    const res = await request(app)
      .post(`/api/v1/datasets/${datasetId}/masking-execute`)
      .set('Authorization', `Bearer ${authToken}`)
      .set('x-organization-id', testOrgId);

    expect(res.status).toBe(200);
    expect(res.body.data.dataset.currentVersion).toBeGreaterThan(1);
    
    // Verify record exists in history
    const versionsRes = await request(app)
      .get(`/api/v1/datasets/${datasetId}/versions`)
      .set('Authorization', `Bearer ${authToken}`)
      .set('x-organization-id', testOrgId);
      
    expect(versionsRes.body.data.versions.length).toBeGreaterThan(1);
  });
});
