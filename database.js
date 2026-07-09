const mongoose = require('mongoose');
const logger = require('../utils/logger');

const connectDB = async () => {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error('MONGODB_URI missing');
  
  mongoose.set('strictQuery', true);
  
  await mongoose.connect(uri, {
    maxPoolSize: 50,
    minPoolSize: 5,
    serverSelectionTimeoutMS: 5000,
    socketTimeoutMS: 45000,
  });

  mongoose.connection.on('error', err => logger.error('MongoDB error: ' + err.message));
  mongoose.connection.on('disconnected', () => logger.warn('MongoDB disconnected'));
};

module.exports = { connectDB };
