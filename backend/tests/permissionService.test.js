
const { test } = require("node:test");
const assert = require("node:assert/strict");

const {
    createPermission,
    getAllPermissions,
    updatePermission,
    deletePermission
} = require("../services/permissionService");

function createMockTenant() {
    const state = {
        permissions: [],
        roles: [],
        nextId: 1
    };

    const Permission = {
        async findOne(query) {
            return state.permissions.find(permission => {
                if (query.permissionName !== undefined) {
                    return permission.permissionName === query.permissionName;
                }

                return false;
            }) || null;
        },

        async find(query = {}) {
            if (query._id?.$in) {
                return state.permissions.filter(permission =>
                    query._id.$in.map(String).includes(String(permission._id))
                );
            }

            return state.permissions;
        },

        findById(id) {
            return Promise.resolve(
                state.permissions.find(
                    permission => String(permission._id) === String(id)
                ) || null
            );
        },

        async create(data) {
            const permission = {
                ...data,
                _id: String(state.nextId++),

                async save() {
                    return this;
                },

                async deleteOne() {
                    state.permissions = state.permissions.filter(
                        item => String(item._id) !== String(this._id)
                    );
                }
            };

            state.permissions.push(permission);
            return permission;
        }
    };

    Permission.find = (query = {}) => {
        if (query._id?.$in) {
            return Promise.resolve(
                state.permissions.filter(permission =>
                    query._id.$in.map(String).includes(String(permission._id))
                )
            );
        }

        return {
            sort: async () => state.permissions
        };
    };

    const Role = {
        async findOne(query) {
            return state.roles.find(role =>
                role.permissions.some(
                    id => String(id) === String(query.permissions)
                )
            ) || null;
        }
    };

    return {
        readyState: 1,
        models: {
            Permission,
            Role
        },
        state
    };
}

test("Create a permission in a tenant database", async () => {
    const tenant = createMockTenant();

    const permission = await createPermission(tenant, {
        permissionName: "projects:create",
        resource: "projects",
        action: "create"
    });

    assert.equal(permission.permissionName, "projects:create");
    assert.equal(permission.resource, "projects");
    assert.equal(permission.action, "create");
    assert.equal(tenant.state.permissions.length, 1);
});

test("Reject duplicate permissions", async () => {
    const tenant = createMockTenant();

    await createPermission(tenant, {
        permissionName: "projects:read",
        resource: "projects",
        action: "read"
    });

    await assert.rejects(
        createPermission(tenant, {
            permissionName: "projects:read",
            resource: "projects",
            action: "read"
        }),
        /Permission already exists/
    );
});

test("Reject an invalid permission action", async () => {
    const tenant = createMockTenant();

    await assert.rejects(
        createPermission(tenant, {
            permissionName: "projects:execute",
            resource: "projects",
            action: "execute"
        }),
        /Invalid permission action/
    );
});

test("Reject creation without an active tenant connection", async () => {
    await assert.rejects(
        createPermission(null, {
            permissionName: "projects:read",
            resource: "projects",
            action: "read"
        }),
        /Active tenant database connection is required/
    );
});

test("Retrieve permissions belonging to a tenant", async () => {
    const tenant = createMockTenant();

    await createPermission(tenant, {
        permissionName: "projects:read",
        resource: "projects",
        action: "read"
    });

    const permissions = await getAllPermissions(tenant);

    assert.equal(permissions.length, 1);
    assert.equal(permissions[0].permissionName, "projects:read");
});

test("Update an existing permission", async () => {
    const tenant = createMockTenant();

    const permission = await createPermission(tenant, {
        permissionName: "projects:read",
        resource: "projects",
        action: "read"
    });

    const updated = await updatePermission(
        tenant,
        permission._id,
        { description: "View project details" }
    );

    assert.equal(updated.description, "View project details");
});

test("Delete a permission not assigned to a role", async () => {
    const tenant = createMockTenant();

    const permission = await createPermission(tenant, {
        permissionName: "projects:delete",
        resource: "projects",
        action: "delete"
    });

    const result = await deletePermission(tenant, permission._id);

    assert.equal(result.message, "Permission deleted successfully");
    assert.equal(tenant.state.permissions.length, 0);
});

test("Keep permissions isolated between tenant databases", async () => {
    const tenantA = createMockTenant();
    const tenantB = createMockTenant();

    await createPermission(tenantA, {
        permissionName: "projects:create",
        resource: "projects",
        action: "create"
    });

    const tenantAPermissions = await getAllPermissions(tenantA);
    const tenantBPermissions = await getAllPermissions(tenantB);

    assert.equal(tenantAPermissions.length, 1);
    assert.equal(tenantBPermissions.length, 0);
});
