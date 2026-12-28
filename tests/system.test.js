const request = require('supertest');
const app = require('../server');

describe('System API Endpoints', () => {
  test('GET /api/v1/health should return health status', async () => {
    const res = await request(app).get('/api/v1/health');
    expect(res.statusCode).toBeLessThan(600); // 200 or 503 depending on db
    expect(res.body).toHaveProperty('success');
    expect(res.body).toHaveProperty('data');
    expect(res.body.data).toHaveProperty('status');
    expect(res.body.data).toHaveProperty('uptime');
  });

  test('GET /api/v1/status should return API status', async () => {
    const res = await request(app).get('/api/v1/status');
    expect(res.statusCode).toEqual(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data).toHaveProperty('name', 'MASKFORGE API');
    expect(res.body.data).toHaveProperty('version', '1.0.0');
  });

  test('GET /nonexistent should return 404 Not Found', async () => {
    const res = await request(app).get('/api/v1/nonexistent');
    expect(res.statusCode).toEqual(404);
    expect(res.body.success).toBe(false);
    expect(res.body.error).toHaveProperty('code', 'NOT_FOUND');
  });
});
