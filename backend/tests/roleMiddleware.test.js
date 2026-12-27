
const test = require("node:test");
const assert = require("node:assert/strict");

const requirePermission = require("../../middleware/roleMiddleware");

const {
    permissions
} = require("../config/permissions");

// Helper to simulate Express middleware
function runMiddleware(role, permission) {
    const req = {
        user: role ? { role } : null
    };

    const res = {
        statusCode: 200,
        body: null,

        status(code) {
            this.statusCode = code;
            return this;
        },

        json(data) {
            this.body = data;
            return this;
        }
    };

    let nextCalled = false;

    requirePermission(permission)(req, res, () => {
        nextCalled = true;
    });

    return { res, nextCalled };
}

test("Admin should access all permissions", () => {
    for (const permission of Object.values(permissions)) {
        const { res, nextCalled } =
            runMiddleware("admin", permission);

        assert.equal(nextCalled, true);
        assert.equal(res.statusCode, 200);
    }
});

test("Manager should access project view, create and edit", () => {
    const allowedPermissions = [
        permissions.PROJECTS_VIEW,
        permissions.PROJECTS_CREATE,
        permissions.PROJECTS_EDIT
    ];

    for (const permission of allowedPermissions) {
        const { nextCalled } =
            runMiddleware("manager", permission);

        assert.equal(nextCalled, true);
    }
});

test("Manager should not delete projects", () => {
    const { res, nextCalled } =
        runMiddleware("manager", permissions.PROJECTS_DELETE);

    assert.equal(nextCalled, false);
    assert.equal(res.statusCode, 403);
});

test("Viewer should only view projects", () => {
    const { nextCalled } =
        runMiddleware("viewer", permissions.PROJECTS_VIEW);

    assert.equal(nextCalled, true);
});

test("Viewer should not create projects", () => {
    const { res, nextCalled } =
        runMiddleware("viewer", permissions.PROJECTS_CREATE);

    assert.equal(nextCalled, false);
    assert.equal(res.statusCode, 403);
});

test("Unauthenticated user should receive 401", () => {
    const { res, nextCalled } =
        runMiddleware(null, permissions.PROJECTS_VIEW);

    assert.equal(nextCalled, false);
    assert.equal(res.statusCode, 401);
});

test("Unknown role should receive 403", () => {
    const { res, nextCalled } =
        runMiddleware("unknown", permissions.PROJECTS_VIEW);

    assert.equal(nextCalled, false);
    assert.equal(res.statusCode, 403);
});
