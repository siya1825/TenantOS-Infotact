
const mongoose = require("mongoose");

// Schema for projects belonging to an individual tenant
const projectSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true
        },
        description: {
            type: String,
            trim: true,
            default: ""
        },
        status: {
            type: String,
            enum: ["active", "completed"],
            default: "active"
        }
    },
    {
        timestamps: true,
        collection: "projects"
    }
);

// Create or reuse the model on the tenant's own connection
function getTenantProjectModel(tenantConnection) {
    if (!tenantConnection) {
        throw new Error("Tenant database connection is required");
    }

    if (tenantConnection.readyState !== 1) {
        throw new Error("Tenant database connection is not ready");
    }

    return (
        tenantConnection.models.TenantProject ||
        tenantConnection.model("TenantProject", projectSchema)
    );
}

module.exports = getTenantProjectModel;
