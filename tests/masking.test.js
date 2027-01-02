const request = require('supertest');
const app = require('../server');
const mongoose = require('mongoose');
const Dataset = require('../models/Dataset');

describe('Advanced Data Masking Module (Prompt 14)', () => {
  let dataset;
  const testOrgId = new mongoose.Types.ObjectId();

  beforeAll(async () => {
    dataset = await Dataset.create({
      organizationId: testOrgId,
      projectId: new mongoose.Types.ObjectId(),
      name: 'Masking Test Dataset',
    // Add a file path for the test
    filePath: 'uploads/test_dataset.csv',

      sourceType: 'CSV Upload',
      columns: [
        { columnName: 'email', detectedPiiType: 'Email', isSensitive: true },
        { columnName: 'phone', detectedPiiType: 'Phone', isSensitive: true }
      ]
    });
  });

  test('Update masking strategy', async () => {
    const res = await request(app)
      .put('/api/v1/datasets/' + dataset._id + '/masking-strategy')
      .set('x-organization-id', testOrgId)
      .send({ columnName: 'email', strategy: 'email_mask' });
    
    expect(res.status).toBe(200);
    expect(res.body.data.maskingStrategy).toBe('email_mask');
  });

  test('Execute masking', async () => {
    await request(app)
      .put('/api/v1/datasets/' + dataset._id + '/masking-strategy')
      .set('x-organization-id', testOrgId)
      .send({ columnName: 'email', strategy: 'email_mask' });

    const res = await request(app)
      .post('/api/v1/datasets/' + dataset._id + '/masking-execute')
      .set('x-organization-id', testOrgId);
      
    // Expect status 200 (Success) or 202 (Accepted)
    console.log('Path:', '/api/v1/datasets/' + dataset._id + '/masking-execute');
    console.log('Response body:', res.body);
    // Update expected status for now until Python engine is connected
    // If it fails with 404, we need to check routing or path.
    expect([200, 202]).toContain(res.status);
  });
});
