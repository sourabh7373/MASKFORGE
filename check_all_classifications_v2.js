const mongoose = require('mongoose');
const Classification = require('./models/Classification');
require('dotenv').config();

async function run() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/MASKFORGE');
  
  const all = await Classification.find({});
  console.log('Total in DB:', all.length);
  if (all.length > 0) {
      console.log('Sample:', all[0]);
  }
  
  process.exit();
}
run();
