const mongoose = require('mongoose');
const Project = require('./models/Project');
require('dotenv').config();

async function test() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/maskforge');
  try {
    const orgId = '6b34903f694547475b10976d';
    const projects = await Project.find({ organizationId: orgId });
    console.log('Projects count:', projects.length);
  } catch (err) {
    console.error(err);
  } finally {
    await mongoose.disconnect();
  }
}
test();
