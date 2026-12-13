
const { test } = require("node:test");
const assert = require("node:assert");

const tenantMiddleware = require("../middleware/tenantMiddleware");

// Helper function to test middleware
function runMiddleware(hostname) {
    const req = { hostname };

    const res = {
        statusCode: 200,
        responseData: null,

        status(code) {
            this.statusCode = code;
            return this;
        },

        json(data) {
            this.responseData = data;
            return this;
        }
    };

    let nextCalled = false;

    tenantMiddleware(req, res, () => {
        nextCalled = true;
    });

    return { req, res, nextCalled };
}

// Test 1: Valid company A
test("Should identify company-a", () => {
    const { req, nextCalled } = runMiddleware("company-a.localhost");

    assert.strictEqual(req.tenantId, "company-a");
    assert.strictEqual(nextCalled, true);
});

// Test 2: Valid company B
test("Should identify company-b", () => {
    const { req, nextCalled } = runMiddleware("company-b.tenantos.com");

    assert.strictEqual(req.tenantId, "company-b");
    assert.strictEqual(nextCalled, true);
});

// Test 3: Reject reserved tenant
test("Should reject admin subdomain", () => {
    const { res, nextCalled } = runMiddleware("admin.localhost");

    assert.strictEqual(res.statusCode, 400);
    assert.strictEqual(nextCalled, false);
});

// Test 4: Reject invalid domain
test("Should reject an invalid domain", () => {
    const { res, nextCalled } = runMiddleware("example.com");

    assert.strictEqual(res.statusCode, 400);
    assert.strictEqual(nextCalled, false);
});

// Test 5: Reject special characters
test("Should reject special characters in tenant ID", () => {
    const { res, nextCalled } = runMiddleware("company_a.localhost");

    assert.strictEqual(res.statusCode, 400);
    assert.strictEqual(nextCalled, false);
});

// Test 6: Reject short tenant ID
test("Should reject a tenant ID shorter than 2 characters", () => {
    const { res, nextCalled } = runMiddleware("a.localhost");

    assert.strictEqual(res.statusCode, 400);
    assert.strictEqual(nextCalled, false);
});

// Test 7: Reject nested subdomain
test("Should reject nested subdomains", () => {
    const { res, nextCalled } = runMiddleware("team.company-a.localhost");

    assert.strictEqual(res.statusCode, 400);
    assert.strictEqual(nextCalled, false);
});

// Test 8: Reject tenant ID with hyphen at the beginning
test("Should reject tenant ID starting with a hyphen", () => {
    const { res, nextCalled } = runMiddleware("-company.localhost");

    assert.strictEqual(res.statusCode, 400);
    assert.strictEqual(nextCalled, false);
});
