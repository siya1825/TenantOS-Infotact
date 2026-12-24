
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

    const tenantConnections = new Map();

    async function closeQuietly(connection) {
        if (connection && typeof connection.close === "function") {
            try {
                await connection.close();
            } catch (error) {
                // Ignore cleanup errors
            }
        }
    }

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

        const cachedPromise = tenantConnections.get(databaseName);

        if (cachedPromise) {
            try {
                const cachedConnection = await cachedPromise;

                if (cachedConnection && cachedConnection.readyState === 1) {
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

        const connectionPromise = Promise.resolve().then(() =>
            connectionFactory(databaseName)
        );

        tenantConnections.set(databaseName, connectionPromise);

        try {
            const connection = await connectionPromise;

            if (!connection || connection.readyState !== 1) {
                throw new Error("Tenant database connection is not ready");
            }

            return connection;

        } catch (error) {
            if (tenantConnections.get(databaseName) === connectionPromise) {
                tenantConnections.delete(databaseName);
            }

            throw error;
        }
    }

    async function connectTenantBySubdomain(subdomain) {
        const tenant = await tenantLookup(subdomain);
        const connection = await getTenantConnection(tenant);

        return { tenant, connection };
    }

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

const tenantConnectionManager = createTenantConnectionManager();

module.exports = {
    ...tenantConnectionManager,
    createTenantConnectionManager
};
