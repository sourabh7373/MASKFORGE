const mongoose = require('mongoose');
const Classification = require('./models/Classification');
require('dotenv').config();

async function run() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/maskforge');
  
  const orgId = "6b3334129992c2e1cfcca55b";
  const query = { organizationId: new mongoose.Types.ObjectId(orgId) };
  
  console.log('Query:', JSON.stringify(query));
  
  const classifications = await Classification.find(query);
  console.log('Found Classifications count:', classifications.length);
  
  const stats = await Classification.aggregate([
      { $match: { organizationId: new mongoose.Types.ObjectId(orgId) } },
      { $group: {
        _id: "$reviewStatus",
        count: { $sum: 1 }
      }}
    ]);
  console.log('Stats:', JSON.stringify(stats));

  process.exit();
}
run();
