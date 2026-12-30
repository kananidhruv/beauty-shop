/**
 * Local development helper: launches an in-memory MongoDB instance, seeds sample
 * beauty products and starts the API without requiring a local mongod installation.
 * For production, set MONGO_URI in .env to your MongoDB Atlas / server instance.
 */
import { MongoMemoryServer } from 'mongodb-memory-server';
import { connectDB } from '../config/db.js';
import { seedDatabase } from '../seeders/seed.js';

const mongod = await MongoMemoryServer.create({ instance: { dbName: 'beauty-bliss' } });
process.env.MONGO_URI = mongod.getUri('beauty-bliss');
console.log(`In-memory MongoDB started at ${process.env.MONGO_URI}`);

await connectDB();
// In-memory data is ephemeral dev data, so always start from a clean seeded state.
await seedDatabase({ force: true });

const { default: app } = await import('../app.js');
const { env } = await import('../config/env.js');
const server = app.listen(env.port, () => {
  console.log(`Glowora API (in-memory mode) running on http://localhost:${env.port}`);
});

const shutdown = async () => {
  server.close();
  await mongod.stop();
  process.exit(0);
};
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
