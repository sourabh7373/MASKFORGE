require('dotenv').config();
const mongoose = require('mongoose');
const Project = require('./models/Project');
const DB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/maskforge';

async function test() {
  await mongoose.connect(DB_URI);
  try {
    const projects = await Project.find({});
    console.log('Total projects in DB:', projects.length);
    if (projects.length > 0) {
      console.log('Sample project:', JSON.stringify(projects[0], null, 2));
    }
  } catch (err) {
    console.error(err);
  } finally {
    await mongoose.disconnect();
  }
}
test();
