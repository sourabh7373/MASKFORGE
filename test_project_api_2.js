require('dotenv').config();
const mongoose = require('mongoose');
const Project = require('./models/Project');
const DB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/maskforge';
const { recoverStaleJobs } = require('./controllers/coreController'); // This might not work if it's not exported

async function test() {
  await mongoose.connect(DB_URI);
  console.log('Connected');
  await mongoose.disconnect();
}
test();
