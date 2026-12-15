const { findTenantBySubdomain } = require("../services/tenantService");
const Tenant = require("../models/Tenant");

async function runTests() {
  try {
    // Test active tenant
    const activeTenant = await findTenantBySubdomain("companya");

    console.log("\nACTIVE TENANT TEST PASSED");
    console.log("Organization:", activeTenant.organizationName);
    console.log("Database:", activeTenant.databaseName);
    console.log("Status:", activeTenant.status);

    // Test inactive tenant
    try {
      await findTenantBySubdomain("companyb");
      console.log("ERROR: Inactive tenant was accepted");
    } catch (error) {
      console.log("\nINACTIVE TENANT TEST:");
      console.log("Expected:", error.message);
    }
  } catch (error) {
    console.error("Test failed:", error.message);
  } finally {
    await Tenant.db.close();
  }
}

runTests();