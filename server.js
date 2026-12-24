
const express = require("express");
require("dotenv").config();

const tenantMiddleware = require("./middleware/tenantMiddleware");

const {
    connectTenantBySubdomain
} = require("./backend/services/tenantConnectionService");

const app = express();

app.use(express.json());

// Backend health check
app.get("/", (req, res) => {
    res.status(200).json({
        success: true,
        message: "TenantOS Backend is running"
    });
});

// Tenant detection and database connection
app.get("/api/tenant", tenantMiddleware, async (req, res, next) => {
    try {
        const { tenant, connection } =
            await connectTenantBySubdomain(req.tenantId);

        // Attach tenant details and database connection to request
        req.tenant = tenant;
        req.tenantConnection = connection;

        // Get tenant branding settings
        const branding = {
            logoUrl: tenant.branding?.logoUrl || "",
            primaryColor: tenant.branding?.primaryColor || "#2563EB",
            secondaryColor: tenant.branding?.secondaryColor || "#FFFFFF"
        };

        // Return tenant details
        res.status(200).json({
            success: true,
            tenantId: req.tenantId,
            organizationName: tenant.organizationName,
            databaseName: tenant.databaseName,
            branding,
            message: "Tenant connected successfully"
        });

    } catch (error) {
        next(error);
    }
});

// Error handling
app.use((err, req, res, next) => {
    console.error("Tenant connection error:", err.message);

    if (err.message === "Tenant not found") {
        return res.status(404).json({
            success: false,
            message: "Tenant not found"
        });
    }

    if (
        err.message === "Tenant is inactive" ||
        err.message === "Invalid or inactive tenant"
    ) {
        return res.status(403).json({
            success: false,
            message: "Tenant is inactive"
        });
    }

    res.status(500).json({
        success: false,
        message: "Unable to connect to tenant database"
    });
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
    console.log("TenantOS server running on port " + PORT);
});
