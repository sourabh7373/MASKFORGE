const mongoose = require('mongoose');
const Activity = require('./models/Activity');
require('dotenv').config();

async function run() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/MASKFORGE');
  
  const act = await Activity.find({ organizationId: '6b3492410dffab42707139c7' }).limit(5);
  console.log('Activities for 6b3492410dffab42707139c7:', act.length);
  act.forEach(a => console.log(a.action, a.resourceName));
  
  process.exit();
}
run();
