const mongoose = require('mongoose');
const User = require('./models/User');
const Organization = require('./models/Organization');
require('dotenv').config();

async function run() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/maskforge');
  
  const user = await User.findOne({}).populate('organizations.organizationId');
  if (user) {
    console.log('--- USER RUNTIME STRUCTURE ---');
    console.log('User ID:', user._id.toString());
    
    user.organizations.forEach((org, index) => {
        const orgId = org.organizationId?._id ? org.organizationId._id.toString() : org.organizationId.toString();
        const orgName = org.organizationId?.name || 'Unknown';
        console.log(`Membership ${index}: OrgID ${orgId}, OrgName: ${orgName}`);
    });
  }
  process.exit();
}
run();
