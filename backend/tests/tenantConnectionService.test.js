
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

function fakeConnection(readyState = 1) {
    return {
        readyState,
        closeCalls: 0,
        async close() {
            this.closeCalls += 1;
            this.readyState = 0;
        }
    };
}

test("Reuse a connected tenant database connection", async () => {
    let createCalls = 0;
    const connection = fakeConnection();

    const manager = createTenantConnectionManager(async () => {
        createCalls += 1;
        return connection;
    });

    const first = await manager.getTenantConnection(activeTenant);
    const second = await manager.getTenantConnection(activeTenant);

    assert.equal(first, connection);
    assert.equal(second, connection);
    assert.equal(createCalls, 1);
});

test("Replace and close a stale disconnected connection", async () => {
    const staleConnection = fakeConnection();
    const replacementConnection = fakeConnection();
    let createCalls = 0;

    const manager = createTenantConnectionManager(async () => {
        createCalls += 1;
        return createCalls === 1
            ? staleConnection
            : replacementConnection;
    });

    await manager.getTenantConnection(activeTenant);
    staleConnection.readyState = 0;

    const replacement =
        await manager.getTenantConnection(activeTenant);

    assert.equal(replacement, replacementConnection);
    assert.equal(createCalls, 2);
    assert.equal(staleConnection.closeCalls, 1);
});

test("Share one connection creation between concurrent requests", async () => {
    let createCalls = 0;
    const connection = fakeConnection();

    const manager = createTenantConnectionManager(async () => {
        createCalls += 1;
        await new Promise((resolve) => setImmediate(resolve));
        return connection;
    });

    const [first, second] = await Promise.all([
        manager.getTenantConnection(activeTenant),
        manager.getTenantConnection(activeTenant)
    ]);

    assert.equal(first, connection);
    assert.equal(second, connection);
    assert.equal(createCalls, 1);
});

test("Reject inactive tenants without creating a connection", async () => {
    let createCalls = 0;

    const manager = createTenantConnectionManager(async () => {
        createCalls += 1;
        return fakeConnection();
    });

    await assert.rejects(
        manager.getTenantConnection({
            ...activeTenant,
            status: "inactive"
        }),
        /Invalid or inactive tenant/
    );

    assert.equal(createCalls, 0);
});

test("Do not cache a failed connection attempt", async () => {
    let createCalls = 0;
    const connection = fakeConnection();

    const manager = createTenantConnectionManager(async () => {
        createCalls += 1;

        if (createCalls === 1) {
            throw new Error("temporary connection failure");
        }

        return connection;
    });

    await assert.rejects(
        manager.getTenantConnection(activeTenant),
        /temporary connection failure/
    );

    const recovered =
        await manager.getTenantConnection(activeTenant);

    assert.equal(recovered, connection);
    assert.equal(createCalls, 2);
});
