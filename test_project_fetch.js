require('dotenv').config();
const mongoose = require('mongoose');
const Project = require('./models/Project');
const DB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/maskforge';

async function test() {
  await mongoose.connect(DB_URI);
  try {
    const orgId = "6b34903f694547475b10976d";
    const projects = await Project.find({ organizationId: orgId });
    console.log('Projects for org ' + orgId + ':', projects.length);
  } catch (err) {
    console.error(err);
  } finally {
    await mongoose.disconnect();
  }
}
test();
