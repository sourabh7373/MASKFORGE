const mongoose = require('mongoose');
const Organization = require('./models/Organization');
require('dotenv').config();

async function run() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/maskforge');
  
  const orgs = await Organization.find({});
  console.log('All Organizations:', JSON.stringify(orgs, null, 2));

  process.exit();
}
run();
