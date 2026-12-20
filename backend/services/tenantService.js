
const reservedSubdomains = [
  "www",
  "admin",
  "api",
  "mail",
  "ftp",
  "support",
  "dashboard"
];

const findTenantBySubdomain = async (subdomain, TenantModel) => {
  if (typeof subdomain !== "string" || !subdomain.trim()) {
    throw new Error("Subdomain is required");
  }

  const normalizedSubdomain = subdomain.trim().toLowerCase();

  // Match tenant middleware rules: 2 to 50 characters
  if (
    normalizedSubdomain.length < 2 ||
    normalizedSubdomain.length > 50 ||
    !/^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?$/.test(normalizedSubdomain)
  ) {
    throw new Error("Invalid subdomain");
  }

  if (reservedSubdomains.includes(normalizedSubdomain)) {
    throw new Error("Reserved subdomain");
  }

  const Tenant = TenantModel || require("../models/Tenant");

  const tenant = await Tenant.findOne({
    subdomain: normalizedSubdomain
  });

  if (!tenant) {
    throw new Error("Tenant not found");
  }

  if (tenant.status !== "active") {
    throw new Error("Tenant is inactive");
  }

  return tenant;
};

module.exports = {
  findTenantBySubdomain
};
