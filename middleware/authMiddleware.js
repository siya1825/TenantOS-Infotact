
const jwt = require("jsonwebtoken");

function authMiddleware(req, res, next) {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return res.status(401).json({
                success: false,
                message: "Authentication token is required"
            });
        }

        const token = authHeader.split(" ")[1];

        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

        if (!decoded.userId || !decoded.tenantId) {
            return res.status(401).json({
                success: false,
                message: "Invalid authentication token"
            });
        }

        // Ensure tenant database middleware has identified the tenant
        if (!req.tenant) {
            return res.status(500).json({
                success: false,
                message: "Tenant context is missing"
            });
        }

        // Prevent cross-tenant access
        if (decoded.tenantId !== req.tenant.tenantId) {
            return res.status(403).json({
                success: false,
                message: "Access denied: Tenant mismatch"
            });
        }

        req.user = {
            userId: decoded.userId,
            tenantId: decoded.tenantId,
            role: decoded.role
        };

        next();

    } catch (error) {
        return res.status(401).json({
            success: false,
            message: "Invalid or expired authentication token"
        });
    }
}

module.exports = authMiddleware;
