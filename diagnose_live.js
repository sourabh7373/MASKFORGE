const mongoose = require('mongoose');
const Classification = require('./models/Classification');
require('dotenv').config();

async function run() {
  const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017/maskforge';
  const connection = await mongoose.connect(uri);
  const dbName = connection.connection.db.databaseName;
  console.log('Database Name:', dbName);

  const total = await Classification.countDocuments({});
  console.log('Total Classification documents:', total);

  const counts = await Classification.aggregate([
    { $group: { _id: "$organizationId", count: { $sum: 1 } } }
  ]);
  console.log('Counts per organizationId:', JSON.stringify(counts, null, 2));

  // Check for records with specific organizationId to see if they exist at all
  if (counts.length > 0) {
    const sample = await Classification.findOne({ organizationId: counts[0]._id });
    console.log('Sample record orgId type:', typeof sample.organizationId);
    console.log('Sample record orgId value:', sample.organizationId.toString());
  }

  process.exit();
}
run();
