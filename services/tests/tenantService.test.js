
const { test } = require("node:test");
const assert = require("node:assert/strict");

const {
  findTenantBySubdomain
} = require("../tenantService");

const activeTenant = {
  tenantId: "T001",
  organizationName: "Company A",
  subdomain: "companya",
  databaseName: "tenant_companyA",
  status: "active",
  plan: "basic"
};

const createMockModel = (tenant) => ({
  findOne: async (query) => {
    if (query.subdomain === tenant?.subdomain) {
      return tenant;
    }
    return null;
  }
});

test("Find an existing active tenant", async () => {
  const model = createMockModel(activeTenant);

  const result = await findTenantBySubdomain(
    "companya",
    model
  );

  assert.equal(result.tenantId, "T001");
  assert.equal(result.databaseName, "tenant_companyA");
});

test("Return error for a non-existing tenant", async () => {
  const model = createMockModel(null);

  await assert.rejects(
    findTenantBySubdomain("unknown", model),
    { message: "Tenant not found" }
  );
});

test("Return error for an inactive tenant", async () => {
  const inactiveTenant = {
    ...activeTenant,
    status: "inactive"
  };

  const model = createMockModel(inactiveTenant);

  await assert.rejects(
    findTenantBySubdomain("companya", model),
    { message: "Tenant is inactive" }
  );
});

test("Return error for an empty subdomain", async () => {
  await assert.rejects(
    findTenantBySubdomain(""),
    { message: "Subdomain is required" }
  );
});

test("Convert uppercase subdomain to lowercase", async () => {
  const model = createMockModel(activeTenant);

  const result = await findTenantBySubdomain(
    "COMPANYA",
    model
  );

  assert.equal(result.subdomain, "companya");
});

test("Reject whitespace-only subdomains", async () => {
  await assert.rejects(
    findTenantBySubdomain("   "),
    { message: "Subdomain is required" }
  );
});

test("Reject non-string subdomains", async () => {
  await assert.rejects(
    findTenantBySubdomain(123),
    { message: "Subdomain is required" }
  );
});

test("Reject invalid subdomain formats", async () => {
  await assert.rejects(
    findTenantBySubdomain("company_a"),
    { message: "Invalid subdomain" }
  );
});

