
const { createTenantConnection } = require("../config/tenantDb");
const { findTenantBySubdomain } = require("./tenantService");

// Store tenant connections so they can be reused
const tenantConnections = new Map();

// Get or create a tenant database connection
async function getTenantConnection(tenant) {

    if (!tenant || tenant.status !== "active") {
        throw new Error("Invalid or inactive tenant");
    }

    const databaseName = tenant.databaseName;

    if (!databaseName) {
        throw new Error("Tenant database name is missing");
    }

    // Reuse an existing connection
    if (tenantConnections.has(databaseName)) {
        return tenantConnections.get(databaseName);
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

// Find tenant using subdomain and connect to its database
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
