const mongoose = require('mongoose');
const Classification = require('./models/Classification');
require('dotenv').config();

async function run() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/maskforge');
  
  const userOrgId = "6b3334129992c2e1cfcca55b";
  
  const classifications = await Classification.find({ organizationId: new mongoose.Types.ObjectId(userOrgId) });
  console.log('Classifications count for org 6b3334129992c2e1cfcca55b:', classifications.length);
  
  const stats = await Classification.aggregate([
      { $match: { organizationId: new mongoose.Types.ObjectId(userOrgId) } },
      { $group: {
        _id: "$reviewStatus",
        count: { $sum: 1 }
      }}
    ]);
  console.log('Stats for org 6b3334129992c2e1cfcca55b:', JSON.stringify(stats));

  process.exit();
}
run();
