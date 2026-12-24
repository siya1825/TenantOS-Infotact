
const mongoose = require("mongoose");
const path = require("path");

// Load environment variables from the project root
require("dotenv").config({
    path: path.resolve(__dirname, "../../.env")
});

const masterDbUri = process.env.MASTER_DB_URI;

// Create a connection for a particular tenant database
async function createTenantConnection(databaseName) {

    if (!masterDbUri) {
        throw new Error("MASTER_DB_URI is not configured");
    }

    if (
        typeof databaseName !== "string" ||
        !/^[a-zA-Z0-9_-]+$/.test(databaseName)
    ) {
        throw new Error("Invalid tenant database name");
    }

    const connection = mongoose.createConnection(masterDbUri, {
        dbName: databaseName,
        serverSelectionTimeoutMS: 10000,
        maxPoolSize: 10
    });

    try {
        await connection.asPromise();

        console.log(`Connected to tenant database: ${databaseName}`);

        return connection;

    } catch (error) {
        await connection.close().catch(() => {});
        throw error;
    }
}

module.exports = { createTenantConnection };
