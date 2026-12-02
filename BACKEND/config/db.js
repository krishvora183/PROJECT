const mongoose = require('mongoose');

// Cache connection across serverless invocations (Vercel) to avoid reconnecting on every request
let cached = global.__mongooseCache;
if (!cached) {
  cached = global.__mongooseCache = { conn: null, promise: null };
}

const connectDB = async () => {
  if (cached.conn && mongoose.connection.readyState === 1) {
    return cached.conn;
  }

  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error('MONGODB_URI environment variable is not set');
  }

  if (!cached.promise) {
    cached.promise = mongoose
      .connect(uri, {
        // Fail fast in serverless environments (e.g. paused M0 cluster or IP blocklist)
        // instead of hanging past Vercel's function timeout.
        serverSelectionTimeoutMS: 5000,
        connectTimeoutMS: 10000,
      })
      .then((mongooseInstance) => {
        console.log(`MongoDB Connected: ${mongooseInstance.connection.host}`);
        return mongooseInstance;
      })
      .catch((error) => {
        // Reset cached promise so subsequent requests can retry (e.g. after cluster resumes)
        cached.promise = null;
        cached.conn = null;
        console.error(`Error connecting to MongoDB: ${error.message}`);
        throw error;
      });
  }

  cached.conn = await cached.promise;
  return cached.conn;
};

module.exports = connectDB;
