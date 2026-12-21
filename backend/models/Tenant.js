
const mongoose = require("mongoose");
const masterConnection = require("../config/masterDb");

const tenantSchema = new mongoose.Schema(
    {
        tenantId: {
            type: String,
            required: true,
            unique: true,
            trim: true
        },
        organizationName: {
            type: String,
            required: true,
            trim: true
        },
        subdomain: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true
        },
        databaseName: {
            type: String,
            required: true,
            unique: true,
            trim: true
        },
        status: {
            type: String,
            enum: ["active", "inactive"],
            default: "active"
        },
        plan: {
            type: String,
            required: true,
            trim: true
        },
        branding: {
            logoUrl: {
                type: String,
                default: ""
            },
            primaryColor: {
                type: String,
                default: "#2563EB"
            },
            secondaryColor: {
                type: String,
                default: "#FFFFFF"
            }
        }
    },
    {
        timestamps: true,
        collection: "tenants"
    }
);

const Tenant =
    masterConnection.models.Tenant ||
    masterConnection.model("Tenant", tenantSchema);

module.exports = Tenant;
