
const masterConnection = require("../config/masterDb");

async function testConnection() {
    try {
        await masterConnection.asPromise();

        console.log("MongoDB Atlas connected successfully!");
        console.log("Database:", masterConnection.name);
    } catch (error) {
        console.error("MongoDB connection failed:");
        console.error(error.message);
        process.exitCode = 1;
    } finally {
        await masterConnection.close();
    }
}

testConnection();
