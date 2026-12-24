
const express = require("express");
require("dotenv").config();

const tenantMiddleware = require("./middleware/tenantMiddleware");

const {
    connectTenantBySubdomain
} = require("./backend/services/tenantConnectionService");

// Import routes
const tenantProjectRoutes = require("./backend/routes/tenantProjectRoutes");
const authRoutes = require("./backend/routes/authRoutes");

const app = express();

// Middleware
app.use(express.json());

// API Routes
app.use("/api/projects", tenantProjectRoutes);
app.use("/api/auth", authRoutes);

// Backend health check
app.get("/", (req, res) => {
    return res.status(200).json({
        success: true,
        message: "TenantOS Backend is running"
    });
});

// Tenant identification and database connection
app.get("/api/tenant", tenantMiddleware, async (req, res) => {
    try {
        const { tenant, connection } =
            await connectTenantBySubdomain(req.tenantId);

        req.tenant = tenant;
        req.tenantConnection = connection;

        return res.status(200).json({
            success: true,
            tenantId: tenant.subdomain,
            organizationName: tenant.organizationName,
            databaseName: connection.name,

            branding: {
                logoUrl: tenant.branding?.logoUrl || "",
                primaryColor: tenant.branding?.primaryColor || "#2563EB",
                secondaryColor: tenant.branding?.secondaryColor || "#FFFFFF"
            },

            message: "Tenant identified and database connected successfully"
        });

    } catch (error) {
        console.error("Tenant connection error:", error.message);

        if (error.message === "Tenant not found") {
            return res.status(404).json({
                success: false,
                message: "Tenant not found"
            });
        }

        if (
            error.message === "Tenant is inactive" ||
            error.message === "Invalid or inactive tenant"
        ) {
            return res.status(403).json({
                success: false,
                message: "Tenant is inactive or unavailable"
            });
        }

        return res.status(500).json({
            success: false,
            message: "Unable to connect to tenant database"
        });
    }
});

// Handle unknown routes
app.use((req, res) => {
    return res.status(404).json({
        success: false,
        message: "Route not found"
    });
});

// Safely get error message
function errorMessage(error) {
    return error?.message || "Unknown error";
}

// Handle malformed JSON and other application errors
app.use((err, req, res, next) => {
    if (res.headersSent) {
        return next(err);
    }

    if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
        return res.status(400).json({
            success: false,
            message: "Invalid JSON request body"
        });
    }

    console.error("Server error:", errorMessage(err));

    return res.status(500).json({
        success: false,
        message: "Internal server error"
    });
});

// Export app for automated testing
module.exports = app;

// Start server only when running this file directly
if (require.main === module) {
    const PORT = process.env.PORT || 5000;

    app.listen(PORT, () => {
        console.log(`TenantOS server running on port ${PORT}`);
    });
}
