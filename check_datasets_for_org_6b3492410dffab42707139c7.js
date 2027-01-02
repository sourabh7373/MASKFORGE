const mongoose = require('mongoose');
const Dataset = require('./models/Dataset');
require('dotenv').config();

async function run() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/MASKFORGE');
  
  const orgId = new mongoose.Types.ObjectId('6b3492410dffab42707139c7');
  const ds = await Dataset.find({ organizationId: orgId });
  console.log('Datasets found:', ds.length);
  
  process.exit();
}
run();
