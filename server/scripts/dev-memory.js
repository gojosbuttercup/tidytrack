import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { app } from '../src/app.js';
import { connectDatabase } from '../src/config/db.js';

const port = Number(process.env.PORT) || 5000;
const mongoServer = await MongoMemoryServer.create({ instance: { dbName: 'tidytrack-dev' } });
const mongoUri = mongoServer.getUri();

await connectDatabase(mongoUri);
const httpServer = app.listen(port, () => {
  console.log(`TidyTrack API connected to ephemeral MongoDB on http://localhost:${port}`);
});

async function shutdown() {
  httpServer.close();
  await mongoose.disconnect();
  await mongoServer.stop();
  process.exit(0);
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
