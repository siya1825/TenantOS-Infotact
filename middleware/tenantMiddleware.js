
const reservedSubdomains = [
    "www",
    "admin",
    "api",
    "mail",
    "ftp",
    "support",
    "dashboard"
];

// Validate tenant ID
function isValidTenantId(tenantId) {
    const tenantPattern = /^[a-z0-9-]+$/;

    if (!tenantId) {
        return false;
    }

    if (tenantId.length < 2 || tenantId.length > 50) {
        return false;
    }

    return tenantPattern.test(tenantId);
}

// Check whether subdomain is reserved
function isReservedSubdomain(tenantId) {
    return reservedSubdomains.includes(tenantId);
}

// Main tenant middleware
function tenantMiddleware(req, res, next) {
    try {
        // Get hostname from request
        const hostname = req.hostname.toLowerCase();

        console.log("Incoming Hostname:", hostname);

        // Split hostname into parts
        const domainParts = hostname.split(".");

        // Check domain format
        if (
            domainParts.length !== 3 ||
            domainParts.slice(-2).join(".") !== "tenantos.com"
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid tenant domain"
            });
        }

        // Extract tenant ID
        const tenantId = domainParts[0];

        // Validate tenant ID
        if (!isValidTenantId(tenantId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid tenant ID"
            });
        }

        // Block reserved subdomains
        if (isReservedSubdomain(tenantId)) {
            return res.status(400).json({
                success: false,
                message: "This subdomain is reserved"
            });
        }

        // Attach tenant ID to request
        req.tenantId = tenantId;

        // Log detected tenant
        console.log("Detected Tenant:", req.tenantId);

        // Continue to next middleware or route
        next();

    } catch (error) {
        console.error("Tenant Middleware Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Internal server error during tenant detection"
        });
    }
}

module.exports = tenantMiddleware;
