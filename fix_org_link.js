const mongoose = require('mongoose');

async function fix() {
  await mongoose.connect('mongodb://localhost:27017/maskforge');
  
  const targetOrgId = new mongoose.Types.ObjectId('6b3492410dffab42707139c7');
  
  // Find classifications that might be orphaned if the user is using a different org
  // Or just update ALL classifications to this orgId if we're sure it's the right one
  const result = await mongoose.connection.db.collection('classifications').updateMany(
    {},
    { $set: { organizationId: targetOrgId } }
  );
  
  console.log('Updated classifications:', result.modifiedCount);
  
  await mongoose.disconnect();
}

fix();
