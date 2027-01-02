const mongoose = require('mongoose');
const User = require('./models/User');
const Organization = require('./models/Organization');
require('dotenv').config();

async function run() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/maskforge');
  
  const user = await User.findOne({}).populate('organizations.organizationId');
  if (user) {
    console.log('--- USER RUNTIME STRUCTURE ---');
    console.log('User ID (_id):', user._id.toString());
    console.log('Available Organizations:', JSON.stringify(user.organizations, null, 2));
    
    // Check if the incorrect ID exists in the user's data
    const incorrectId = '6b3492410dffab42707139c7';
    const matchesIncorrectId = user.organizations.some(o => 
        (o.organizationId._id && o.organizationId._id.toString() === incorrectId) ||
        (o.organizationId && o.organizationId.toString() === incorrectId)
    );
    console.log('Does user have the incorrect ID in memberships?', matchesIncorrectId);
  }
  process.exit();
}
run();
