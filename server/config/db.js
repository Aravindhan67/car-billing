import mongoose from 'mongoose';

let dbConnected = false;

export async function connectDB() {
  const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/car_care_vandavasi';
  try {
    await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 8000,
    });
    dbConnected = true;
    console.log(`[DB] Connected to MongoDB: ${uri}`);
    return true;
  } catch (err) {
    dbConnected = false;
    console.warn(`[DB] MongoDB unavailable (${err.message}). Running with local JSON persistence (server/data/store.json).`);
    return false;
  }
}

export function isMongoConnected() {
  return dbConnected && mongoose.connection.readyState === 1;
}
