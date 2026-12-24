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

// Send HTTP requests to the actual Express API
function sendRequest(body) {
    return new Promise((resolve, reject) => {
        const headers = {
            Host: `companya.localhost:${port}`,
            "Content-Type": "application/json"
        };

        const request = http.request({
            hostname: "127.0.0.1",
            port,
            path: "/api/projects",
            method: "POST",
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

// Test empty project name
test("Empty project name should return 400", async () => {
    const response = await sendRequest(
        JSON.stringify({ name: "" })
    );

    assert.equal(response.status, 400);
    assert.equal(response.data.success, false);
    assert.equal(response.data.message, "Project name is required");
});

// Test project name containing spaces
test("Project name containing only spaces should return 400", async () => {
    const response = await sendRequest(
        JSON.stringify({ name: "   " })
    );

    assert.equal(response.status, 400);
    assert.equal(response.data.message, "Project name is required");
});

// Test missing project name
test("Missing project name should return 400", async () => {
    const response = await sendRequest(
        JSON.stringify({})
    );

    assert.equal(response.status, 400);
    assert.equal(response.data.message, "Project name is required");
});

// Test numeric project description
test("Numeric project description should return 400", async () => {
    const response = await sendRequest(
        JSON.stringify({
            name: "Test Project",
            description: 123
        })
    );

    assert.equal(response.status, 400);
    assert.equal(
        response.data.message,
        "Project description must be a string"
    );
});

// Test array instead of JSON object
test("Array request body should return 400", async () => {
    const response = await sendRequest(
        JSON.stringify(["Test Project"])
    );

    assert.equal(response.status, 400);
    assert.equal(response.data.success, false);
});

// Test null request body
test("Null request body should return 400", async () => {
    const response = await sendRequest("null");

    assert.equal(response.status, 400);
    assert.equal(response.data.success, false);
});

// Close server and database connections after testing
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