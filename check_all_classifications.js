const mongoose = require('mongoose');
const Classification = require('./models/Classification');
require('dotenv').config();

async function run() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/maskforge');
  
  const all = await Classification.find({});
  console.log('Total Classifications in DB:', all.length);
  if (all.length > 0) {
      console.log('Sample record organizationId:', all[0].organizationId);
      console.log('Sample record:', JSON.stringify(all[0]));
  }

  process.exit();
}
run();
