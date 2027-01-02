const mongoose = require('mongoose');
const User = require('./models/User');
const Organization = require('./models/Organization');
require('dotenv').config();

async function run() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/maskforge');
  
  const user = await User.findOne({}).populate('organizations.organizationId');
  
  const targetOrgId = "6b34903f694547475b10976d";
  
  const isMember = user.organizations.some(
      o => (o.organizationId._id ? o.organizationId._id.toString() : o.organizationId.toString()) === targetOrgId.toString()
    );
    
  console.log('Is member of 6b34903f694547475b10976d:', isMember);
  
  // What orgs are they members of?
  console.log('User orgs:', user.organizations.map(o => o.organizationId._id ? o.organizationId._id.toString() : o.organizationId.toString()));

  process.exit();
}
run();
