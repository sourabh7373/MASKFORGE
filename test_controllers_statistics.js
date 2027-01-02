const mongoose = require('mongoose');
const Classification = require('./models/Classification');

async function testController() {
  await mongoose.connect('mongodb://localhost:27017/maskforge');
  
  const orgId = new mongoose.Types.ObjectId('6b3492410dffab42707139c7');
  
  const stats = await Classification.aggregate([
    { $match: { organizationId: orgId } },
    { $group: {
      _id: "$reviewStatus",
      count: { $sum: 1 }
    }}
  ]);
  
  console.log('Statistics retrieved:', JSON.stringify(stats, null, 2));
  
  await mongoose.disconnect();
}

testController();
