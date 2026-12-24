
const test = require("node:test");
const assert = require("node:assert/strict");

const {
    createTenantConnectionManager
} = require("../services/tenantConnectionService");

function createFakeConnection(databaseName) {
    return {
        name: databaseName,
        readyState: 1,

        async close() {
            this.readyState = 0;
        }
    };
}

test("Same tenant should reuse its connection", async (t) => {
    let connectionCount = 0;

    const manager = createTenantConnectionManager({
        connectionFactory: async (databaseName) => {
            connectionCount++;
            return createFakeConnection(databaseName);
        }
    });

    t.after(() => manager.closeTenantConnections());

    const tenant = {
        subdomain: "companya",
        databaseName: "tenant_companyA",
        status: "active"
    };

    const first = await manager.getTenantConnection(tenant);
    const second = await manager.getTenantConnection(tenant);

    assert.equal(first, second);
    assert.equal(connectionCount, 1);
});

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

    const tenant = {
        subdomain: "companya",
        databaseName: "tenant_companyA",
        status: "active"
    };

    const results = await Promise.all([
        manager.getTenantConnection(tenant),
        manager.getTenantConnection(tenant),
        manager.getTenantConnection(tenant)
    ]);

    assert.equal(connectionCount, 1);
    assert.equal(results[0], results[1]);
    assert.equal(results[1], results[2]);
});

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
        subdomain: "companyb",
        databaseName: "tenant_companyB",
        status: "inactive"
    };

    await assert.rejects(
        () => manager.getTenantConnection(inactiveTenant),
        { message: "Invalid or inactive tenant" }
    );

    assert.equal(connectionCount, 0);
});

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

    const tenant = {
        subdomain: "companya",
        databaseName: "tenant_companyA",
        status: "active"
    };

    await assert.rejects(
        () => manager.getTenantConnection(tenant),
        { message: "Connection failed" }
    );

    const connection = await manager.getTenantConnection(tenant);

    assert.equal(connection.readyState, 1);
    assert.equal(connectionCount, 2);
});
