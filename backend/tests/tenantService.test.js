
const { test, after } = require("node:test");
const assert = require("node:assert/strict");

const {
  findTenantBySubdomain
} = require("../services/tenantService");

const Tenant = require("../models/Tenant");

// Existing test data
const activeTenant = {
  tenantId: "T001",
  organizationName: "Company A",
  subdomain: "companya",
  databaseName: "tenant_companyA",
  status: "active",
  plan: "basic"
};

// Mock tenant model
const createMockModel = (tenant) => ({
  findOne: async (query) => {
    if (query.subdomain === tenant?.subdomain) {
      return tenant;
    }
    return null;
  }
});

// TEST 1: Find an existing active tenant
test("Find an existing active tenant", async () => {
  const model = createMockModel(activeTenant);

  const result = await findTenantBySubdomain(
    "companya",
    model
  );

  assert.equal(result.tenantId, "T001");
  assert.equal(result.databaseName, "tenant_companyA");
});

// TEST 2: Return error for a non-existing tenant
test("Return error for a non-existing tenant", async () => {
  const model = createMockModel(null);

  await assert.rejects(
    findTenantBySubdomain("unknown", model),
    { message: "Tenant not found" }
  );
});

// TEST 3: Return error for an inactive tenant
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

// TEST 4: Return error for an empty subdomain
test("Return error for an empty subdomain", async () => {
  await assert.rejects(
    findTenantBySubdomain(""),
    { message: "Subdomain is required" }
  );
});

// TEST 5: Convert uppercase subdomain to lowercase
test("Convert uppercase subdomain to lowercase", async () => {
  const model = createMockModel(activeTenant);

  const result = await findTenantBySubdomain(
    "COMPANYA",
    model
  );

  assert.equal(result.subdomain, "companya");
});

// TEST 6: Apply default tenant branding settings
test("Apply default tenant branding settings", () => {
  const tenant = new Tenant({
    tenantId: "T003",
    organizationName: "Company C",
    subdomain: "companyc",
    databaseName: "tenant_companyC",
    plan: "basic"
  });

  assert.equal(tenant.branding.logoUrl, "");
  assert.equal(tenant.branding.primaryColor, "#2563EB");
  assert.equal(tenant.branding.secondaryColor, "#FFFFFF");
});

// TEST 7: Allow custom tenant branding settings
test("Allow custom tenant branding settings", () => {
  const tenant = new Tenant({
    tenantId: "T004",
    organizationName: "Company D",
    subdomain: "companyd",
    databaseName: "tenant_companyD",
    plan: "basic",
    branding: {
      logoUrl: "https://example.com/logo.png",
      primaryColor: "#FF0000",
      secondaryColor: "#000000"
    }
  });

  assert.equal(
    tenant.branding.logoUrl,
    "https://example.com/logo.png"
  );

  assert.equal(tenant.branding.primaryColor, "#FF0000");
  assert.equal(tenant.branding.secondaryColor, "#000000");
});
test("Reject reserved subdomains", async () => {
  const model = createMockModel(activeTenant);

  await assert.rejects(
    findTenantBySubdomain("admin", model),
    /Reserved subdomain/
  );
});

test("Reject invalid subdomain formats", async () => {
  const model = createMockModel(activeTenant);

  await assert.rejects(
    findTenantBySubdomain("-company", model),
    /Invalid subdomain/
  );
});

test("Reject subdomains containing spaces", async () => {
  const model = createMockModel(activeTenant);

  await assert.rejects(
    findTenantBySubdomain("company a", model),
    /Invalid subdomain/
  );
});
after(async () => {
  const masterConnection = require("../config/masterDb");

  if (masterConnection.readyState !== 0) {
    await masterConnection.close();
  }
});