
const test = require("node:test");
const assert = require("node:assert/strict");
const http = require("node:http");

const app = require("../../server");

const {
    closeTenantConnections
} = require("../services/tenantConnectionService");

const masterConnection = require("../config/masterDb");

let server;
let port;

const testEmail = `authtest${Date.now()}@example.com`;
const testPassword = "TestPass123";

test.before(async () => {
    server = app.listen(0, "127.0.0.1");

    await new Promise((resolve) => {
        server.once("listening", resolve);
    });

    port = server.address().port;
});

// Send requests to authentication API
function sendRequest(path, body) {
    return new Promise((resolve, reject) => {
        const requestBody = JSON.stringify(body);

        const request = http.request({
            hostname: "127.0.0.1",
            port,
            path: `/api/auth${path}`,
            method: "POST",
            headers: {
                Host: `companya.localhost:${port}`,
                "Content-Type": "application/json",
                "Content-Length": Buffer.byteLength(requestBody)
            }
        }, (response) => {
            let responseBody = "";

            response.on("data", (chunk) => {
                responseBody += chunk;
            });

            response.on("end", () => {
                try {
                    resolve({
                        status: response.statusCode,
                        data: JSON.parse(responseBody)
                    });
                } catch (error) {
                    reject(error);
                }
            });
        });

        request.on("error", reject);
        request.write(requestBody);
        request.end();
    });
}

// Test missing registration fields
test("Registration without required fields should return 400", async () => {
    const response = await sendRequest("/register", {
        name: "",
        email: "",
        password: ""
    });

    assert.equal(response.status, 400);
    assert.equal(response.data.success, false);
});

// Test short password
test("Registration with short password should return 400", async () => {
    const response = await sendRequest("/register", {
        name: "Auth Test",
        email: testEmail,
        password: "123"
    });

    assert.equal(response.status, 400);
    assert.equal(
        response.data.message,
        "Password must be at least 8 characters long"
    );
});

// Test successful registration
test("Valid registration should return 201", async () => {
    const response = await sendRequest("/register", {
        name: "Auth Test",
        email: testEmail,
        password: testPassword
    });

    assert.equal(response.status, 201);
    assert.equal(response.data.success, true);
    assert.equal(response.data.user.role, "viewer");
    assert.ok(response.data.token);
});

// Test duplicate email
test("Duplicate email registration should return 409", async () => {
    const response = await sendRequest("/register", {
        name: "Auth Test",
        email: testEmail,
        password: testPassword
    });

    assert.equal(response.status, 409);
    assert.equal(response.data.success, false);
});

// Test successful login
test("Valid login should return 200", async () => {
    const response = await sendRequest("/login", {
        email: testEmail,
        password: testPassword
    });

    assert.equal(response.status, 200);
    assert.equal(response.data.success, true);
    assert.ok(response.data.token);
});

// Test incorrect password
test("Login with incorrect password should return 401", async () => {
    const response = await sendRequest("/login", {
        email: testEmail,
        password: "WrongPassword123"
    });

    assert.equal(response.status, 401);
    assert.equal(response.data.success, false);
});

// Close server and database connections
test.after(async () => {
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
