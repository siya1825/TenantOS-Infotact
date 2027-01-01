
const { test } = require("node:test");
const assert = require("node:assert/strict");

const {
    createCustomRole,
    getAllRoles,
    updateCustomRole,
    deleteCustomRole
} = require("../services/roleService");

function createMockTenant() {
    const state = {
        roles: [],
        permissions: [
            { _id: "p1", permissionName: "users:read" },
            { _id: "p2", permissionName: "users:create" }
        ],
        nextId: 1
    };

    const Role = {
        async findOne(query) {
            return state.roles.find(role => {
                if (
                    query.roleName !== undefined &&
                    role.roleName !== query.roleName
                ) {
                    return false;
                }

                if (
                    query.isDefault !== undefined &&
                    role.isDefault !== query.isDefault
                ) {
                    return false;
                }

                if (
                    query._id?.$ne &&
                    String(role._id) === String(query._id.$ne)
                ) {
                    return false;
                }

                return true;
            }) || null;
        },

        async create(data) {
            const role = {
                ...data,
                _id: String(state.nextId++),

                async save() {
                    return this;
                },

                async deleteOne() {
                    state.roles = state.roles.filter(
                        item => String(item._id) !== String(this._id)
                    );
                }
            };

            state.roles.push(role);
            return role;
        },

        async findById(id) {
            return state.roles.find(
                role => String(role._id) === String(id)
            ) || null;
        },

        find() {
            return {
                populate: async () => state.roles
            };
        }
    };

    const Permission = {
        async find(query) {
            const ids = query._id.$in.map(String);

            return state.permissions.filter(permission =>
                ids.includes(String(permission._id))
            );
        }
    };

    return {
        readyState: 1,
        models: { Role, Permission },
        state
    };
}

test("Create a custom role with valid permissions", async () => {
    const tenant = createMockTenant();

    const role = await createCustomRole(tenant, {
        roleName: "Project Manager",
        description: "Manages projects",
        permissions: ["p1", "p2"]
    });

    assert.equal(role.roleName, "Project Manager");
    assert.equal(role.isDefault, false);
    assert.equal(role.permissions.length, 2);
});

test("Reject a duplicate role name", async () => {
    const tenant = createMockTenant();

    await createCustomRole(tenant, {
        roleName: "Editor",
        permissions: ["p1"]
    });

    await assert.rejects(
        createCustomRole(tenant, {
            roleName: "Editor",
            permissions: ["p1"]
        }),
        /Role already exists/
    );
});

test("Reject invalid permission IDs", async () => {
    const tenant = createMockTenant();

    await assert.rejects(
        createCustomRole(tenant, {
            roleName: "Editor",
            permissions: ["unknown"]
        }),
        /One or more permissions are invalid/
    );
});

test("Reject role creation without an active tenant connection", async () => {
    await assert.rejects(
        createCustomRole(null, {
            roleName: "Editor",
            permissions: []
        }),
        /Active tenant database connection is required/
    );
});

test("Retrieve roles belonging to the tenant", async () => {
    const tenant = createMockTenant();

    await createCustomRole(tenant, {
        roleName: "Editor",
        permissions: ["p1"]
    });

    const roles = await getAllRoles(tenant);

    assert.equal(roles.length, 1);
    assert.equal(roles[0].roleName, "Editor");
});

test("Update a custom role", async () => {
    const tenant = createMockTenant();

    const role = await createCustomRole(tenant, {
        roleName: "Editor",
        permissions: ["p1"]
    });

    const updated = await updateCustomRole(
        tenant,
        role._id,
        { roleName: "Senior Editor" }
    );

    assert.equal(updated.roleName, "Senior Editor");
});

test("Delete a custom role", async () => {
    const tenant = createMockTenant();

    const role = await createCustomRole(tenant, {
        roleName: "Temporary",
        permissions: ["p1"]
    });

    const result = await deleteCustomRole(tenant, role._id);

    assert.equal(result.message, "Custom role deleted successfully");
    assert.equal(tenant.state.roles.length, 0);
});

test("Prevent modification of default roles", async () => {
    const tenant = createMockTenant();

    tenant.state.roles.push({
        _id: "default1",
        roleName: "Admin",
        isDefault: true,
        permissions: []
    });

    await assert.rejects(
        updateCustomRole(tenant, "default1", {
            roleName: "Changed Admin"
        }),
        /Default roles cannot be modified/
    );
});

test("Prevent deletion of default roles", async () => {
    const tenant = createMockTenant();

    tenant.state.roles.push({
        _id: "default1",
        roleName: "Admin",
        isDefault: true,
        permissions: []
    });

    await assert.rejects(
        deleteCustomRole(tenant, "default1"),
        /Default roles cannot be deleted/
    );
});

test("Keep roles isolated between tenant databases", async () => {
    const tenantA = createMockTenant();
    const tenantB = createMockTenant();

    await createCustomRole(tenantA, {
        roleName: "Tenant A Editor",
        permissions: ["p1"]
    });

    const rolesA = await getAllRoles(tenantA);
    const rolesB = await getAllRoles(tenantB);

    assert.equal(rolesA.length, 1);
    assert.equal(rolesB.length, 0);
});
