const mongoose = require('mongoose');
const Classification = require('./models/Classification');

async function testController() {
  await mongoose.connect('mongodb://localhost:27017/maskforge');
  
  const orgId = new mongoose.Types.ObjectId('6b3492410dffab42707139c7');
  
  // Simulate req.organizationId which is set in middleware/auth.js:80: req.organizationId = organization._id;
  const req = {
    organizationId: orgId,
    query: {}
  };
  
  const res = {
    status: (code) => res,
    json: (data) => console.log('Response:', JSON.stringify(data, null, 2))
  };
  
  // We need ApiResponse which uses 'res'
  const ApiResponse = require('./utils/ApiResponse');
  
  // Just use the logic from classificationController.js
  const classifications = await Classification.find({ organizationId: orgId }).sort({ createdAt: -1 });
  console.log('Classifications retrieved count:', classifications.length);
  
  await mongoose.disconnect();
}

testController();
