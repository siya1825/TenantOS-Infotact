
const assert = require("node:assert/strict");

const {
  findTenantBySubdomain
} = require("../services/tenantService");

const Tenant = require("../models/Tenant");

async function runTests() {
  try {
    console.log("Starting Atlas tenant integration tests...\n");

    // Test 1: Active tenant lookup
    const activeTenant = await findTenantBySubdomain(
      "companya",
      Tenant
    );

    assert.equal(activeTenant.subdomain, "companya");
    assert.equal(activeTenant.status, "active");
    assert.equal(activeTenant.databaseName, "tenant_companyA");

    console.log("PASS: Active tenant lookup");
    console.log("Organization:", activeTenant.organizationName);
    console.log("Database:", activeTenant.databaseName);
    console.log("Status:", activeTenant.status);

    // Check Company B directly in Atlas
    const companyBRecords = await Tenant.find({
      subdomain: "companyb"
    }).lean();

    console.log("\nCompany B records:", companyBRecords);

    // Test 2: Inactive tenant rejection
    await assert.rejects(
      () => findTenantBySubdomain("companyb", Tenant),
      (error) => error.message === "Tenant is inactive",
      "Inactive tenant should be rejected"
    );

    console.log("\nPASS: Inactive tenant rejection");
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
