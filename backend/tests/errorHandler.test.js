
const { test, before, after } = require("node:test");
const assert = require("node:assert/strict");
const http = require("node:http");
const jwt = require("jsonwebtoken");

const app = require("../../server");
const Tenant = require("../models/Tenant");

const {
    closeTenantConnections
} = require("../services/tenantConnectionService");

const masterConnection = require("../config/masterDb");

let server;
let port;
let authToken;

// Start temporary server and generate test JWT
before(async () => {
    server = app.listen(0, "127.0.0.1");

    await new Promise((resolve) => {
        server.once("listening", resolve);
    });

    port = server.address().port;

    // Fetch actual active tenant from Master DB
    const tenant = await Tenant.findOne({
        subdomain: "companya",
        status: "active"
    });

    assert.ok(tenant, "Active Company A tenant must exist");
    assert.ok(tenant.tenantId, "Tenant ID must exist");
    assert.ok(process.env.JWT_SECRET, "JWT_SECRET must be configured");

    // Generate valid test token
    authToken = jwt.sign(
        {
            userId: "error-handler-test-user",
            tenantId: tenant.tenantId,
            role: "user"
        },
        process.env.JWT_SECRET,
        {
            expiresIn: "5m"
        }
    );
});

// Helper to send requests with a custom tenant Host header
function sendRequest(path, method = "GET", body = undefined) {
    return new Promise((resolve, reject) => {
        const headers = {
            Host: `companya.localhost:${port}`,
            Authorization: `Bearer ${authToken}`
        };

        if (body !== undefined) {
            headers["Content-Type"] = "application/json";
        }

        const req = http.request({
            hostname: "127.0.0.1",
            port,
            path,
            method,
            headers
        }, (res) => {
            let responseBody = "";

            res.on("data", (chunk) => {
                responseBody += chunk;
            });

            res.on("end", () => {
                try {
                    resolve({
                        status: res.statusCode,
                        data: JSON.parse(responseBody)
                    });
                } catch (error) {
                    reject(error);
                }
            });
        });

        req.on("error", reject);

        if (body !== undefined) {
            req.write(body);
        }

        req.end();
    });
}

// Test 1: Malformed JSON
test("Malformed JSON returns 400 JSON response", async () => {
    const response = await sendRequest(
        "/api/projects",
        "POST",
        '{"name":"Broken Project",}'
    );

    assert.strictEqual(response.status, 400);
    assert.strictEqual(response.data.success, false);
    assert.strictEqual(
        response.data.message,
        "Invalid JSON request body"
    );
});

// Test 2: Empty project body
test("Empty project body returns 400", async () => {
    const response = await sendRequest(
        "/api/projects",
        "POST",
        "{}"
    );

    assert.strictEqual(response.status, 400);
    assert.strictEqual(
        response.data.message,
        "Project name is required"
    );
});

// Test 3: Server remains available after malformed JSON
test("Server remains available after malformed JSON", async () => {
    const response = await sendRequest("/");

    assert.strictEqual(response.status, 200);
    assert.strictEqual(response.data.success, true);
    assert.strictEqual(
        response.data.message,
        "TenantOS Backend is running"
    );
});

// Close server and database connections
after(async () => {
    if (server) {
        await new Promise((resolve, reject) => {
            server.closeAllConnections();

            server.close((error) => {
                if (error) reject(error);
                else resolve();
            });
        });
    }

    await closeTenantConnections();

    if (masterConnection.readyState !== 0) {
        await masterConnection.close();
    }
});
