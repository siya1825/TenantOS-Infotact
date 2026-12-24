
const { findTenantBySubdomain } = require("./tenantService");

/**
 * Creates a tenant connection manager.
 * Injectable connection factory helps test connection handling.
 */
function createTenantConnectionManager(
    connectionFactory = (databaseName) =>
        require("../config/tenantDb").createTenantConnection(databaseName)
) {
    const tenantConnections = new Map();

    async function closeQuietly(connection) {
        if (connection && typeof connection.close === "function") {
            try {
                await connection.close();
            } catch (error) {
                // Ignore errors while closing stale connections.
            }
        }
    }

    async function getTenantConnection(tenant) {
        if (!tenant || tenant.status !== "active") {
            throw new Error("Invalid or inactive tenant");
        }

        const databaseName = tenant.databaseName;

        if (!databaseName) {
            throw new Error("Tenant database name is missing");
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
                throw new Error(
                    `Tenant database connection is not ready: ${databaseName}`
                );
            }

            return connection;

        } catch (error) {
            if (tenantConnections.get(databaseName) === connectionPromise) {
                tenantConnections.delete(databaseName);
            }

            throw error;
        }
    }

    return { getTenantConnection };
}

const defaultConnectionManager = createTenantConnectionManager();

async function connectTenantBySubdomain(subdomain) {
    const tenant = await findTenantBySubdomain(subdomain);

    const connection =
        await defaultConnectionManager.getTenantConnection(tenant);

    return { tenant, connection };
}

module.exports = {
    getTenantConnection: defaultConnectionManager.getTenantConnection,
    connectTenantBySubdomain,
    createTenantConnectionManager
};
