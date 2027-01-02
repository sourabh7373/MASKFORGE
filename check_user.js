const mongoose = require('mongoose');
const User = require('./models/User');
const Organization = require('./models/Organization'); // Import this
require('dotenv').config();

async function run() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/maskforge');
  const user = await User.findOne({}).populate('organizations.organizationId');
  if (user) {
    console.log('User:', user.name);
    console.log('Organizations:', JSON.stringify(user.organizations, null, 2));
  } else {
    console.log('No user found');
  }
  process.exit();
}
run();
