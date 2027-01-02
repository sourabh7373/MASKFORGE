require('dotenv').config();
const request = require('supertest');
const app = require('./server');

async function test() {
  try {
    const loginRes = await request(app).post('/api/v1/login').send({
      email: 'admin@maskforge.com',
      password: 'password123'
    });
    const token = loginRes.body.data.token;
    const orgId = loginRes.body.data.user.organizations[0].organizationId._id;
    
    const res = await request(app)
      .get('/api/v1/projects')
      .set('Authorization', `Bearer ${token}`)
      .set('x-organization-id', orgId);
      
    console.log('Status:', res.status);
    console.log('Projects count:', res.body.data ? res.body.data.projects.length : 'N/A');
    console.log('Success:', res.body.success);
  } catch (err) {
    console.error(err);
  }
}
test();
