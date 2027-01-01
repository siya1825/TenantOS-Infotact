
const mongoose = require("mongoose");

const permissionSchema = new mongoose.Schema(
    {
        permissionName: {
            type: String,
            required: true,
            trim: true
        },

        resource: {
            type: String,
            required: true,
            trim: true,
            lowercase: true
        },

        action: {
            type: String,
            required: true,
            enum: ["create", "read", "update", "delete"],
            lowercase: true
        },

        description: {
            type: String,
            default: ""
        }
    },
    {
        timestamps: true,
        collection: "permissions"
    }
);

function getPermissionModel(connection) {
    if (!connection) {
        throw new Error("Tenant database connection is required");
    }

    return (
        connection.models.Permission ||
        connection.model("Permission", permissionSchema)
    );
}

module.exports = getPermissionModel;
