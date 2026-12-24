
function createTenantConnectionManager(options = {}) {
    // Support both object-based and function-based injection
    const connectionFactory =
        typeof options === "function"
            ? options
            : options.connectionFactory ||
              ((databaseName) =>
                  require("../config/tenantDb").createTenantConnection(databaseName));

    const tenantLookup =
        typeof options === "object"
            ? options.tenantLookup ||
              ((subdomain) =>
                  require("./tenantService").findTenantBySubdomain(subdomain))
            : (subdomain) =>
                  require("./tenantService").findTenantBySubdomain(subdomain);

    // Store tenant connections for reuse
    const tenantConnections = new Map();

    // Safely close a connection
    async function closeQuietly(connection) {
        if (connection && typeof connection.close === "function") {
            try {
                await connection.close();
            } catch (error) {
                // Ignore cleanup errors
            }
        }
    }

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
        const cachedPromise = tenantConnections.get(databaseName);

        if (cachedPromise) {
            try {
                const cachedConnection = await cachedPromise;

                if (
                    cachedConnection &&
                    cachedConnection.readyState === 1
                ) {
                    return cachedConnection;
                }

                if (tenantConnections.get(databaseName) === cachedPromise) {
                    tenantConnections.delete(databaseName);
                }

                await closeQuietly(cachedConnection);

            } catch (error) {
                if (tenantConnections.get(databaseName) === cachedPromise) {
                    tenantConnections.delete(databaseName);
                }
            }
        }

        // Create and cache a new connection
        const connectionPromise = Promise.resolve().then(() =>
            connectionFactory(databaseName)
        );

        tenantConnections.set(databaseName, connectionPromise);

        try {
            const connection = await connectionPromise;

            if (!connection || connection.readyState !== 1) {
                throw new Error(
                    "Tenant database connection is not ready"
                );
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
                    await closeQuietly(connection);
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
