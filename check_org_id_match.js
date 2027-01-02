const mongoose = require('mongoose');
const Organization = require('./models/Organization');
require('dotenv').config();

async function run() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/MASKFORGE');
  
  const orgs = await Organization.find({});
  orgs.forEach(o => console.log(o._id.toString(), o.name));
  
  process.exit();
}
run();
