require('dotenv').config();
const request = require('supertest');
const app = require('./server'); // Path to your server file

async function test() {
  try {
    const res = await request(app).get('/api/v1/projects');
    console.log('Status:', res.status);
    console.log('Projects count:', res.body.data ? res.body.data.projects.length : 'N/A');
    console.log('Error:', res.body.message);
  } catch (err) {
    console.error(err);
  }
}
test();
