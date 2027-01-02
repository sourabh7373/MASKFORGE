const mongoose = require('mongoose');
const Classification = require('./models/Classification');
const Dataset = require('./models/Dataset');

async function testOrgId() {
  await mongoose.connect('mongodb://localhost:27017/MASKFORGE');
  
  const orgId = new mongoose.Types.ObjectId('6b3492410dffab42707139c7');
  
  const datasets = await Dataset.find({ organizationId: orgId });
  console.log('Datasets for org:', datasets.length);
  
  if (datasets.length > 0) {
      console.log('Sample dataset ID:', datasets[0]._id);
      const classifications = await Classification.find({ datasetId: datasets[0]._id });
      console.log('Classifications for that dataset:', classifications.length);
  }

  const allClassifications = await Classification.find({});
  console.log('Total classifications in DB:', allClassifications.length);
  if (allClassifications.length > 0) {
      console.log('Sample classification orgId:', allClassifications[0].organizationId);
      console.log('Does it match orgId?', allClassifications[0].organizationId.equals(orgId));
  }

  await mongoose.disconnect();
}

testOrgId();
