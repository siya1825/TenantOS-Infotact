
const RESERVED_SUBDOMAINS = [
    "www",
    "admin",
    "api",
    "mail",
    "ftp",
    "support",
    "dashboard"
];

function validateTenantId(tenantId) {
    if (!tenantId) {
        return false;
    }

    if (tenantId.length < 2 || tenantId.length > 50) {
        return false;
    }

    if (!/^[a-z0-9-]+$/.test(tenantId)) {
        return false;
    }

    if (tenantId.startsWith("-") || tenantId.endsWith("-")) {
        return false;
    }

    if (RESERVED_SUBDOMAINS.includes(tenantId)) {
        return false;
    }

    return true;
}

function tenantMiddleware(req, res, next) {
    const hostname = req.hostname.toLowerCase();

    let tenantId = null;

    // Local development: company-a.localhost
    if (hostname.endsWith(".localhost")) {
        tenantId = hostname.slice(0, -".localhost".length);

        // Reject nested subdomains
        if (tenantId.includes(".")) {
            return res.status(400).json({
                success: false,
                message: "Invalid tenant domain"
            });
        }
    }

    // Production: company-a.tenantos.com
    else if (hostname.endsWith(".tenantos.com")) {
        tenantId = hostname.slice(0, -".tenantos.com".length);

        if (tenantId.includes(".")) {
            return res.status(400).json({
                success: false,
                message: "Invalid tenant domain"
            });
        }
    }

    else {
        return res.status(400).json({
            success: false,
            message: "Invalid tenant domain"
        });
    }

    if (!validateTenantId(tenantId)) {
        return res.status(400).json({
            success: false,
            message: "Invalid or reserved tenant ID"
        });
    }

    req.tenantId = tenantId;

    console.log("Detected Tenant:", tenantId);

    next();
}

module.exports = tenantMiddleware;
