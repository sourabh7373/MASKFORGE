const mongoose = require('mongoose');

async function debugAuth() {
  await mongoose.connect('mongodb://localhost:27017/maskforge');
  const User = mongoose.connection.db.collection('users');
  const adminUser = await User.findOne({ email: 'admin@maskforge.com' });
  
  if (adminUser) {
    console.log('User found:', adminUser.email);
    console.log('Organizations:', adminUser.organizations);
    if (adminUser.organizations.length > 0) {
        console.log('Org ID from user record:', adminUser.organizations[0].organizationId);
    }
  } else {
    console.log('Admin user not found');
  }
  
  await mongoose.disconnect();
}

debugAuth();
