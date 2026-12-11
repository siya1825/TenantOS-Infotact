
const express = require("express");
require("dotenv").config();

const app = express();

// Middleware
app.use(express.json());

// Tenant Detection Middleware
app.use((req, res, next) => {
    const hostname = req.hostname;
    const domainParts = hostname.split(".");

    let tenantId = null;

    // Identify tenant from subdomain
    if (
        domainParts.length >= 3 &&
        domainParts.slice(-2).join(".") === "tenantos.com"
    ) {
        tenantId = domainParts[0];
    }

    // Store tenant ID in request
    req.tenantId = tenantId;

    console.log("Request Host:", hostname);
    console.log("Detected Tenant:", tenantId);

    next();
});

// Home Route
app.get("/", (req, res) => {
    res.send("Welcome to TenantOS Backend!");
});

// Tenant Information API
app.get("/api/tenant", (req, res) => {
    res.json({
        success: true,
        tenantId: req.tenantId,
        message: req.tenantId
            ? "Tenant identified successfully"
            : "No tenant identified"
    });
});

// Start Server
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`TenantOS server running on port ${PORT}`);
});
