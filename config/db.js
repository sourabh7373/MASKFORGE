const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    let mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/maskforge';
    if (process.env.NODE_ENV === 'test') {
      mongoUri = process.env.MONGO_URI || 'mongodb://localhost:27017/maskforge_test';
    }
    const conn = await mongoose.connect(mongoUri, {
      // Mongoose 7+ defaults are optimized, but we can specify options if needed
    });
    console.log(`MongoDB Connected: ${conn.connection.host} (${mongoose.connection.name})`);
  } catch (error) {
    console.error(`Error connecting to MongoDB: ${error.message}`);
    // In production or strict mode, we can exit or handle gracefully
    if (process.env.NODE_ENV === 'production') {
      process.exit(1);
    } else {
      console.warn('Running without active MongoDB connection (development fallback).');
    }
  }
};

module.exports = connectDB;
