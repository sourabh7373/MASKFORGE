const mongoose = require('mongoose');

async function check() {
  await mongoose.connect('mongodb://localhost:27017/maskforge');
  const coll = mongoose.connection.db.collection('classifications');
  const sample = await coll.findOne({});
  console.log('Sample classification orgId:', sample.organizationId);
  console.log('Sample classification:', sample);
  
  await mongoose.disconnect();
}

check();
