const mongoose = require('mongoose');
const Classification = require('./models/Classification');

async function verify() {
  await mongoose.connect('mongodb://localhost:27017/maskforge');
  
  const classification = await Classification.findOne({ suggestedClassification: 'CreditCard' });
  if (classification) {
      console.log('Classification before update:', classification.reviewStatus);
      // Simulate review
      classification.reviewStatus = 'Approved';
      // The controller logic we added will now check if these fields are valid
      // and they are now in the enum, so this should pass easily.
      await classification.save();
      console.log('Classification after update:', classification.reviewStatus);
  }
  
  await mongoose.disconnect();
}

verify();
