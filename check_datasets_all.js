const mongoose = require('mongoose');
const Dataset = require('./models/Dataset');
require('dotenv').config();

async function run() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/MASKFORGE');
  
  const ds = await Dataset.find({}).limit(10);
  ds.forEach(d => console.log(d.name, d.organizationId));
  
  process.exit();
}
run();
