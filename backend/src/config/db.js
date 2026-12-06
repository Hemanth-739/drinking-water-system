import mongoose from 'mongoose';

/**
 * Connects to MongoDB using MONGO_URI from environment variables.
 */
export async function connectDB() {
  const uri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/drinking_water_quality';
  const conn = await mongoose.connect(uri);
  console.log(`MongoDB connected: ${conn.connection.host}/${conn.connection.name}`);
  return conn;
}
