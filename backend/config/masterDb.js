
require("dotenv").config({
  path: require("path").resolve(__dirname, "../../.env")
});

const dns = require("dns");
const mongoose = require("mongoose");

// Use Google DNS to resolve MongoDB Atlas SRV records
dns.setServers(["8.8.8.8", "8.8.4.4"]);

const masterDbUri = process.env.MASTER_DB_URI;

if (!masterDbUri) {
  throw new Error("MASTER_DB_URI is not configured");
}

const masterConnection = mongoose.createConnection(masterDbUri, {
  serverSelectionTimeoutMS: 10000
});

masterConnection.on("connected", () => {
  console.log("Master MongoDB connected successfully");
});

masterConnection.on("error", (error) => {
  console.error("Master MongoDB connection error:", error.message);
});

module.exports = masterConnection;
