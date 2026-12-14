
const findTenantBySubdomain = async (subdomain, TenantModel) => {
  if (!subdomain || !subdomain.trim()) {
    throw new Error("Subdomain is required");
  }

  const Tenant = TenantModel || require("../models/Tenant");

  const tenant = await Tenant.findOne({
    subdomain: subdomain.toLowerCase().trim()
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
