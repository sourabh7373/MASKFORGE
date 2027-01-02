const mongoose = require('mongoose');
const User = require('./models/User');
const Organization = require('./models/Organization');
require('dotenv').config();

async function run() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/maskforge');
  
  const user = await User.findOne({}).populate('organizations.organizationId');
  console.log('User ID:', user._id.toString());
  console.log('User organization details:', JSON.stringify(user.organizations, null, 2));
  
  process.exit();
}
run();
