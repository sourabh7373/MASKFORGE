const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/maskforge', {
      // Mongoose 7+ defaults are optimized, but we can specify options if needed
    });
    console.log(`MongoDB Connected: ${conn.connection.host}`);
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
