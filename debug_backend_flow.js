const mongoose = require('mongoose');
const Classification = require('./models/Classification');
require('dotenv').config();

async function run() {
  const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017/maskforge';
  const connection = await mongoose.connect(uri);
  const db = connection.connection.db;

  console.log('Database Name:', db.databaseName);
  
  // 1. Total docs
  const totalCount = await Classification.countDocuments({});
  console.log('Total Classification docs:', totalCount);

  // 2. Group by organizationId
  const orgCounts = await Classification.aggregate([
    { $group: { _id: "$organizationId", count: { $sum: 1 } } }
  ]);
  console.log('Counts per organizationId (and BSON type check):');
  for (const org of orgCounts) {
      const sample = await Classification.findOne({ organizationId: org._id });
      console.log('  OrgId:', org._id, 'Type:', typeof org._id, 'Count:', org.count);
      console.log('  Sample OrgId type in model:', typeof sample.organizationId);
  }

  process.exit();
}
run();
