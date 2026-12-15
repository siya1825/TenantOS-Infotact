const findTenantBySubdomain = async (subdomain, TenantModel) => {
  if (typeof subdomain !== "string" || !subdomain.trim()) {
    throw new Error("Subdomain is required");
  }

  const normalizedSubdomain = subdomain.trim().toLowerCase();

  const validSubdomain = /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/;

  if (!validSubdomain.test(normalizedSubdomain)) {
    throw new Error("Invalid subdomain");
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