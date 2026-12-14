
const mongoose = require("mongoose");

const masterDbUri = process.env.MASTER_DB_URI;

if (!masterDbUri) {
  throw new Error("MASTER_DB_URI is not configured");
}

const masterConnection = mongoose.createConnection(
  masterDbUri,
  {
    serverSelectionTimeoutMS: 5000
  }
);

module.exports = masterConnection;
