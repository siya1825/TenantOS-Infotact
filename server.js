
const express = require("express");
require("dotenv").config();

const tenantMiddleware = require("./middleware/tenantMiddleware");

const app = express();

app.use(express.json());

// Backend health check
app.get("/", (req, res) => {
    res.status(200).json({
        success: true,
        message: "TenantOS Backend is running"
    });
});

// Tenant detection API
app.get("/api/tenant", tenantMiddleware, (req, res) => {
    res.status(200).json({
        success: true,
        tenantId: req.tenantId,
        message: "Tenant identified successfully"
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
    console.log(`TenantOS server running on port ${PORT}`);
});
