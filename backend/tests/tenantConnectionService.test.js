
const { test } = require("node:test");
const assert = require("node:assert/strict");

const {
    createTenantConnectionManager
} = require("../services/tenantConnectionService");

const activeTenant = {
    subdomain: "companya",
    databaseName: "tenant_companyA",
    status: "active"
};

function createFakeConnection(databaseName) {
    return {
        name: databaseName,
        readyState: 1,
        closeCalls: 0,

        async close() {
            this.closeCalls++;
            this.readyState = 0;
        }
    };
}

// Test 1: Same tenant should reuse its connection
test("Same tenant should reuse its connection", async (t) => {
    let connectionCount = 0;

    const manager = createTenantConnectionManager({
        connectionFactory: async (databaseName) => {
            connectionCount++;
            return createFakeConnection(databaseName);
        }
    });

    t.after(() => manager.closeTenantConnections());

    const first = await manager.getTenantConnection(activeTenant);
    const second = await manager.getTenantConnection(activeTenant);

    assert.equal(first, second);
    assert.equal(connectionCount, 1);
});

// Test 2: Concurrent requests should share one connection
test("Concurrent requests should share one connection", async (t) => {
    let connectionCount = 0;

    const manager = createTenantConnectionManager({
        connectionFactory: async (databaseName) => {
            connectionCount++;

            await new Promise((resolve) => setTimeout(resolve, 50));

            return createFakeConnection(databaseName);
        }
    });

    t.after(() => manager.closeTenantConnections());

    const results = await Promise.all([
        manager.getTenantConnection(activeTenant),
        manager.getTenantConnection(activeTenant),
        manager.getTenantConnection(activeTenant)
    ]);

    assert.equal(connectionCount, 1);
    assert.equal(results[0], results[1]);
    assert.equal(results[1], results[2]);
});

// Test 3: Different tenants should get separate connections
test("Different tenants should get separate connections", async (t) => {
    let connectionCount = 0;

    const manager = createTenantConnectionManager({
        connectionFactory: async (databaseName) => {
            connectionCount++;
            return createFakeConnection(databaseName);
        }
    });

    t.after(() => manager.closeTenantConnections());

    const companyA = {
        subdomain: "companya",
        databaseName: "tenant_companyA",
        status: "active"
    };

    const companyB = {
        subdomain: "companyb",
        databaseName: "tenant_companyB",
        status: "active"
    };

    const connectionA = await manager.getTenantConnection(companyA);
    const connectionB = await manager.getTenantConnection(companyB);

    assert.notEqual(connectionA, connectionB);
    assert.equal(connectionA.name, "tenant_companyA");
    assert.equal(connectionB.name, "tenant_companyB");
    assert.equal(connectionCount, 2);
});

// Test 4: Inactive tenants should not get a connection
test("Inactive tenants should not get a connection", async (t) => {
    let connectionCount = 0;

    const manager = createTenantConnectionManager({
        connectionFactory: async (databaseName) => {
            connectionCount++;
            return createFakeConnection(databaseName);
        }
    });

    t.after(() => manager.closeTenantConnections());

    const inactiveTenant = {
        ...activeTenant,
        status: "inactive"
    };

    await assert.rejects(
        () => manager.getTenantConnection(inactiveTenant),
        { message: "Invalid or inactive tenant" }
    );

    assert.equal(connectionCount, 0);
});

// Test 5: Failed connection should be removed so it can retry
test("Failed connection should be removed so it can retry", async (t) => {
    let connectionCount = 0;

    const manager = createTenantConnectionManager({
        connectionFactory: async (databaseName) => {
            connectionCount++;

            if (connectionCount === 1) {
                throw new Error("Connection failed");
            }

            return createFakeConnection(databaseName);
        }
    });

    t.after(() => manager.closeTenantConnections());

    await assert.rejects(
        () => manager.getTenantConnection(activeTenant),
        { message: "Connection failed" }
    );

    const connection = await manager.getTenantConnection(activeTenant);

    assert.equal(connection.readyState, 1);
    assert.equal(connectionCount, 2);
});

// Test 6: Stale connection should be closed and replaced
test("Stale disconnected connection should be replaced", async (t) => {
    let connectionCount = 0;

    const staleConnection = createFakeConnection("tenant_companyA");
    const replacementConnection = createFakeConnection("tenant_companyA");

    const manager = createTenantConnectionManager({
        connectionFactory: async () => {
            connectionCount++;

            return connectionCount === 1
                ? staleConnection
                : replacementConnection;
        }
    });

    t.after(() => manager.closeTenantConnections());

    await manager.getTenantConnection(activeTenant);

    // Simulate a disconnected connection
    staleConnection.readyState = 0;

    const replacement = await manager.getTenantConnection(activeTenant);

    assert.equal(replacement, replacementConnection);
    assert.equal(connectionCount, 2);
    assert.equal(staleConnection.closeCalls, 1);
});
