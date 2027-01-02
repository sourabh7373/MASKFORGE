const mongoose = require('mongoose');

async function verify() {
  await mongoose.connect('mongodb://localhost:27017/maskforge');
  
  const orgId = new mongoose.Types.ObjectId('6b3492410dffab42707139c7');
  
  const stats = await mongoose.connection.db.collection('classifications').aggregate([
    { $match: { organizationId: orgId } },
    { $group: {
      _id: "$reviewStatus",
      count: { $sum: 1 }
    }}
  ]).toArray();
  
  console.log('Stats from DB:', stats);
  
  // Verify if mapping works
  const statsObj = stats.reduce((acc, s) => {
    const key = s._id.toLowerCase().replace(/ /g, '_');
    acc[key] = s.count;
    return acc;
  }, {});
  
  console.log('Stats Obj:', statsObj);
  console.log('Pending:', statsObj.pending_review);
  
  await mongoose.disconnect();
}

verify();
