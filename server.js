
const express = require("express");
require("dotenv").config();

const tenantMiddleware = require("./middleware/tenantMiddleware");

const {
    connectTenantBySubdomain
} = require("./backend/services/tenantConnectionService");

const app = express();
const tenantProjectRoutes = require("./backend/routes/tenantProjectRoutes");

app.use(express.json());
app.use("/api/projects", tenantProjectRoutes);

// Backend health check
app.get("/", (req, res) => {
    res.status(200).json({
        success: true,
        message: "TenantOS Backend is running"
    });
});

// Tenant identification and database connection
app.get("/api/tenant", tenantMiddleware, async (req, res) => {
    try {
        const { tenant, connection } =
            await connectTenantBySubdomain(req.tenantId);

        res.status(200).json({
            success: true,
            tenantId: tenant.subdomain,
            organizationName: tenant.organizationName,
            databaseName: connection.name,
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

        res.status(500).json({
            success: false,
            message: "Unable to connect to tenant database"
        });
    }
});

// Handle unknown routes
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: "Route not found"
    });
});

// Start server
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`TenantOS server running on port ${PORT}`);
});
