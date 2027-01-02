const mongoose = require('mongoose');
const Classification = require('./models/Classification');
require('dotenv').config();

const ORG_ID = '6b3492410dffab42707139c7';

async function run() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/MASKFORGE');
  console.log('Connected');
  
  const stats = await Classification.aggregate([
    { $match: { organizationId: new mongoose.Types.ObjectId(ORG_ID) } },
    { $group: {
      _id: "$reviewStatus",
      count: { $sum: 1 }
    }}
  ]);
  console.log('Stats:', stats);
  
  const count = await Classification.countDocuments({ organizationId: new mongoose.Types.ObjectId(ORG_ID) });
  console.log('Total:', count);
  
  process.exit();
}
run();
