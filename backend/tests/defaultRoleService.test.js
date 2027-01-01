const { test } = require("node:test");
const assert = require("node:assert/strict");

const {
    initializeDefaultRoles,
    defaultRoles
} = require("../services/defaultRoleService");

function createMockTenant() {
    const permissions = [];
    const roles = [];

    const Permission = {
        findOne: async ({ permissionName }) =>
            permissions.find(
                p => p.permissionName === permissionName
            ) || null,

        create: async (data) => {
            const permission = {
                ...data,
                _id: `p${permissions.length + 1}`
            };

            permissions.push(permission);
            return permission;
        }
    };

    const Role = {
        findOne: async ({ roleName, isDefault }) =>
            roles.find(
                r => r.roleName === roleName &&
                     r.isDefault === isDefault
            ) || null,

        create: async (data) => {
            const role = {
                ...data,
                _id: `r${roles.length + 1}`
            };

            roles.push(role);
            return role;
        }
    };

    const connection = {
        readyState: 1,
        models: { Role, Permission }
    };

    return { connection, roles, permissions };
}

test("Create Admin, Manager and Viewer default roles", async () => {
    const { connection, roles } = createMockTenant();

    const result = await initializeDefaultRoles(connection);

    assert.equal(result.length, 3);
    assert.equal(roles.length, 3);

    assert.deepEqual(
        roles.map(role => role.roleName).sort(),
        ["Admin", "Manager", "Viewer"]
    );

    assert.ok(roles.every(role => role.isDefault === true));
});

test("Create all required default permissions", async () => {
    const { connection, permissions } = createMockTenant();

    await initializeDefaultRoles(connection);

    const expectedPermissions = new Set(
        Object.values(defaultRoles).flat()
    );

    assert.equal(
        permissions.length,
        expectedPermissions.size
    );
});

test("Do not create duplicate default roles on repeated initialization", async () => {
    const { connection, roles, permissions } = createMockTenant();

    await initializeDefaultRoles(connection);
    await initializeDefaultRoles(connection);

    assert.equal(roles.length, 3);
    assert.equal(
        permissions.length,
        new Set(Object.values(defaultRoles).flat()).size
    );
});

test("Reject initialization without an active tenant connection", async () => {
    await assert.rejects(
        initializeDefaultRoles({
            readyState: 0,
            models: {}
        }),
        /Active tenant database connection is required/
    );
});

test("Keep default roles isolated between tenant databases", async () => {
    const tenantA = createMockTenant();
    const tenantB = createMockTenant();

    await initializeDefaultRoles(tenantA.connection);
    await initializeDefaultRoles(tenantB.connection);

    assert.equal(tenantA.roles.length, 3);
    assert.equal(tenantB.roles.length, 3);

    assert.notEqual(
        tenantA.roles[0],
        tenantB.roles[0]
    );

    assert.notEqual(
        tenantA.permissions[0],
        tenantB.permissions[0]
    );
});