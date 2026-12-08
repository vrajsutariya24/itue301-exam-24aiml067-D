import mongoose from 'mongoose';

export async function connectDB() {
  const mongoUri = process.env.MONGO_URI;

  if (!mongoUri) {
    throw new Error('MONGO_URI is not defined in environment variables.');
  }

  try {
    const conn = await mongoose.connect(mongoUri, {
      dbName: 'medislot',
      serverSelectionTimeoutMS: 10000,
    });

    console.log(`MongoDB connected: ${conn.connection.host} (database: ${conn.connection.name})`);
  } catch (error) {
    if (error.message && error.message.includes('tlsv1 alert internal error')) {
      console.error(
        'MongoDB Atlas TLS handshake failed (SSL alert 80). Check Atlas Network Access (IP whitelist), local DNS (e.g. 8.8.8.8), or firewall/antivirus SSL inspection on port 27017.'
      );
    }
    throw error;
  }
}
