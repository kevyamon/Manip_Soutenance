import mongoose from 'mongoose';

const globalCache = globalThis.__unercoMongoCache || { conn: null, promise: null };
globalThis.__unercoMongoCache = globalCache;

/**
 * Connexion MongoDB Atlas avec mise en cache globale pour les fonctions Serverless Vercel.
 * Évite d'ouvrir une nouvelle connexion à chaque requête.
 */
export async function connectToDatabase() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    const error = new Error('Variable d’environnement MONGODB_URI manquante.');
    error.statusCode = 503;
    throw error;
  }

  if (globalCache.conn && mongoose.connection.readyState === 1) {
    return globalCache.conn;
  }

  if (!globalCache.promise) {
    globalCache.promise = mongoose
      .connect(uri, {
        dbName: process.env.MONGODB_DB_NAME || 'unerco_lab',
        bufferCommands: false,
        maxPoolSize: 5,
      })
      .then((instance) => instance);
  }

  try {
    globalCache.conn = await globalCache.promise;
    return globalCache.conn;
  } catch (err) {
    globalCache.promise = null;
    throw err;
  }
}
