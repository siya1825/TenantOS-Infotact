
const { createTenantConnection } = require("../config/tenantDb");
const { findTenantBySubdomain } = require("./tenantService");

// Store tenant connections for reuse
const tenantConnections = new Map();

async function getTenantConnection(tenant) {
    if (!tenant || tenant.status !== "active") {
        throw new Error("Invalid or inactive tenant");
    }

    const databaseName = tenant.databaseName;

    if (
        typeof databaseName !== "string" ||
        !/^[a-zA-Z0-9_-]+$/.test(databaseName)
    ) {
        throw new Error("Invalid tenant database name");
    }

    // Check whether a connection already exists
    if (tenantConnections.has(databaseName)) {
        const existingConnection = await tenantConnections.get(databaseName);

        // Reuse only if connection is still open
        if (existingConnection.readyState === 1) {
            return existingConnection;
        }

        tenantConnections.delete(databaseName);
    }

    // Create and cache a new connection
    const connectionPromise = createTenantConnection(databaseName);

    tenantConnections.set(databaseName, connectionPromise);

    try {
        return await connectionPromise;
    } catch (error) {
        tenantConnections.delete(databaseName);
        throw error;
    }
}

// Find tenant and connect to its database
async function connectTenantBySubdomain(subdomain) {
    const tenant = await findTenantBySubdomain(subdomain);

    const connection = await getTenantConnection(tenant);

    return {
        tenant,
        connection
    };
}

module.exports = {
    getTenantConnection,
    connectTenantBySubdomain
};
