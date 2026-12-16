
const Tenant = require("../models/Tenant");

const findTenantBySubdomain = async (subdomain, TenantModel = Tenant) => {
    // Check whether subdomain is a valid string
    if (typeof subdomain !== "string" || !subdomain.trim()) {
        throw new Error("Subdomain is required");
    }

    const normalizedSubdomain = subdomain.trim().toLowerCase();

    // Validate subdomain format (2–50 characters)
    const validSubdomain = /^[a-z0-9](?:[a-z0-9-]{0,48}[a-z0-9])$/;

    if (!validSubdomain.test(normalizedSubdomain)) {
        throw new Error("Invalid subdomain");
    }

    // Find tenant in Master Database
    const tenant = await TenantModel.findOne({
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

module.exports = { findTenantBySubdomain };
