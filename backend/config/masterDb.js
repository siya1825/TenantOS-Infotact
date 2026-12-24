require("dotenv").config({
    path: require("path").resolve(__dirname, "../../.env")
});

const mongoose = require("mongoose");

const masterDbUri = process.env.MASTER_DB_URI?.trim();

let masterConnection;

if (
    !masterDbUri ||
    masterDbUri === "PASTE_YOUR_MONGODB_CONNECTION_STRING_HERE"
) {
    // Disconnected connection for database-independent tests
    masterConnection = mongoose.createConnection();
} else if (
    masterDbUri.startsWith("mongodb://") ||
    masterDbUri.startsWith("mongodb+srv://")
) {
    masterConnection = mongoose.createConnection(masterDbUri, {
        serverSelectionTimeoutMS: 10000
    });
} else {
    throw new Error("MASTER_DB_URI must be a valid MongoDB connection URI");
}

module.exports = masterConnection;
