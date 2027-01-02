const mongoose = require('mongoose');
const Classification = require('./models/Classification');
require('dotenv').config();

async function run() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/maskforge');
  
  const targetOrgId = "6b34903f694547475b10976d";
  const userOrgId = "6b3334129992c2e1cfcca55b";
  
  const res = await Classification.updateMany(
      { organizationId: new mongoose.Types.ObjectId(targetOrgId) },
      { $set: { organizationId: new mongoose.Types.ObjectId(userOrgId) } }
  );
  console.log('Update result:', res);

  process.exit();
}
run();
