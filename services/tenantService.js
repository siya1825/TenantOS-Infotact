
const Tenant = require("../models/Tenant");

// Find tenant using subdomain
const findTenantBySubdomain = async (subdomain) => {
  if (!subdomain) {
    throw new Error("Subdomain is required");
  }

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
