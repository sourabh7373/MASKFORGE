const mongoose = require('mongoose');
const Classification = require('./models/Classification');
require('dotenv').config();

async function run() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/maskforge');
  
  const orgId = "6b3334129992c2e1cfcca55b";
  
  // Test 1: Query with string
  const count1 = await Classification.countDocuments({ organizationId: orgId });
  console.log('Count with string orgId:', count1);
  
  // Test 2: Query with ObjectId
  const count2 = await Classification.countDocuments({ organizationId: new mongoose.Types.ObjectId(orgId) });
  console.log('Count with ObjectId orgId:', count2);
  
  process.exit();
}
run();
