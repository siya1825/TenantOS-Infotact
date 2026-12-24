
const RESERVED_SUBDOMAINS = [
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

    // Validate subdomain format: 2–50 characters
    const validSubdomain = /^[a-z0-9](?:[a-z0-9-]{0,48}[a-z0-9])$/;

    if (
        normalizedSubdomain.length < 2 ||
        normalizedSubdomain.length > 50 ||
        !validSubdomain.test(normalizedSubdomain)
    ) {
        throw new Error("Invalid subdomain");
    }

    // Reject reserved subdomains
    if (RESERVED_SUBDOMAINS.includes(normalizedSubdomain)) {
        throw new Error("Reserved subdomain");
    }

    // Load default Master Database model if not injected
    const Tenant = TenantModel || require("../models/Tenant");

    // Find tenant in Master Database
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
