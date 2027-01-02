const mongoose = require('mongoose');
const Classification = require('./models/Classification');
require('dotenv').config();

async function run() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/maskforge');
  
  const docs = await Classification.find({}).limit(5);
  console.log('Sample docs:', JSON.stringify(docs, null, 2));
  
  process.exit();
}
run();
