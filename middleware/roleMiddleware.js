
const {
    rolePermissions
} = require("../backend/config/permissions");

function requirePermission(permission) {
    return (req, res, next) => {
        // Check whether user is authenticated
        if (!req.user) {
            return res.status(401).json({
                success: false,
                message: "Authentication required"
            });
        }

        // Maintain compatibility with existing Week 2 users
        const userRole =
            req.user.role === "user"
                ? "viewer"
                : req.user.role;

        // Get permissions assigned to the user's role
        const userPermissions =
            rolePermissions[userRole] || [];

        // Check requested permission
        if (!userPermissions.includes(permission)) {
            return res.status(403).json({
                success: false,
                message: "Access denied: Insufficient permissions"
            });
        }

        next();
    };
}

module.exports = requirePermission;
