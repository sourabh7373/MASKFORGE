const request = require('supertest');
const mongoose = require('mongoose');
const app = require('../server');
const Project = require('../models/Project');
const Dataset = require('../models/Dataset');

describe('Core SaaS Features & Workflows API Integration Tests', () => {
  let createdProjectId;
  let createdDatasetId;

  beforeAll(async () => {
    process.env.NODE_ENV = 'test';
    if (mongoose.connection.readyState === 0) {
      await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/maskforge_test');
    }
  });

  afterAll(async () => {
    await Project.deleteMany({ name: 'Automated Test Pipeline' });
    await Dataset.deleteMany({ name: 'customer_pii_test.csv' });
    if (mongoose.connection.readyState !== 0) {
      await mongoose.connection.close();
    }
  });

  it('GET /api/v1/dashboard/stats should return dashboard statistics and recent activities', async () => {
    const res = await request(app).get('/api/v1/dashboard/stats');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.stats).toHaveProperty('totalProjects');
    expect(res.body.data.stats).toHaveProperty('totalDatasets');
    expect(res.body.data).toHaveProperty('recentActivities');
  });

  it('POST /api/v1/projects should create a new project', async () => {
    const res = await request(app)
      .post('/api/v1/projects')
      .send({
        name: 'Automated Test Pipeline',
        description: 'Created during Jest integration test',
        environment: 'Staging',
        tags: ['Jest', 'Test'],
      });
    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.project).toHaveProperty('_id');
    expect(res.body.data.project.name).toBe('Automated Test Pipeline');
    createdProjectId = res.body.data.project._id;
  });

  it('GET /api/v1/projects should return list of projects with search & filtering', async () => {
    const res = await request(app).get('/api/v1/projects?search=Automated&environment=Staging');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.projects.length).toBeGreaterThan(0);
  });

  it('POST /api/v1/datasets should create a new dataset under the project', async () => {
    expect(createdProjectId).toBeDefined();
    const res = await request(app)
      .post('/api/v1/datasets')
      .send({
        projectId: createdProjectId,
        name: 'customer_pii_test.csv',
        sourceType: 'CSV Upload',
        rowCount: 5000,
      });
    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.dataset).toHaveProperty('_id');
    expect(res.body.data.dataset.name).toBe('customer_pii_test.csv');
    createdDatasetId = res.body.data.dataset._id;
  });

  it('GET /api/v1/datasets should return datasets with filters', async () => {
    const res = await request(app).get(`/api/v1/datasets?projectId=${createdProjectId}`);
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.datasets.length).toBeGreaterThan(0);
  });

  it('POST /api/v1/processing/start should initiate data processing and masking workflow', async () => {
    expect(createdProjectId).toBeDefined();
    expect(createdDatasetId).toBeDefined();
    const res = await request(app)
      .post('/api/v1/processing/start')
      .send({
        projectId: createdProjectId,
        datasetId: createdDatasetId,
      });
    expect(res.status).toBe(202);
    expect(res.body.success).toBe(true);
    expect(res.body.data.job).toHaveProperty('_id');
    expect(res.body.data.job.status).toBe('Processing');
  });

  it('GET /api/v1/activities should record and return user activities', async () => {
    const res = await request(app).get('/api/v1/activities');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.activities.length).toBeGreaterThan(0);
  });
});
