const mongoose = require('mongoose');
const { Schema } = mongoose;
const Classification = require('./models/Classification');

async function testOrgId() {
  await mongoose.connect('mongodb://localhost:27017/MASKFORGE');
  
  const orgId = new mongoose.Types.ObjectId('6b3492410dffab42707139c7');
  
  const count = await Classification.countDocuments({ organizationId: orgId });
  console.log('Classifications count for org:', count);
  
  const all = await Classification.find({ organizationId: orgId });
  console.log('All classifications:', JSON.stringify(all, null, 2));

  await mongoose.disconnect();
}

testOrgId();
