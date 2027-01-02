const mongoose = require('mongoose');
const Classification = require('./models/Classification');

async function verify() {
  await mongoose.connect('mongodb://localhost:27017/maskforge');
  
  const classification = await Classification.findOne({ suggestedClassification: 'CreditCard' });
  if (!classification) {
      // Try to create one to see if validation passes
      try {
          const orgId = new mongoose.Types.ObjectId('6b3492410dffab42707139c7');
          const test = new Classification({
              organizationId: orgId,
              projectId: new mongoose.Types.ObjectId(),
              datasetId: new mongoose.Types.ObjectId(),
              columnName: 'test_col',
              suggestedClassification: 'CreditCard',
              finalClassification: 'CreditCard'
          });
          await test.save();
          console.log('Successfully saved with CreditCard');
          await Classification.findByIdAndDelete(test._id);
      } catch (err) {
          console.error('Validation failed:', err.message);
      }
  } else {
      console.log('Found existing CreditCard classification');
  }
  
  await mongoose.disconnect();
}

verify();
