
const assert = require("node:assert/strict");

const masterConnection = require("../config/masterDb");

const {
    connectTenantBySubdomain
} = require("../services/tenantConnectionService");

async function runTests() {
    let tenantConnection;

    try {
        console.log("Starting tenant database connection tests...\n");

        // Test 1: Connect active tenant
        const result = await connectTenantBySubdomain("companya");

        tenantConnection = result.connection;

        assert.equal(result.tenant.subdomain, "companya");
        assert.equal(result.tenant.status, "active");
        assert.equal(tenantConnection.name, "tenant_companyA");

        console.log("PASS: Active tenant database connection");
        console.log("Tenant:", result.tenant.organizationName);
        console.log("Database:", tenantConnection.name);
        console.log("Connection state:", tenantConnection.readyState);

        // Test 2: Reject inactive tenant
        await assert.rejects(
           () => connectTenantBySubdomain("testinactive"),
            (error) => error.message === "Tenant is inactive"
        );

        console.log("\nPASS: Inactive tenant connection rejected");
        console.log("\nAll tenant connection tests passed!");

    } catch (error) {
        console.error("\nTENANT CONNECTION TEST FAILED:");
        console.error(error);
        process.exitCode = 1;

    } finally {
        if (tenantConnection) {
            await tenantConnection.close();
        }

        await masterConnection.close();
    }
}

runTests();
