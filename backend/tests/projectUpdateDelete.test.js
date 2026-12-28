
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

test.before(async () => {
    server = app.listen(0, "127.0.0.1");

    await new Promise((resolve) => {
        server.once("listening", resolve);
    });

    port = server.address().port;
});

// Send HTTP requests to the project API
function sendRequest(method, path, body) {
    return new Promise((resolve, reject) => {
        const headers = {
            Host: `companya.localhost:${port}`,
            "Content-Type": "application/json"
        };

        const request = http.request({
            hostname: "127.0.0.1",
            port,
            path,
            method,
            headers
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

        if (body !== undefined) {
            request.write(body);
        }

        request.end();
    });
}

// PUT validation tests

test("Empty update body should return 400", async () => {
    const response = await sendRequest(
        "PUT",
        "/api/projects/123",
        JSON.stringify({})
    );

    assert.equal(response.status, 400);
    assert.equal(
        response.data.message,
        "At least one field is required for update"
    );
});

test("Invalid project name should return 400", async () => {
    const response = await sendRequest(
        "PUT",
        "/api/projects/123",
        JSON.stringify({ name: "   " })
    );

    assert.equal(response.status, 400);
    assert.equal(
        response.data.message,
        "Project name must be a non-empty string"
    );
});

test("Invalid project description should return 400", async () => {
    const response = await sendRequest(
        "PUT",
        "/api/projects/123",
        JSON.stringify({ description: 123 })
    );

    assert.equal(response.status, 400);
    assert.equal(
        response.data.message,
        "Project description must be a string"
    );
});

test("Invalid project status should return 400", async () => {
    const response = await sendRequest(
        "PUT",
        "/api/projects/123",
        JSON.stringify({ status: "pending" })
    );

    assert.equal(response.status, 400);
    assert.equal(
        response.data.message,
        "Project status must be active or completed"
    );
});

test("Unsupported update fields should return 400", async () => {
    const response = await sendRequest(
        "PUT",
        "/api/projects/123",
        JSON.stringify({ owner: "Test User" })
    );

    assert.equal(response.status, 400);
    assert.equal(response.data.message, "Invalid project fields");
});

test("Array update body should return 400", async () => {
    const response = await sendRequest(
        "PUT",
        "/api/projects/123",
        JSON.stringify(["Test"])
    );

    assert.equal(response.status, 400);
    assert.equal(response.data.success, false);
});

// Close resources after testing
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
