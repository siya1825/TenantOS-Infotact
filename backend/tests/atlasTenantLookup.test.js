
const assert = require("node:assert/strict");

const {
    findTenantBySubdomain
} = require("../services/tenantService");

const Tenant = require("../models/Tenant");

async function runTests() {
    try {
        console.log("Starting Atlas tenant integration tests...\n");

        // Test 1: Active tenant lookup - Company A
        const activeTenant = await findTenantBySubdomain(
            "companya",
            Tenant
        );

        assert.equal(activeTenant.subdomain, "companya");
        assert.equal(activeTenant.status, "active");
        assert.equal(activeTenant.databaseName, "tenant_companyA");

        console.log("PASS: Company A active tenant lookup");

        // Test 2: Active tenant lookup - Company B
        const companyB = await findTenantBySubdomain(
            "companyb",
            Tenant
        );

        assert.equal(companyB.subdomain, "companyb");
        assert.equal(companyB.status, "active");
        assert.equal(companyB.databaseName, "tenant_companyB");

        console.log("PASS: Company B active tenant lookup");
        console.log("\nAll Atlas integration tests passed!");

    } catch (error) {
        console.error("\nATLAS INTEGRATION TEST FAILED:");
        console.error(error);
        process.exitCode = 1;

    } finally {
        await Tenant.db.close();
    }
}

runTests();
