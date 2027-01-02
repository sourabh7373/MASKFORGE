const mongoose = require('mongoose');

async function listDbs() {
  const conn = await mongoose.connect('mongodb://localhost:27017/');
  const admin = conn.connection.db.admin();
  const dbs = await admin.listDatabases();
  console.log('Databases:', dbs.databases.map(d => d.name));
  
  const db = conn.connection.useDb('MASKFORGE');
  const collections = await db.listCollections().toArray();
  console.log('Collections in MASKFORGE:', collections.map(c => c.name));
  
  await mongoose.disconnect();
}

listDbs();
