const mongoose = require('mongoose');

async function listCollections() {
  await mongoose.connect('mongodb://localhost:27017/maskforge');
  const collections = await mongoose.connection.db.listCollections().toArray();
  console.log('Collections in maskforge:', collections.map(c => c.name));
  
  const Classifications = mongoose.connection.db.collection('classifications');
  const count = await Classifications.countDocuments({});
  console.log('Count in classifications:', count);
  
  const sample = await Classifications.find({}).limit(1).toArray();
  console.log('Sample classification:', sample);
  
  await mongoose.disconnect();
}

listCollections();
