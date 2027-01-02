const mongoose = require('mongoose');
const Dataset = require('./models/Dataset');
require('dotenv').config();

async function run() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/MASKFORGE');
  
  const ds = await Dataset.find({ organizationId: '6b3492410dffab42707139c7' });
  console.log('Datasets for 6b3492410dffab42707139c7:', ds.length);
  
  const ds2 = await Dataset.find({});
  console.log('Total datasets in DB:', ds2.length);
  
  process.exit();
}
run();
