// Test database helpers for the integration tests.
// By default an in-memory MongoDB is started (mongodb-memory-server downloads
// a MongoDB binary the first time, so the first run needs internet and takes longer).
// To use your own MongoDB instead, set MONGO_TEST_URI, e.g.
//   MONGO_TEST_URI=mongodb://127.0.0.1:27017/interntrack_test npm test
// Never point MONGO_TEST_URI at a database you care about: the tests delete everything in it.
const mongoose = require('mongoose');

process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = process.env.JWT_SECRET || 'integration-test-secret';

let memoryServer;

async function connect() {
  let uri = process.env.MONGO_TEST_URI;
  if (!uri) {
    const { MongoMemoryServer } = require('mongodb-memory-server');
    memoryServer = await MongoMemoryServer.create();
    uri = memoryServer.getUri('interntrack_test');
  }
  await mongoose.connect(uri);
  // Make sure unique indexes (e.g. user email) exist before tests run.
  await Promise.all(Object.values(mongoose.models).map((model) => model.syncIndexes()));
}

async function clear() {
  const collections = Object.values(mongoose.connection.collections);
  await Promise.all(collections.map((collection) => collection.deleteMany({})));
}

async function close() {
  await mongoose.connection.dropDatabase();
  await mongoose.disconnect();
  if (memoryServer) await memoryServer.stop();
}

module.exports = { connect, clear, close };
