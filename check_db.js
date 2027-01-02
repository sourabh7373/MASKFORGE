const mongoose = require('mongoose');
const Classification = require('./models/Classification');
require('dotenv').config();

async function run() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/maskforge');
  const counts = await Classification.aggregate([
    { $group: { _id: "$organizationId", count: { $sum: 1 } } }
  ]);
  console.log('Classification counts per organizationId:', JSON.stringify(counts, null, 2));
  process.exit();
}
run();
