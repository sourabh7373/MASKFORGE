const mongoose = require('mongoose');
const Classification = require('./models/Classification');

async function fix() {
  await mongoose.connect('mongodb://localhost:27017/maskforge');
  
  // Find approved classifications where finalClassification is missing or pending
  const toFix = await Classification.find({ 
    reviewStatus: 'Approved',
    $or: [
        { finalClassification: { $exists: false } },
        { finalClassification: null },
        { finalClassification: 'Pending' }
    ]
  });
  
  console.log('Records to fix:', toFix.length);
  
  let fixedCount = 0;
  for (const c of toFix) {
      c.finalClassification = c.suggestedClassification || 'Other';
      await c.save();
      fixedCount++;
  }
  
  console.log('Fixed records:', fixedCount);
  await mongoose.disconnect();
}

fix();
