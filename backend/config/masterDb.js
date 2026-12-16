require("dotenv").config({
  path: require("path").resolve(__dirname, "../../.env")
});

const mongoose = require("mongoose");

const masterDbUri = process.env.MASTER_DB_URI;

if (!masterDbUri) {
  throw new Error("MASTER_DB_URI is not configured");
}

const masterConnection = mongoose.createConnection(masterDbUri, {
  serverSelectionTimeoutMS: 10000
});

module.exports = masterConnection;