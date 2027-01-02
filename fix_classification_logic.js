const mongoose = require('mongoose');
const Classification = require('./models/Classification');
require('dotenv').config();

async function run() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/MASKFORGE');
  
  // Example fix: update classifications to belong to the correct organization
  const oldOrg = new mongoose.Types.ObjectId('6b3334129992c2e1cfcca55b');
  const newOrg = new mongoose.Types.ObjectId('6b3492410dffab42707139c7');
  
  const res = await Classification.updateMany({ organizationId: oldOrg }, { organizationId: newOrg });
  console.log('Updated:', res.modifiedCount);
  
  process.exit();
}
run();
