const mongoose = require('mongoose');

let baseConnection = null;

async function connectCluster() {
  if (!baseConnection) {
    baseConnection = await mongoose.createConnection(process.env.MONGO_URI).asPromise();
  }
  return baseConnection;
}

// Central registry database (tenant lookup ke liye)
async function getMasterDb() {
  const conn = await connectCluster();
  return conn.useDb('master_db', { useCache: true });
}

// Isolated tenant database (single pool se dynamic routing)
async function getTenantDb(subdomain) {
  const masterDb = await getMasterDb();
  const tenant = await masterDb.collection('tenants').findOne({
    subdomain,
    status: 'Active'
  });

  if (!tenant) {
    throw new Error(`Active tenant not found for subdomain: ${subdomain}`);
  }

  const conn = await connectCluster();
  return conn.useDb(tenant.dbName, { useCache: true });
}

// GDPR "Right to Erasure" helper — sirf ek tenant ka database delete karega
async function deleteTenantDb(dbName) {
  if (!dbName || !dbName.startsWith('tenant_')) {
    throw new Error('Safety block: only tenant_ databases can be dropped');
  }
  const conn = await connectCluster();
  return conn.useDb(dbName).dropDatabase();
}

module.exports = { connectCluster, getMasterDb, getTenantDb, deleteTenantDb };
