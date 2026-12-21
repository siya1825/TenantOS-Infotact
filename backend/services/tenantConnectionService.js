
// Create a reusable tenant connection manager
function createTenantConnectionManager({
    connectionFactory = (databaseName) =>
        require("../config/tenantDb").createTenantConnection(databaseName),

    tenantLookup = (subdomain) =>
        require("./tenantService").findTenantBySubdomain(subdomain)
} = {}) {

    // Store tenant connections for reuse
    const tenantConnections = new Map();

    // Get an existing connection or create a new one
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
        const existingPromise = tenantConnections.get(databaseName);

        if (existingPromise) {
            try {
                const existingConnection = await existingPromise;

                // Reuse the connection if it is still connected
                if (existingConnection.readyState === 1) {
                    return existingConnection;
                }
            } catch (error) {
                // Remove failed connection from cache
            }

            if (tenantConnections.get(databaseName) === existingPromise) {
                tenantConnections.delete(databaseName);
            }
        }

        // Create and cache a new connection
        const connectionPromise = Promise.resolve().then(() =>
            connectionFactory(databaseName)
        );

        tenantConnections.set(databaseName, connectionPromise);

        try {
            const connection = await connectionPromise;

            if (connection.readyState !== 1) {
                throw new Error("Tenant database connection is not ready");
            }

            return connection;

        } catch (error) {
            // Remove failed connection from cache
            if (tenantConnections.get(databaseName) === connectionPromise) {
                tenantConnections.delete(databaseName);
            }

            throw error;
        }
    }

    // Find tenant and connect to its database
    async function connectTenantBySubdomain(subdomain) {
        const tenant = await tenantLookup(subdomain);
        const connection = await getTenantConnection(tenant);

        return {
            tenant,
            connection
        };
    }

    // Close all cached tenant connections
    async function closeTenantConnections() {
        const connections = [...tenantConnections.values()];

        tenantConnections.clear();

        await Promise.all(
            connections.map(async (connectionPromise) => {
                try {
                    const connection = await connectionPromise;

                    if (connection.readyState !== 0) {
                        await connection.close();
                    }
                } catch (error) {
                    // Ignore errors during cleanup
                }
            })
        );
    }

    return {
        getTenantConnection,
        connectTenantBySubdomain,
        closeTenantConnections
    };
}

// Create the application connection manager
const tenantConnectionManager = createTenantConnectionManager();

module.exports = {
    ...tenantConnectionManager,
    createTenantConnectionManager
};
