
function tenantMiddleware(req, res, next) {
    const hostname = req.hostname.toLowerCase();

    const domainParts = hostname.split(".");

    // Check tenant domain format
    if (
        domainParts.length !== 3 ||
        domainParts.slice(-2).join(".") !== "tenantos.com"
    ) {
        return res.status(400).json({
            success: false,
            message: "Invalid tenant domain"
        });
    }

    const tenantId = domainParts[0];

    // Validate tenant ID
    if (!/^[a-z0-9-]+$/.test(tenantId)) {
        return res.status(400).json({
            success: false,
            message: "Invalid tenant ID"
        });
    }

    req.tenantId = tenantId;

    console.log("Detected Tenant:", tenantId);

    next();
}

module.exports = tenantMiddleware;
