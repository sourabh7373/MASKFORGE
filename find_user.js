const mongoose = require('mongoose');

async function findUser() {
  await mongoose.connect('mongodb://localhost:27017/maskforge');
  const User = mongoose.connection.db.collection('users');
  const user = await User.find({}).limit(5).toArray();
  console.log('Sample users:', user.map(u => ({ email: u.email, id: u._id })));
  
  await mongoose.disconnect();
}

findUser();
