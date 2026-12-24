
const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true
        },
        email: {
            type: String,
            required: true,
            lowercase: true,
            trim: true
        },
        passwordHash: {
            type: String,
            required: true,
            select: false
        },
        role: {
            type: String,
            enum: ["admin", "user"],
            default: "user"
        },
        status: {
            type: String,
            enum: ["active", "inactive"],
            default: "active"
        }
    },
    {
        timestamps: true,
        collection: "users"
    }
);

// Email must be unique inside each tenant database.
userSchema.index({ email: 1 }, { unique: true });

function getTenantUserModel(tenantConnection) {
    if (!tenantConnection) {
        throw new Error("Tenant database connection is required");
    }

    if (tenantConnection.readyState !== 1) {
        throw new Error("Tenant database connection is not ready");
    }

    return (
        tenantConnection.models.User ||
        tenantConnection.model("User", userSchema)
    );
}

module.exports = getTenantUserModel;
