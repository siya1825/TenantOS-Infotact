
const { test } = require("node:test");
const assert = require("node:assert");
const jwt = require("jsonwebtoken");

process.env.JWT_SECRET = "test-secret";

const authMiddleware = require("../../middleware/authMiddleware");

function mockResponse() {
    return {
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
}

test("Should return 401 when token is missing", () => {
    const req = { headers: {} };
    const res = mockResponse();
    let nextCalled = false;

    authMiddleware(req, res, () => {
        nextCalled = true;
    });

    assert.strictEqual(res.statusCode, 401);
    assert.strictEqual(nextCalled, false);
});

test("Should return 401 for an invalid token", () => {
    const req = {
        headers: {
            authorization: "Bearer invalid-token"
        }
    };

    const res = mockResponse();

    authMiddleware(req, res, () => {});

    assert.strictEqual(res.statusCode, 401);
});

test("Should return 500 when tenant context is missing", () => {
    const token = jwt.sign(
        { userId: "user1", tenantId: "TENANT001" },
        process.env.JWT_SECRET
    );

    const req = {
        headers: {
            authorization: `Bearer ${token}`
        }
    };

    const res = mockResponse();

    authMiddleware(req, res, () => {});

    assert.strictEqual(res.statusCode, 500);
});

test("Should reject a token belonging to another tenant", () => {
    const token = jwt.sign(
        { userId: "user1", tenantId: "TENANT002" },
        process.env.JWT_SECRET
    );

    const req = {
        headers: {
            authorization: `Bearer ${token}`,
            tenant: "TENANT001"
        },
        tenant: {
            tenantId: "TENANT001"
        }
    };

    const res = mockResponse();

    authMiddleware(req, res, () => {});

    assert.strictEqual(res.statusCode, 403);
});

test("Should allow a valid authenticated user", () => {
    const token = jwt.sign(
        {
            userId: "user1",
            tenantId: "TENANT001",
            role: "viewer"
        },
        process.env.JWT_SECRET
    );

    const req = {
        headers: {
            authorization: `Bearer ${token}`
        },
        tenant: {
            tenantId: "TENANT001"
        }
    };

    const res = mockResponse();
    let nextCalled = false;

    authMiddleware(req, res, () => {
        nextCalled = true;
    });

    assert.strictEqual(nextCalled, true);
    assert.strictEqual(req.user.role, "viewer");
});
