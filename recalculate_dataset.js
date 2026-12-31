const { callPythonLoadAndProfile } = require('./utils/pythonBridge');
const mongoose = require('mongoose');
const Dataset = require('./models/Dataset');
const fs = require('fs');

async function recalculateProfiling() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/maskforge');
  
  const dataset = await Dataset.findOne({ name: 'prompt11_test.csv' });
  if (!dataset) {
    console.error('Dataset not found');
    process.exit(1);
  }

  // The Python engine will now be called to re-profile the actual file content,
  // we just need to re-trigger it.
  // Actually, I should just re-run the ingestion or the profiling part.
  // Let's use the Python engine directly as before.
  
  const csvContent = dataset.preview.map(row => Object.values(row).join(',')).join('\n');
  const fileBuffer = Buffer.from(csvContent);

  const profile = await callPythonLoadAndProfile(fileBuffer, 'prompt11_test.csv', 'prompt11_test');
  
  // Update dataset record
  dataset.rowCount = profile.data.rowCount;
  dataset.columns = profile.data.columns;
  dataset.duplicateCount = profile.data.duplicateCount;
  dataset.missingValuesCount = profile.data.missingValuesCount;
  dataset.qualityAnalysis = profile.data.qualityAnalysis;
  
  await dataset.save();
  
  console.log('Dataset updated with new profile');
  process.exit();
}

recalculateProfiling();
